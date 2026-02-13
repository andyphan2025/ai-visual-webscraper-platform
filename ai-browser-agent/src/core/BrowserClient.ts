
import { chromium, Browser, Page, CDPSession } from 'playwright-core';

export class BrowserClient {
    private browser: Browser | null = null;
    private page: Page | null = null;
    private cdpSession: CDPSession | null = null;

    constructor(private cdpEndpoint: string) { }

    async connect(): Promise<void> {
        try {
            console.log(`Connecting to browser at ${this.cdpEndpoint}...`);
            this.browser = await chromium.connectOverCDP(this.cdpEndpoint);

            // Get the first context and page, or create new ones if none exist
            const contexts = this.browser.contexts();
            if (contexts.length > 0) {
                const pages = contexts[0].pages();
                if (pages.length > 0) {
                    this.page = pages[0];
                } else {
                    this.page = await contexts[0].newPage();
                }
            } else {
                const context = await this.browser.newContext();
                this.page = await context.newPage();
            }

            this.cdpSession = await this.page.context().newCDPSession(this.page);
            console.log('Successfully connected to browser and CDP session.');
        } catch (error) {
            console.error('Failed to connect to browser:', error);
            throw error;
        }
    }

    async disconnect(): Promise<void> {
        if (this.browser) {
            await this.browser.close();
            this.browser = null;
            this.page = null;
            this.cdpSession = null;
            console.log('Disconnected from browser.');
        }
    }

    getPage(): Page {
        if (!this.page) {
            throw new Error('Browser not connected or no page available.');
        }
        return this.page;
    }

    getCDPSession(): CDPSession {
        if (!this.cdpSession) {
            throw new Error('CDP session not established.');
        }
        return this.cdpSession;
    }

    // --- CDP Command Wrappers ---

    /**
     * Send a raw CDP command to the browser.
     */
    async sendCDPCommand(method: string, params?: Record<string, any>): Promise<any> {
        const session = this.getCDPSession();
        return session.send(method as any, params);
    }

    /**
     * Get the full DOM document as a node tree via CDP.
     */
    async getDOM(): Promise<any> {
        return this.sendCDPCommand('DOM.getDocument', { depth: -1, pierce: true });
    }

    /**
     * Get computed styles for a specific DOM node.
     */
    async getComputedStyles(nodeId: number): Promise<any> {
        return this.sendCDPCommand('CSS.getComputedStyleForNode', { nodeId });
    }

    /**
     * Evaluate a JavaScript expression in the browser context via CDP.
     */
    async evaluateScript(expression: string): Promise<any> {
        return this.sendCDPCommand('Runtime.evaluate', {
            expression,
            returnByValue: true
        });
    }

    /**
     * Capture a screenshot via CDP (returns base64-encoded image).
     */
    async captureScreenshotCDP(format: 'jpeg' | 'png' = 'jpeg', quality?: number): Promise<string> {
        const result = await this.sendCDPCommand('Page.captureScreenshot', {
            format,
            quality: quality ?? (format === 'jpeg' ? 60 : undefined)
        });
        return result.data; // base64-encoded
    }

    /**
     * Enable specific CDP domains (e.g., DOM, CSS, Network).
     */
    async enableDomain(domain: string): Promise<void> {
        await this.sendCDPCommand(`${domain}.enable`);
    }

    /**
     * Get network cookies via CDP.
     */
    async getCookies(): Promise<any> {
        return this.sendCDPCommand('Network.getCookies');
    }

    /**
     * Emulate a device viewport via CDP.
     */
    async emulateDevice(width: number, height: number, deviceScaleFactor: number = 1, mobile: boolean = false): Promise<void> {
        await this.sendCDPCommand('Emulation.setDeviceMetricsOverride', {
            width,
            height,
            deviceScaleFactor,
            mobile
        });
    }
}
