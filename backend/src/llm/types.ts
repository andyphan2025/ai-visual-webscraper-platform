export interface TextContent {
    type: 'text';
    text: string;
}

export interface ImageContent {
    type: 'image';
    data: string; // base64 data
    mimeType: string; // e.g. 'image/jpeg'
}

export type MessageContent = string | (TextContent | ImageContent)[];

export interface Message {
    role: 'user' | 'assistant' | 'system';
    content: MessageContent;
}

export interface LLMProvider {
    generateText(prompt: string): Promise<string>;
    generateChat(messages: Message[]): Promise<string>;
}

export type LLMProviderType = 'gemini' | 'openai' | 'claude';
