// Central place to read AI API keys (Vite-style env vars).
// Keys are optional; consumers should handle empty strings gracefully.

export const openaiApiKey = import.meta.env.VITE_OPENAI_API_KEY || '';
export const geminiApiKey = import.meta.env.VITE_GEMINI_API_KEY || '';

export const hasOpenAIKey = Boolean(openaiApiKey);
export const hasGeminiKey = Boolean(geminiApiKey);

