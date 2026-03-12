
import { OpenAI } from 'openai';
import { LLMService, LLMMessage, LLMResponse } from '../LLMService';
import { z } from 'zod';
import { zodResponseFormat } from 'openai/helpers/zod';

export class OpenAIProvider implements LLMService {
    private client: OpenAI;
    private model: string;

    constructor(apiKey: string, model: string = 'gpt-4o') {
        this.client = new OpenAI({ apiKey });
        this.model = model;
    }

    async generateText(prompt: string, image?: string): Promise<string> {
        const messages: any[] = [{ role: 'user', content: prompt }];
        if (image) {
            messages[0].content = [
                { type: 'text', text: prompt },
                { type: 'image_url', image_url: { url: image } }
            ];
        }

        const response = await this.client.chat.completions.create({
            model: this.model,
            messages: messages,
        });

        return response.choices[0].message.content || '';
    }

    async generateChat(messages: LLMMessage[]): Promise<LLMResponse> {
        // Convert internal message format to OpenAI format
        const openAIMessages = messages.map(msg => ({
            role: msg.role,
            content: msg.content
        }));

        const response = await this.client.chat.completions.create({
            model: this.model,
            messages: openAIMessages as any,
        });

        const choice = response.choices[0];
        return {
            content: choice.message.content || '',
            toolCalls: choice.message.tool_calls?.map((tc: any) => ({
                name: tc.function.name,
                arguments: JSON.parse(tc.function.arguments)
            }))
        };
    }

    async generateStructured<T>(messages: LLMMessage[], schema: z.ZodType<T>): Promise<T> {
        const openAIMessages = messages.map(msg => ({
            role: msg.role,
            content: msg.content
        }));

        const response = await this.client.chat.completions.create({
            model: this.model,
            messages: openAIMessages as any,
            response_format: zodResponseFormat(schema, "response") as any,
        });

        const content = response.choices[0].message.content;
        if (!content) {
            throw new Error('Failed to get structured output: empty response');
        }
        try {
            const parsed = JSON.parse(content);
            return schema.parse(parsed);
        } catch (error) {
            throw new Error(`Failed to parse structured output: ${error}\nRaw: ${content}`);
        }
    }
}
