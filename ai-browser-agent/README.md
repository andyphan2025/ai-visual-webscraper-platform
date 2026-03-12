# AI Browser Agent

The `ai-browser-agent` is an autonomous, LLM-powered browser automation tool. It determines how to navigate, interact with, and extract data from web pages by analyzing the DOM and deciding on actions dynamically.

## Architecture Overview

The system is composed of four main pillars that work together to execute high-level user goals:

1. **`Agent`** (`src/agent/Agent.ts`): The orchestrator. It manages the execution loop, maintains an internal memory, tracks the conversation history with the LLM, and dispatches actions to the browser.
2. **`DOMSerializer`** (`src/core/DOMSerializer.ts`): The eyes of the agent. It translates the raw browser DOM into a highly optimized, semantic JSON tree. It calculates exact CSS selectors and interactability flags, drastically reducing token usage while preserving vital contextual information for the LLM.
3. **`BrowserClient`** (`src/core/BrowserClient.ts`): The hands of the agent. A wrapper around Playwright that executes physical actions (clicks, typing, file uploads) on the actual web page.
4. **`LLMService`** (`src/core/LLMService.ts`): The brain of the agent. It interfaces with the underlying Language Model (e.g., GPT-4o, Claude) using strict structured outputs to determine the next logical step.

## The Execution Loop: Observe, Think, Act

The agent achieves goals through a continuous, state-driven loop (up to a defined `maxSteps` limit) located in the `Agent.run()` method.

### 1. Observe
The `Agent` queries the `BrowserClient` for the current page state, extracting the URL, Page Title, a visual screenshot buffer, and the JSON tree from the `DOMSerializer`.

### 2. Think
The observed `AgentState` is injected into a system prompt alongside the agent's internal scratchpad `memory`. The `LLMService` processes this context and outputs a structured choice adhering to the `ActionSchema`.

During this phase, the agent is instructed to update its `memory`—a self-updating string where it tracks completed sub-tasks, stores extracted data, and maps out future steps across page loads.

### 3. Act
The decided action is parsed and executed via Playwright.

#### Supported Actions (`ActionSchema`)
*   `click(selector)`: Triggers a click event on an element.
*   `type(selector, text)`: Fills an input field.
*   `upload(selector, path)`: Injects a file into an `<input type="file">`.
*   `extract(selector, attributes)`: Scrapes all matching elements for text and explicit attributes (e.g., `href`, `src`), pushing the results back into the agent's memory for the next loop.
*   `scroll(x, y)`: Scrolls the viewport.
*   `navigate(url)`: Directs the browser to a new page.
*   `wait()`: explicitly delays execution for page loading.
*   `done()`: Signals the original user-provided goal is accomplished.
*   `fail(reason)`: Signals an irrecoverable error or inability to proceed.

After executing the action, any immediate programmatic feedback (like the data returned from an `extract` action) is pushed directly into the LLM's conversation history before the loop begins again.

## Setup & Running

Make sure Playwright browsers are installed:
\`\`\`bash
npx patchright install
\`\`\`

To build the TypeScript project:
\`\`\`bash
npm run build
\`\`\`
