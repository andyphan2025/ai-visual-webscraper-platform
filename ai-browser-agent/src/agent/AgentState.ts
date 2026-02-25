
export interface AgentState {
    url: string;
    title: string;
    screenshot?: string; // Base64 encoded image
    dom?: string; // Simplified DOM or accessibility tree
    memory?: string; // Agent's internal scratchpad memory
    lastAction?: string;
    lastResult?: string;
}
