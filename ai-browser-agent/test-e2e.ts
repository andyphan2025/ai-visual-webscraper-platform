/**
 * End-to-end test: connects to a browser, navigates, and runs the agent.
 * 
 * Usage:
 *   OPENAI_API_KEY=sk-... npx ts-node test-e2e.ts
 *   or
 *   GEMINI_API_KEY=... LLM_PROVIDER=gemini npx ts-node test-e2e.ts
 */

import { chromium } from 'playwright-core';
import { BrowserClient } from './src/core/BrowserClient';
import { OpenAIProvider } from './src/core/providers/OpenAIProvider';
import { GeminiProvider } from './src/core/providers/GeminiProvider';
import { Agent } from './src/agent/Agent';
import { LLMService } from './src/core/LLMService';
import * as dotenv from 'dotenv';
dotenv.config();

async function main() {
    const provider = process.env.LLM_PROVIDER || 'openai';

    // 1. Launch a browser with CDP
    console.log('Launching browser...');
    const browser = await chromium.launch({
        headless: false,
        args: ['--remote-debugging-port=9222']
    });
    console.log('Browser launched.');

    // Allow CDP to start
    await new Promise(resolve => setTimeout(resolve, 1000));

    // 2. Connect via BrowserClient
    const client = new BrowserClient('http://localhost:9222');
    await client.connect();

    // 3. Navigate to a starting page
    const page = client.getPage();
    await page.goto('https://example.com');
    console.log(`Starting page: ${await page.title()}`);

    // 4. Initialize LLM
    let llm: LLMService;
    if (provider === 'gemini') {
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) throw new Error('GEMINI_API_KEY is required');
        llm = new GeminiProvider(apiKey);
        console.log('Using Gemini provider.');
    } else {
        const apiKey = process.env.OPENAI_API_KEY;
        if (!apiKey) throw new Error('OPENAI_API_KEY is required');
        llm = new OpenAIProvider(apiKey);
        console.log('Using OpenAI provider.');
    }

    // 5. Create agent and run
    const agent = new Agent(client, llm);
    const goal = 'You are on example.com. Read the page content and tell me what this page is about. Then click the "More information..." link if it exists. Once you are on a new page, report the new page title and call done.';

    console.log(`\nGoal: ${goal}\n`);
    await agent.run(goal);

    // 6. Report final state
    console.log(`\nFinal URL: ${page.url()}`);
    console.log(`Final Title: ${await page.title()}`);

    // 7. Test CDP wrappers
    console.log('\n--- Testing CDP Wrappers ---');
    const cookies = await client.getCookies();
    console.log(`Cookies count: ${cookies.cookies?.length ?? 0}`);

    const screenshotBase64 = await client.captureScreenshotCDP('jpeg', 50);
    console.log(`CDP Screenshot captured: ${screenshotBase64.length} chars (base64)`);

    // 8. Cleanup
    await client.disconnect();
    await browser.close();
    console.log('\nE2E test complete.');
}

main().catch(err => {
    console.error('E2E test failed:', err);
    process.exit(1);
});
