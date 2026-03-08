/**
 * App configuration – driven by .env variables.
 * Add VITE_APP_NAME / VITE_APP_TAGLINE / VITE_APP_URL to .env to override.
 */
export const APP_NAME    = import.meta.env.VITE_APP_NAME    ?? 'Crawvex'
export const APP_TAGLINE = import.meta.env.VITE_APP_TAGLINE ?? 'Scrape the web, visually, instantly.'
export const APP_URL     = import.meta.env.VITE_APP_URL     ?? 'https://crawvex.ai'
