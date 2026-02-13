
import { BrowserClient } from './src/core/BrowserClient';
import pkg from 'playwright-core';
const { chromium } = pkg;
import * as dotenv from 'dotenv';
dotenv.config();

async function main() {
    // Launch a browser with CDP exposed
    console.log('Launching browser...');
    const browser = await chromium.launch({
        headless: false,
        args: ['--remote-debugging-port=9222']
    });
    console.log('Browser launched. Connecting to CDP...');

    // Allow time for browser to start listening
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Create client and connect using the CDP endpoint URL
    // Note: In real usage, this would be the actual WS URL or HTTP URL of the remote browser
    const client = new BrowserClient('http://localhost:9222');
    await client.connect();

    // Verify page access
    const page = client.getPage();
    await page.goto('https://example.com');
    console.log('Navigated to example.com');
    await new Promise(resolve => setTimeout(resolve, 1000));
    console.log('Title:', await page.title());

    // Cleanup
    await client.disconnect();
    await browser.close();
    console.log('Done.');
}

main().catch(console.error);
