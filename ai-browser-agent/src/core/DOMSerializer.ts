
import { Page } from 'playwright-core';

export interface SerializedNode {
    id: number;
    tag: string;
    text?: string;
    attributes?: Record<string, string>;
    children?: SerializedNode[];
    role?: string;
    isInteractable?: boolean;
    selector?: string;
}

export class DOMSerializer {
    /**
     * Serializes the current page DOM into a compact JSON structure suitable for LLM consumption.
     * Runs inside the browser context for maximum accuracy.
     */
    static async serialize(page: Page): Promise<string> {
        return await page.evaluate(`(() => {
            let nodeIdCounter = 0;

            function isInteractable(element) {
                const role = element.getAttribute('role');
                const interactableRoles = ['button', 'link', 'checkbox', 'menuitem', 'option', 'radio', 'switch', 'tab', 'textbox'];
                const interactableTags = ['BUTTON', 'A', 'INPUT', 'SELECT', 'TEXTAREA', 'DETAILS', 'SUMMARY'];

                if (interactableRoles.includes(role || '') || interactableTags.includes(element.tagName)) {
                    return true;
                }

                // Check for cursor style or onclick
                const style = window.getComputedStyle(element);
                if (style.cursor === 'pointer' || element.onclick) {
                    return true;
                }

                // Check for aria-attributes that imply interaction
                if (element.hasAttribute('aria-label') || element.hasAttribute('aria-expanded') || element.hasAttribute('aria-haspopup')) {
                    return true;
                }

                return false;
            }

            function getEssentialAttributes(element) {
                const attrs = {};
                const essential = ['id', 'name', 'placeholder', 'aria-label', 'href', 'type', 'value', 'title', 'role'];

                for (const attr of essential) {
                    const val = element.getAttribute(attr);
                    if (val) attrs[attr] = val;
                }

                return attrs;
            }

            function getCssSelector(element) {
                if (element.id) {
                    // Quick check if the ID is purely unique on the page
                    try {
                        if (document.querySelectorAll('#' + CSS.escape(element.id)).length === 1) {
                            return '#' + CSS.escape(element.id);
                        }
                    } catch (e) {
                        // ignore invalid ID errors
                    }
                }

                let path = [];
                let current = element;

                while (current && current.nodeType === Node.ELEMENT_NODE) {
                    let selector = current.nodeName.toLowerCase();
                    if (current.id) {
                        try {
                            if (document.querySelectorAll('#' + CSS.escape(current.id)).length === 1) {
                                path.unshift('#' + CSS.escape(current.id));
                                break; // Stop here if we found a unique parent ID
                            }
                        } catch (e) { }
                    }

                    let sibling = current;
                    let nth = 1;
                    while (sibling.previousElementSibling) {
                        sibling = sibling.previousElementSibling;
                        if (sibling.nodeName.toLowerCase() === selector) {
                            nth++;
                        }
                    }

                    if (nth > 1 || document.querySelectorAll(\`\${selector}:first-of-type\`).length > 1) {
                        selector += \`:nth-of-type(\${nth})\`;
                    }

                    path.unshift(selector);
                    current = current.parentElement;
                }
                return path.join(' > ');
            }

            function processNode(node) {
                if (node.nodeType === Node.TEXT_NODE) {
                    const text = node.textContent?.trim();
                    if (!text) return null;
                    return { id: nodeIdCounter++, tag: 'text', text };
                }

                if (node.nodeType !== Node.ELEMENT_NODE) return null;

                const element = node;
                const tagName = element.tagName;

                // Prune non-content tags
                const ignoredTags = ['SCRIPT', 'STYLE', 'NOSCRIPT', 'SVG', 'PATH', 'IFRAME'];
                if (ignoredTags.includes(tagName)) return null;

                const interactable = isInteractable(element);
                const attributes = getEssentialAttributes(element);
                const role = element.getAttribute('role') || undefined;
                let selector;
                try {
                    selector = interactable || tagName.toLowerCase() === 'body' ? getCssSelector(element) : undefined;
                } catch (e) {
                    // Fallback just in case standard selector gen fails
                    selector = undefined;
                }

                const serialized = {
                    id: nodeIdCounter++,
                    tag: tagName.toLowerCase(),
                    isInteractable: interactable || undefined,
                    role,
                    attributes: Object.keys(attributes).length > 0 ? attributes : undefined,
                    selector
                };

                // Handle text content for leaf elements or elements with short text
                if (element.childNodes.length === 1 && element.firstChild?.nodeType === Node.TEXT_NODE) {
                    const text = element.firstChild.textContent?.trim();
                    if (text && text.length < 500) {
                        serialized.text = text;
                    }
                } else {
                    const children = [];
                    for (const child of element.childNodes) {
                        const childSerialized = processNode(child);
                        if (childSerialized) {
                            children.push(childSerialized);
                        }
                    }
                    if (children.length > 0) {
                        serialized.children = children;
                    }
                }

                // Prune empty non-interactable containers (like empty divs)
                if (!serialized.isInteractable && !serialized.text && (!serialized.children || serialized.children.length === 0)) {
                    // Exceptions for some semantic tags that might be empty but meaningful
                    const semanticTags = ['main', 'article', 'section', 'nav', 'header', 'footer'];
                    if (!semanticTags.includes(serialized.tag)) {
                        return null;
                    }
                }

                return serialized;
            }

            const tree = processNode(document.body);
            return JSON.stringify(tree);
        })()`);
    }
}
