import { chromium, Browser, BrowserContext, Page, CDPSession } from 'patchright';
import { Socket } from 'socket.io';

interface ActionLog {
    timestamp: number;
    type: string;
    payload: any;
    selector?: string;
    duration?: number;
}

export class BrowserSession {
    private context: BrowserContext | null = null;
    private page: Page | null = null;
    private client: CDPSession | null = null;
    private socket: Socket;
    private events: ActionLog[] = [];

    constructor(socket: Socket) {
        this.socket = socket;
    }

    async init() {
        const userDataDir = './user_data';
        this.context = await chromium.launchPersistentContext(userDataDir, {
            headless: true,
            args: [
                '--no-sandbox',
                '--disable-setuid-sandbox',
                '--disable-blink-features=AutomationControlled'
            ],
            viewport: { width: 1280, height: 720 },
            deviceScaleFactor: 1
        });

        this.page = this.context.pages().length > 0 ? this.context.pages()[0] : await this.context.newPage();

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
            await this.performAction(event.type, event);
        } catch (e) {
            console.error('Input handling error:', e);
        }
    }

    private async performAction(type: string, payload: any) {
        if (!this.page) return;
        switch (type) {
            case 'mousemove':
                await this.page.mouse.move(payload.x, payload.y);
                break;
            case 'mousedown':
                await this.page.mouse.down();
                break;
            case 'mouseup':
                await this.page.mouse.up();
                break;
            case 'keydown':
                await this.page.keyboard.down(payload.key);
                break;
            case 'keyup':
                await this.page.keyboard.up(payload.key);
                break;
            case 'wheel':
                await this.page.mouse.wheel(payload.deltaX, payload.deltaY);
                break;
            case 'char':
                await this.page.keyboard.type(payload.char);
                break;
        }
    }

    async close() {
        if (this.context) {
            await this.context.close();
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
        let lastInputTimestamp: number = 0;

        for (const event of this.events) {
            const isTextKey = event.type === 'interaction' &&
                event.payload.type === 'keydown' &&
                event.payload.key.length === 1;

            if (isTextKey) {
                if (currentInput && currentInput.selector === event.selector) {
                    currentInput.payload.text += event.payload.key;
                    lastInputTimestamp = event.timestamp;
                } else {
                    if (currentInput) {
                        currentInput.duration = lastInputTimestamp - currentInput.timestamp;
                        processedEvents.push(currentInput);
                    }
                    currentInput = {
                        timestamp: event.timestamp,
                        type: 'input',
                        selector: event.selector,
                        payload: {
                            text: event.payload.key,
                        }
                    };
                    lastInputTimestamp = event.timestamp;
                }
            } else {
                if (currentInput) {
                    currentInput.duration = lastInputTimestamp - currentInput.timestamp;
                    processedEvents.push(currentInput);
                    currentInput = null;
                }
                processedEvents.push(event);
            }
        }

        if (currentInput) {
            currentInput.duration = lastInputTimestamp - currentInput.timestamp;
            processedEvents.push(currentInput);
        }

        return processedEvents;
    }

    async replay() {
        if (this.events.length === 0) return;

        const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));
        let lastTime = this.events[0].timestamp;

        console.log(`Starting replay of ${this.events.length} events...`);
        this.socket.emit('replay_status', { state: 'executing', message: 'Starting replay...' });

        for (const event of this.events) {
            const delay = event.timestamp - lastTime;
            if (delay > 0) {
                this.socket.emit('replay_status', {
                    state: 'waiting',
                    duration: delay,
                    message: `Waiting before ${event.type}...`
                });
                await sleep(delay);
            }

            this.socket.emit('replay_status', {
                state: 'executing',
                event: event,
                message: `Executing ${event.type}...`
            });

            if (event.type === 'navigate') {
                console.log('Replay navigation:', event.payload.url);
                if (this.page) {
                    try {
                        await this.page.goto(event.payload.url, { waitUntil: 'domcontentloaded' });
                    } catch (e) {
                        console.error('Replay navigation error:', e);
                    }
                }
            } else if (event.type === 'interaction') {
                await this.performAction(event.payload.type, event.payload);
            } else if (event.type === 'navigation_back') {
                await this.page?.goBack();
            } else if (event.type === 'navigation_forward') {
                await this.page?.goForward();
            }

            lastTime = event.timestamp;
        }

        this.socket.emit('replay_status', { state: 'finished', message: 'Replay finished' });
        console.log('Replay finished.');
    }
}
