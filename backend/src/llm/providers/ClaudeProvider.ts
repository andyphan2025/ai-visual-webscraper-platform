import { LLMProvider, Message } from '../types';
import { RateLimiter } from '../../utils/RateLimiter';

export class ClaudeProvider implements LLMProvider {
    private apiKey: string;
    private model: string;
    private rateLimiter: RateLimiter;

    constructor(apiKey: string, model: string = 'claude-3-5-sonnet-20241022') {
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
                // Helper to format content for Claude
                const formatContent = (content: any) => {
                    if (typeof content === 'string') return content;

                    return content.map((part: any) => {
                        if (part.type === 'text') {
                            return { type: 'text', text: part.text };
                        } else {
                            return {
                                type: 'image',
                                source: {
                                    type: 'base64',
                                    media_type: part.mimeType,
                                    data: part.data
                                }
                            };
                        }
                    });
                };

                // Claude requires 'system' to be a top-level parameter, not in messages
                const systemMessage = messages.find(m => m.role === 'system');
                const chatMessages = messages.filter(m => m.role !== 'system').map(m => ({
                    role: m.role,
                    content: formatContent(m.content)
                }));

                const payload: any = {
                    model: this.model,
                    max_tokens: 1024,
                    messages: chatMessages
                };

                if (systemMessage && typeof systemMessage.content === 'string') {
                    payload.system = systemMessage.content;
                } else if (systemMessage) {
                    console.warn('System message in Claude should ideally be string. Using first available text part.');
                    // Best effort extract text for system
                    const textPart = (systemMessage.content as any[]).find((p: any) => p.type === 'text');
                    if (textPart) payload.system = textPart.text;
                }

                const response = await fetch('https://api.anthropic.com/v1/messages', {
                    method: 'POST',
                    headers: {
                        'x-api-key': this.apiKey,
                        'anthropic-version': '2023-06-01',
                        'content-type': 'application/json'
                    },
                    body: JSON.stringify(payload)
                });

                if (!response.ok) {
                    const error = await response.text();
                    throw new Error(`Claude API Error: ${response.status} - ${error}`);
                }

                const data = await response.json();
                return data.content[0]?.text || '';
            } catch (error) {
                console.error('Claude generation failed:', error);
                throw error;
            }
        });
    }
}
