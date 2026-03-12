
import { z } from 'zod';

export interface LLMMessage {
    role: 'system' | 'user' | 'assistant';
    content: string | Array<{ type: 'text'; text: string } | { type: 'image_url'; image_url: { url: string } }>;
}

export interface LLMResponse {
    content: string;
    toolCalls?: {
        name: string;
        arguments: any;
    }[];
}

export interface LLMService {
    generateText(prompt: string, image?: string): Promise<string>;
    generateChat(messages: LLMMessage[]): Promise<LLMResponse>;
    generateStructured<T>(messages: LLMMessage[], schema: z.ZodType<T>): Promise<T>;
}
