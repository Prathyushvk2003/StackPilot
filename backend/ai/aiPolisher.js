/**
 * aiPolisher.js — Optional AI layer that refines explanation text.
 * 
 * Design decision: AI is STRICTLY isolated from the decision computation.
 * This module ONLY receives already-computed explanation text and polishes
 * the language. It cannot alter scores, weights, or rankings in any way.
 * 
 * If OPENAI_API_KEY is not set, this module returns the raw text unchanged.
 * The rest of the system must function identically with or without AI.
 */

/**
 * Polish the raw explanation text using an LLM.
 * Falls back to raw text if AI is unavailable.
 * 
 * @param {string} rawText - Plain explanation from explanationEngine.js
 * @returns {Promise<string>} Polished (or original) explanation text
 */
async function polishExplanation(rawText) {
    // If no API key is set, skip polishing — return text as-is
    if (!process.env.OPENAI_API_KEY) {
        return rawText;
    }

    try {
        const { OpenAI } = require('openai');
        const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

        const response = await openai.chat.completions.create({
            model: 'gpt-3.5-turbo',
            messages: [
                {
                    role: 'system',
                    content:
                        'You are a technical writing assistant. Rewrite the provided tech stack decision summary in professional, clear, concise English. Do NOT change any numbers, rankings, scores, or factual conclusions. Only improve readability and tone. Preserve all section headers and bullet points.',
                },
                {
                    role: 'user',
                    content: rawText,
                },
            ],
            max_tokens: 800,
            temperature: 0.3,
        });

        return response.choices[0]?.message?.content || rawText;
    } catch (err) {
        // If AI call fails, gracefully fall back to raw text
        console.warn('⚠️ AI polishing failed, using raw explanation:', err.message);
        return rawText;
    }
}

module.exports = { polishExplanation };
