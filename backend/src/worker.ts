import dotenv from 'dotenv';
dotenv.config();

import { chromium } from 'patchright';
import WebSocket from 'ws';
import { Agent, BrowserClient, LLMService, GeminiProvider } from '@avs/ai-browser-agent';

import http from 'http';

/**
 * The Worker (Browser Container)
 * Runs in Cloud Run. Connects OUT to the Coordinator.
 */
async function startWorker() {
    // Start a dummy HTTP server for Cloud Run health checks
    const port = process.env.PORT || 8080;
    http.createServer((req, res) => {
        res.writeHead(200);
        res.end('Worker is running');
    }).listen(port);
    console.log(`[Worker] Health check server listening on port ${port}`);
    const coordinatorUrl = process.env.COORDINATOR_URL || 'ws://localhost:3000';
    const sessionId = process.env.SESSION_ID;

    if (!sessionId) {
        console.warn('[Worker] No SESSION_ID provided. Staying alive for health checks...');
        return;
    }

    console.log(`[Worker] Starting for session ${sessionId}...`);

    let ws: WebSocket;
    while (true) {
        try {
            ws = new WebSocket(`${coordinatorUrl}?type=worker&id=${sessionId}`);
            // Briefly wait to see if 'error' fires immediately (some clients do)
            await new Promise((resolve, reject) => {
                ws.once('open', resolve);
                ws.once('error', reject);
            });
            console.log(`[Worker] Connected to Coordinator at ${coordinatorUrl}`);
            break;
        } catch (err) {
            console.error('[Worker] Failed to connect to coordinator, retrying in 2s...');
            await new Promise(r => setTimeout(r, 2000));
        }
    }

    ws.on('error', (err) => {
        console.error('[Worker] WebSocket connection error:', err);
    });

    // Launch headless browser
    const browser = await chromium.launch({
        headless: true,
        executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    const context = await browser.newContext({
        viewport: { width: 1280, height: 720 }
    });
    const page = await context.newPage();

    // Use CDP for screencasting
    const client = await context.newCDPSession(page);

    // Setup Agent components
    // We create a minimal BrowserClient that uses our existing page
    const agentBrowserClient = {
        getPage: () => page,
        getCDPSession: () => client
    } as any;

    const geminiKey = process.env.GEMINI_API_KEY || '';
    const llmProvider = new GeminiProvider(geminiKey);
    const agent = new Agent(agentBrowserClient, llmProvider);

    await client.send('Page.startScreencast', {
        format: 'jpeg',
        quality: 60,
        maxWidth: 1280,
        maxHeight: 720,
        everyNthFrame: 1
    });

    client.on('Page.screencastFrame', (params) => {
        const { data, sessionId: frameSessionId } = params;
        if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: 'frame', data }));
            client.send('Page.screencastFrameAck', { sessionId: frameSessionId }).catch(() => { });
        }
    });

    // Handle incoming messages (Input from User or Commands from Coordinator)
    ws.on('message', async (data: string) => {
        try {
            const message = JSON.parse(data.toString());

            switch (message.type) {
                case 'navigate':
                    console.log(`[Worker] Navigating to ${message.url}`);
                    await page.goto(message.url, { waitUntil: 'domcontentloaded' });
                    break;
                case 'interaction':
                    // Map interaction back to Playwright
                    const event = message.event;
                    await performAction(page, event);
                    break;
                case 'agent-command':
                    console.log(`[Worker] Received Agent Command: ${message.prompt}`);
                    if (!geminiKey) {
                        ws.send(JSON.stringify({
                            type: 'agent-response',
                            content: 'Error: GEMINI_API_KEY is not set in the worker environment.'
                        }));
                        break;
                    }

                    // Run the agent in a non-blocking way
                    runAgent(agent, message.prompt, ws);
                    break;
            }
        } catch (e) {
            console.error('[Worker] Failed to process message:', e);
        }
    });

    ws.on('close', async () => {
        console.log('[Worker] Coordinator connection closed. Shutting down...');
        await browser.close();
        process.exit(0);
    });
}

async function runAgent(agent: Agent, prompt: string, ws: WebSocket) {
    try {
        ws.send(JSON.stringify({ type: 'agent-response', content: 'Agent is starting...' }));

        // We could monkey-patch the console.log or use an event-based agent reporter here.
        // For now, we just run it and send a final response.
        await agent.run(prompt);

        ws.send(JSON.stringify({ type: 'agent-response', content: 'Task completed!' }));
    } catch (err: any) {
        console.error('[Worker] Agent error:', err);
        ws.send(JSON.stringify({ type: 'agent-response', content: `Agent Error: ${err.message}` }));
    }
}

async function performAction(page: any, event: any) {
    const { type, x, y, key, deltaX, deltaY, char } = event;
    switch (type) {
        case 'mousemove': await page.mouse.move(x, y); break;
        case 'mousedown': await page.mouse.move(x, y); await page.mouse.down(); break;
        case 'mouseup': await page.mouse.up(); break;
        case 'keydown': await page.keyboard.down(key); break;
        case 'keyup': await page.keyboard.up(key); break;
        case 'wheel': await page.mouse.wheel(deltaX, deltaY); break;
        case 'char': await page.keyboard.type(char); break;
    }
}

startWorker().catch(console.error);
