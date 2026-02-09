import { LLMProvider, Message } from '../types';
import { RateLimiter } from '../../utils/RateLimiter';

export class OpenAIProvider implements LLMProvider {
    private apiKey: string;
    private model: string;
    private rateLimiter: RateLimiter;

    constructor(apiKey: string, model: string = 'gpt-4o') {
        this.apiKey = apiKey;
        this.model = model;
        this.rateLimiter = new RateLimiter(60); // Default to 60 RPM
    }

    async generateText(prompt: string): Promise<string> {
        return this.generateChat([{ role: 'user', content: prompt }]);
    }

    async generateChat(messages: Message[]): Promise<string> {
        return this.rateLimiter.add(async () => {
            try {
                const openAIMessages = messages.map(msg => {
                    if (typeof msg.content === 'string') {
                        return { role: msg.role, content: msg.content };
                    }

                    const contentValues = msg.content.map(part => {
                        if (part.type === 'text') {
                            return { type: 'text', text: part.text };
                        } else {
                            return {
                                type: 'image_url',
                                image_url: {
                                    url: `data:${part.mimeType};base64,${part.data}`
                                }
                            };
                        }
                    });

                    return { role: msg.role, content: contentValues };
                });

                const response = await fetch('https://api.openai.com/v1/chat/completions', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${this.apiKey}`
                    },
                    body: JSON.stringify({
                        model: this.model,
                        messages: openAIMessages,
                    })
                });

                if (!response.ok) {
                    const error = await response.text();
                    throw new Error(`OpenAI API Error: ${response.status} - ${error}`);
                }

                const data = await response.json();
                return data.choices[0]?.message?.content || '';
            } catch (error) {
                console.error('OpenAI generation failed:', error);
                throw error;
            }
        });
    }
}
