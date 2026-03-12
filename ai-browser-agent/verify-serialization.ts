import { chromium } from 'playwright-core';
import { DOMSerializer } from './src/core/DOMSerializer';

async function verify() {
    console.log('Launching browser...');
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();

    console.log('Navigating to Wikipedia...');
    await page.goto('https://en.wikipedia.org/wiki/Main_Page', { waitUntil: 'load' });

    console.log('Serializing DOM...');
    const startTime = Date.now();
    const serializedDomStr = await DOMSerializer.serialize(page);
    const duration = Date.now() - startTime;

    console.log(`Serialization took ${duration}ms`);

    const tree = JSON.parse(serializedDomStr);

    // Find some sample interactable elements to verify selectors
    let interactables = 0;
    let withSelectors = 0;
    let samples = [];

    function walk(node: any) {
        if (node.isInteractable) {
            interactables++;
            if (node.selector) {
                withSelectors++;
                if (samples.length < 5) {
                    samples.push({
                        tag: node.tag,
                        text: node.text?.substring(0, 30),
                        selector: node.selector,
                        attributes: node.attributes
                    });
                }
            }
        }
        if (node.children) {
            for (const child of node.children) walk(child);
        }
    }

    walk(tree);

    console.log(`\nFound ${interactables} interactable elements.`);
    console.log(`${withSelectors} of them have a generated CSS selector.\n`);

    console.log('Sample Selectors:');
    console.log(JSON.stringify(samples, null, 2));

    // Verify one of the selectors actually works
    if (samples.length > 0) {
        const testSelector = samples[0].selector;
        console.log(`\nTesting Playwright resolution for selector: ${testSelector}`);
        try {
            const elements = await page.$$(testSelector);
            console.log(`Selector resolved to ${elements.length} element(s).`);
            if (elements.length !== 1) {
                console.error('WARNING: Selector did not resolve to exactly 1 element!');
            }
        } catch (e) {
            console.error(`ERROR: Selector resolution failed:`, e);
        }
    }

    await browser.close();
}

verify().catch(console.error);
