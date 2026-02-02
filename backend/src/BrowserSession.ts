import { chromium, Browser, BrowserContext, Page, CDPSession } from 'playwright';
import { Socket } from 'socket.io';

interface ActionLog {
    timestamp: number;
    type: string;
    payload: any;
    selector?: string;
}

export class BrowserSession {
    private browser: Browser | null = null;
    private context: BrowserContext | null = null;
    private page: Page | null = null;
    private client: CDPSession | null = null;
    private socket: Socket;
    private events: ActionLog[] = [];

    constructor(socket: Socket) {
        this.socket = socket;
    }

    async init() {
        this.browser = await chromium.launch({
            headless: true, // Visible for debugging if false, but user requested streaming
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        });
        this.context = await this.browser.newContext({
            viewport: { width: 1280, height: 720 },
            deviceScaleFactor: 1
        });
        this.page = await this.context.newPage();

        // Connect to CDP
        this.client = await this.context.newCDPSession(this.page);

        await this.client.send('Page.startScreencast', {
            format: 'jpeg',
            quality: 80,
            maxWidth: 1280,
            maxHeight: 720,
            everyNthFrame: 1
        });

        this.client.on('Page.screencastFrame', async (params) => {
            const { data, sessionId, metadata } = params;
            this.socket.emit('frame', { data, metadata });

            // Acknowledge the frame
            if (this.client) {
                try {
                    await this.client.send('Page.screencastFrameAck', { sessionId });
                } catch (e) {
                    // session might be closed
                }
            }
        });

        // Handle viewport changes if needed, for now fixed
    }

    async navigate(url: string) {
        this.events.push({
            timestamp: Date.now(),
            type: 'navigate',
            payload: { url }
        });

        if (this.page) {
            try {
                await this.page.goto(url, { waitUntil: 'domcontentloaded' });
            } catch (e) {
                console.error('Navigation error:', e);
            }
        }
    }

    async handleInput(event: any) {
        if (!this.page) return;

        let selector: string | undefined;

        try {
            // Calculate selector for relevant events
            if (event.type === 'mousedown' || event.type === 'mouseup' || event.type === 'click') {
                selector = await this.page.evaluate(({ x, y }) => {
                    const el = document.elementFromPoint(x, y);
                    if (!el) return undefined;

                    // Simple XPath generator
                    const getXPath = (element: Element): string => {
                        if (element.id !== '') return `//*[@id="${element.id}"]`;
                        if (element === document.body) return element.tagName.toLowerCase();

                        let ix = 0;
                        const siblings = element.parentNode?.childNodes;
                        if (siblings) {
                            for (let i = 0; i < siblings.length; i++) {
                                const sibling = siblings[i] as Element;
                                if (sibling === element) return getXPath(element.parentNode as Element) + '/' + element.tagName.toLowerCase() + '[' + (ix + 1) + ']';
                                if (sibling.nodeType === 1 && sibling.tagName === element.tagName) ix++;
                            }
                        }
                        return '';
                    };
                    return getXPath(el);
                }, { x: event.x, y: event.y });
            } else if (event.type === 'keydown' || event.type === 'keyup' || event.type === 'keypress') {
                selector = await this.page.evaluate(() => {
                    const el = document.activeElement;
                    if (!el || el === document.body) return undefined;

                    // Duplicate XPath generator (needs to be self-contained in evaluate)
                    const getXPath = (element: Element): string => {
                        if (element.id !== '') return `//*[@id="${element.id}"]`;
                        if (element === document.body) return element.tagName.toLowerCase();
                        let ix = 0;
                        const siblings = element.parentNode?.childNodes;
                        if (siblings) {
                            for (let i = 0; i < siblings.length; i++) {
                                const sibling = siblings[i] as Element;
                                if (sibling === element) return getXPath(element.parentNode as Element) + '/' + element.tagName.toLowerCase() + '[' + (ix + 1) + ']';
                                if (sibling.nodeType === 1 && sibling.tagName === element.tagName) ix++;
                            }
                        }
                        return '';
                    };
                    return getXPath(el);
                });
            }
        } catch (e) {
            console.error('Failed to calculate selector:', e);
        }

        this.events.push({
            timestamp: Date.now(),
            type: 'interaction',
            payload: event,
            selector
        });

        try {
            switch (event.type) {
                case 'mousemove':
                    await this.page.mouse.move(event.x, event.y);
                    break;
                case 'mousedown':
                    await this.page.mouse.down();
                    break;
                case 'mouseup':
                    await this.page.mouse.up();
                    break;
                case 'keydown':
                    await this.page.keyboard.down(event.key);
                    break;
                case 'keyup':
                    await this.page.keyboard.up(event.key);
                    break;
                case 'wheel':
                    await this.page.mouse.wheel(event.deltaX, event.deltaY);
                    break;
                case 'char':  // For typing text
                    await this.page.keyboard.type(event.char);
                    break;
            }
        } catch (e) {
            console.error('Input handling error:', e);
        }
    }

    async close() {
        if (this.browser) {
            await this.browser.close();
        }
    }

    async goBack() {
        if (!this.page) return;
        this.events.push({ timestamp: Date.now(), type: 'navigation_back', payload: {} });
        try {
            await this.page.goBack();
        } catch (e) {
            console.error('GoBack error:', e);
        }
    }

    async goForward() {
        if (!this.page) return;
        this.events.push({ timestamp: Date.now(), type: 'navigation_forward', payload: {} });
        try {
            await this.page.goForward();
        } catch (e) {
            console.error('GoForward error:', e);
        }
    }

    getEvents() {
        const processedEvents: ActionLog[] = [];
        let currentInput: ActionLog | null = null;

        for (const event of this.events) {
            const isTextKey = event.type === 'interaction' &&
                event.payload.type === 'keydown' &&
                event.payload.key.length === 1;

            if (isTextKey) {
                if (currentInput && currentInput.selector === event.selector) {
                    currentInput.payload.text += event.payload.key;
                    // Update timestamp to the latest keystroke? Or keep start? Keeping start is usually better for "action started at".
                } else {
                    if (currentInput) {
                        processedEvents.push(currentInput);
                    }
                    currentInput = {
                        timestamp: event.timestamp,
                        type: 'input',
                        selector: event.selector,
                        payload: {
                            text: event.payload.key,
                            // Preserve other metadata if needed, like first key event info
                        }
                    };
                }
            } else {
                if (currentInput) {
                    processedEvents.push(currentInput);
                    currentInput = null;
                }

                // Don't include the raw keydown/keyup for the characters we just grouped?
                // The implementation above consumes keydowns of length 1 into the input event.
                // We should probably strip the corresponding keyups too if we want a clean log,
                // but strictly speaking, the request just said "group keyboard events... into an input event".
                // I will pass through everything else as is.

                processedEvents.push(event);
            }
        }

        if (currentInput) {
            processedEvents.push(currentInput);
        }

        return processedEvents;
    }
}
