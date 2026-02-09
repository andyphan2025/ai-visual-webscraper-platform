import { LLMProvider, Message } from '../types';
import { RateLimiter } from '../../utils/RateLimiter';

export class GeminiProvider implements LLMProvider {
    private apiKey: string;
    private model: string;
    private rateLimiter: RateLimiter;

    constructor(apiKey: string, model: string = 'gemini-1.5-flash') {
        this.apiKey = apiKey;
        this.model = model;
        // Gemini Free tier is 15 RPM.
        this.rateLimiter = new RateLimiter(15);
    }

    async generateText(prompt: string): Promise<string> {
        return this.generateChat([{ role: 'user', content: prompt }]);
    }

    async generateChat(messages: Message[]): Promise<string> {
        return this.rateLimiter.add(async () => {
            try {
                // Map standard messages to Gemini format
                const contents = messages.map(msg => {
                    const role = msg.role === 'user' ? 'user' : 'model';

                    if (typeof msg.content === 'string') {
                        return { role, parts: [{ text: msg.content }] };
                    }

                    const parts = msg.content.map(part => {
                        if (part.type === 'text') {
                            return { text: part.text };
                        } else {
                            return {
                                inline_data: {
                                    mime_type: part.mimeType,
                                    data: part.data
                                }
                            };
                        }
                    });

                    return { role, parts };
                });

                const url = `https://generativelanguage.googleapis.com/v1beta/models/${this.model}:generateContent?key=${this.apiKey}`;

                const response = await fetch(url, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        contents: contents
                    })
                });

                if (!response.ok) {
                    const error = await response.text();
                    throw new Error(`Gemini API Error: ${response.status} - ${error}`);
                }

                const data = await response.json();
                return data.candidates?.[0]?.content?.parts?.[0]?.text || '';
            } catch (error) {
                console.error('Gemini generation failed:', error);
                throw error;
            }
        });
    }
}
