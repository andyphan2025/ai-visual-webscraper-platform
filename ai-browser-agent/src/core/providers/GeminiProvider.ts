import { GoogleGenerativeAI, Content, Part } from '@google/generative-ai';
import { LLMService, LLMMessage, LLMResponse } from '../LLMService';
import { z } from 'zod';

export class GeminiProvider implements LLMService {
    private client: GoogleGenerativeAI;
    private model: string;

    constructor(apiKey: string, model: string = 'gemini-2.0-flash') {
        this.client = new GoogleGenerativeAI(apiKey);
        this.model = model;
    }

    private convertToGeminiMessages(messages: LLMMessage[]): { systemInstruction?: string; contents: Content[] } {
        let systemInstruction: string | undefined;
        const contents: Content[] = [];

        for (const msg of messages) {
            if (msg.role === 'system') {
                systemInstruction = typeof msg.content === 'string' ? msg.content : '';
                continue;
            }

            const role = msg.role === 'assistant' ? 'model' : 'user';
            const parts: Part[] = [];

            if (typeof msg.content === 'string') {
                parts.push({ text: msg.content });
            } else {
                for (const item of msg.content) {
                    if (item.type === 'text') {
                        parts.push({ text: item.text });
                    } else if (item.type === 'image_url') {
                        // Extract base64 data from data URL
                        const url = item.image_url.url;
                        if (url.startsWith('data:')) {
                            const [meta, data] = url.split(',');
                            const mimeType = meta.split(':')[1].split(';')[0];
                            parts.push({
                                inlineData: {
                                    mimeType,
                                    data
                                }
                            });
                        } else {
                            // For external URLs, just reference as text (Gemini doesn't support URL images in all cases)
                            parts.push({ text: `[Image: ${url}]` });
                        }
                    }
                }
            }

            contents.push({ role, parts });
        }

        return { systemInstruction, contents };
    }

    async generateText(prompt: string, image?: string): Promise<string> {
        const model = this.client.getGenerativeModel({ model: this.model });
        const parts: Part[] = [{ text: prompt }];

        if (image && image.startsWith('data:')) {
            const [meta, data] = image.split(',');
            const mimeType = meta.split(':')[1].split(';')[0];
            parts.push({ inlineData: { mimeType, data } });
        }

        const result = await model.generateContent(parts);
        return result.response.text();
    }

    async generateChat(messages: LLMMessage[]): Promise<LLMResponse> {
        const { systemInstruction, contents } = this.convertToGeminiMessages(messages);
        const model = this.client.getGenerativeModel({
            model: this.model,
            systemInstruction
        });

        const chat = model.startChat({ history: contents.slice(0, -1) });
        const lastMessage = contents[contents.length - 1];
        const result = await chat.sendMessage(lastMessage.parts);

        return {
            content: result.response.text()
        };
    }

    async generateStructured<T>(messages: LLMMessage[], schema: z.ZodType<T>): Promise<T> {
        const { systemInstruction, contents } = this.convertToGeminiMessages(messages);
        const model = this.client.getGenerativeModel({
            model: this.model,
            systemInstruction,
            generationConfig: {
                responseMimeType: 'application/json'
            }
        });

        const chat = model.startChat({ history: contents.slice(0, -1) });
        const lastMessage = contents[contents.length - 1];

        // Append schema instruction to the last message
        const schemaDescription = JSON.stringify(zodToJsonSchema(schema), null, 2);
        const enhancedParts: Part[] = [
            ...lastMessage.parts,
            { text: `\n\nRespond ONLY with valid JSON matching this schema:\n${schemaDescription}` }
        ];

        const result = await chat.sendMessage(enhancedParts);
        const text = result.response.text();

        try {
            const parsed = JSON.parse(text);
            return schema.parse(parsed);
        } catch (error) {
            throw new Error(`Failed to parse Gemini structured output: ${error}\nRaw: ${text}`);
        }
    }
}

/**
 * Minimal zod-to-JSON-Schema converter for prompting.
 */
function zodToJsonSchema(schema: z.ZodType<any>): any {
    if (schema instanceof z.ZodObject) {
        const shape = schema.shape;
        const properties: any = {};
        const required: string[] = [];
        for (const [key, value] of Object.entries(shape)) {
            const zodVal = value as z.ZodType<any>;
            properties[key] = zodToJsonSchema(zodVal);
            if (!(zodVal instanceof z.ZodOptional)) {
                required.push(key);
            }
        }
        return { type: 'object', properties, required };
    }
    if (schema instanceof z.ZodString) return { type: 'string' };
    if (schema instanceof z.ZodNumber) return { type: 'number' };
    if (schema instanceof z.ZodBoolean) return { type: 'boolean' };
    if (schema instanceof z.ZodEnum) return { type: 'string', enum: schema.options };
    if (schema instanceof z.ZodOptional) return zodToJsonSchema((schema as any)._def.innerType);
    if (schema instanceof z.ZodArray) return { type: 'array', items: zodToJsonSchema((schema as any)._def.type) };
    return { type: 'string' };
}
