import { Conversation } from './llm/Conversation';
import { LLMClient } from './llm/LLMClient';

// ... (keep previous tests)

async function testConversation(provider: 'gemini' | 'openai' | 'claude') {
    const keyMap = {
        'gemini': process.env.GEMINI_API_KEY,
        'openai': process.env.OPENAI_API_KEY,
        'claude': process.env.ANTHROPIC_API_KEY
    };

    const key = keyMap[provider];
    if (!key) return;

    console.log(`\nTesting Conversation with ${provider}...`);
    const client = new LLMClient(provider, key);
    const conv = new Conversation(client, "You are a helpful pirate assistant.");

    try {
        const r1 = await conv.sendMessage("Hello!");
        console.log(`[${provider}] User: Hello!`);
        console.log(`[${provider}] AI: ${r1}`);

        const r2 = await conv.sendMessage("What is my name? (You don't know it yet, just guess)");
        console.log(`[${provider}] User: What is my name?`);
        console.log(`[${provider}] AI: ${r2}`);

        console.log(`[${provider}] History Length:`, conv.getHistory().length);
    } catch (e) {
        console.error(`[${provider}] Conv Failed:`, e);
    }
}

async function run() {
    await testConversation('gemini');
    // await test('gemini');
    // await test('openai'); 
    // await test('claude');
}

run();
