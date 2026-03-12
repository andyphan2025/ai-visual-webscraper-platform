import { LLMClient } from './LLMClient';
import { Message, MessageContent } from './types';

export class Conversation {
    private client: LLMClient;
    private history: Message[] = [];
    private systemPrompt?: string;

    constructor(client: LLMClient, systemPrompt?: string) {
        this.client = client;
        this.systemPrompt = systemPrompt;
        if (systemPrompt) {
            this.history.push({ role: 'system', content: systemPrompt });
        }
    }

    /**
     * Sends a message to the LLM and appends the response to history.
     */
    async sendMessage(content: MessageContent): Promise<string> {
        // Add user message to history
        this.history.push({ role: 'user', content });

        try {
            // Generate response using entire history
            const responseText = await this.client.generateChat(this.history);

            // Add response to history
            this.history.push({ role: 'assistant', content: responseText });

            return responseText;
        } catch (error) {
            console.error('Conversation sendMessage failed:', error);
            // Optionally remove the user message if it failed?
            // For now, keeping it allows retry.
            throw error;
        }
    }

    /**
     * Returns the full chat history.
     */
    getHistory(): Message[] {
        return [...this.history];
    }

    /**
     * Clears the conversation history (except system prompt if re-initialized).
     */
    clear(): void {
        this.history = [];
        if (this.systemPrompt) {
            this.history.push({ role: 'system', content: this.systemPrompt });
        }
    }

    /**
     * Ends the conversation. Currently just clears history.
     */
    end(): void {
        this.clear();
    }
}
