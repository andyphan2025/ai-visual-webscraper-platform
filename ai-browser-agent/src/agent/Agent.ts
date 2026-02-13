
import { BrowserClient } from '../core/BrowserClient';
import { LLMService, LLMMessage } from '../core/LLMService';
import { AgentState } from './AgentState';
import { z } from 'zod';

// Define the action schema for structured output
const ActionSchema = z.object({
    action: z.enum(['click', 'type', 'scroll', 'navigate', 'wait', 'done', 'fail']),
    selector: z.string().optional(),
    text: z.string().optional(),
    url: z.string().optional(),
    x: z.number().optional(),
    y: z.number().optional(),
    reason: z.string().describe("Reason for choosing this action")
});

type AgentAction = z.infer<typeof ActionSchema>;

import { SYSTEM_PROMPT } from './prompts';

export class Agent {
    private history: LLMMessage[] = [];
    private maxSteps: number = 20;

    constructor(
        private browserClient: BrowserClient,
        private llmService: LLMService,
        private systemPrompt: string = SYSTEM_PROMPT
    ) { }

    async run(goal: string): Promise<void> {
        console.log(`Starting agent with goal: ${goal}`);
        this.history.push({ role: 'system', content: this.systemPrompt });
        this.history.push({ role: 'user', content: goal });

        for (let step = 1; step <= this.maxSteps; step++) {
            console.log(`\n--- Step ${step} ---`);

            // 1. Observe
            const state = await this.observe();
            console.log(`Observed: ${state.title} (${state.url})`);

            // 2. Think
            const action = await this.think(state);
            console.log(`Decided to: ${action.action} - ${action.reason}`);

            // 3. Act
            if (action.action === 'done') {
                console.log('Goal achieved!');
                break;
            }
            if (action.action === 'fail') {
                console.log('Failed to achieve goal.');
                break;
            }

            await this.act(action);
        }
    }

    private async observe(): Promise<AgentState> {
        const page = this.browserClient.getPage();
        const url = page.url();
        const title = await page.title();

        // Capture screenshot
        const screenshotBuffer = await page.screenshot({ type: 'jpeg', quality: 60 });
        const screenshot = screenshotBuffer.toString('base64');
        const dataUrl = `data:image/jpeg;base64,${screenshot}`;

        // Get simplified DOM (using accessibility snapshot for now as it's cleaner)
        // @ts-ignore
        const snapshot = await page.accessibility.snapshot();
        const dom = JSON.stringify(snapshot, null, 2);
        // Note: For a real full-scale agent, we might want a more sophisticated DOM serializer
        // that includes ids, classes, interactable elements, etc.

        return { url, title, screenshot: dataUrl, dom };
    }

    private async think(state: AgentState): Promise<AgentAction> {
        // Construct the prompt with state
        const stateDescription = `
        Current URL: ${state.url}
        Page Title: ${state.title}
        DOM Structure (Simplified):
        \`\`\`json
        ${state.dom}
        \`\`\`
        `;

        const message: LLMMessage = {
            role: 'user',
            content: [
                { type: 'text', text: `Current State:\n${stateDescription}\n\nWhat is the next action?` }
            ]
        };

        if (state.screenshot) {
            (message.content as any[]).push({
                type: 'image_url',
                image_url: { url: state.screenshot }
            });
        }

        // Add state observation to history temporarily for this thought process
        const currentHistory = [...this.history, message];

        // Use structured output to get the action
        // In a real loop, we should probably summarize history or handle context window limits
        const action = await this.llmService.generateStructured(currentHistory, ActionSchema);

        // Add the agent's thought/action to history
        this.history.push(message);
        this.history.push({
            role: 'assistant',
            content: JSON.stringify(action)
        });

        return action;
    }

    private async act(action: AgentAction): Promise<void> {
        const page = this.browserClient.getPage();

        try {
            switch (action.action) {
                case 'navigate':
                    if (action.url) await page.goto(action.url);
                    break;
                case 'click':
                    if (action.selector) await page.click(action.selector);
                    break;
                case 'type':
                    if (action.selector && action.text) await page.fill(action.selector, action.text);
                    break;
                case 'scroll':
                    if (action.x !== undefined && action.y !== undefined) await page.evaluate((pos) => window.scrollTo(pos.x, pos.y), { x: action.x, y: action.y });
                    break;
                case 'wait':
                    await page.waitForTimeout(2000);
                    break;
                default:
                    console.log(`Unknown action or not implemented: ${action.action}`);
            }
        } catch (error) {
            console.error(`Error executing action ${action.action}:`, error);
            // We should probably feed this error back to the LLM in the next step
            this.history.push({
                role: 'user',
                content: `Action ${action.action} failed: ${error}`
            });
        }
    }
}
