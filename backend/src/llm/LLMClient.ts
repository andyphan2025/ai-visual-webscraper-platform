import { LLMProvider, LLMProviderType, Message } from './types';
import { GeminiProvider } from './providers/GeminiProvider';
import { OpenAIProvider } from './providers/OpenAIProvider';
import { ClaudeProvider } from './providers/ClaudeProvider';

export class LLMClient {
    private provider: LLMProvider;

    constructor(type: LLMProviderType, apiKey: string, model?: string) {
        switch (type) {
            case 'gemini':
                this.provider = new GeminiProvider(apiKey, model);
                break;
            case 'openai':
                this.provider = new OpenAIProvider(apiKey, model);
                break;
            case 'claude':
                this.provider = new ClaudeProvider(apiKey, model);
                break;
            default:
                throw new Error(`Unsupported LLM provider: ${type}`);
        }
    }

    async generateText(prompt: string): Promise<string> {
        return this.provider.generateText(prompt);
    }

    async generateChat(messages: Message[]): Promise<string> {
        return this.provider.generateChat(messages);
    }
}
