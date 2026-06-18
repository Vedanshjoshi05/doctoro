const axios = require('axios');
const logger = require('./logger');

const DEFAULT_MODEL = process.env.OPENROUTER_MODEL || 'mistralai/mistral-7b-instruct';

/**
 * Chat with OpenRouter (OpenAI-compatible API).
 * @param {Array}  messages    - [{role, content}, ...]
 * @param {Object} opts        - model, max_tokens, temperature, response_format
 * @returns {string}           - assistant message text
 */
const chat = async (messages, opts = {}) => {
  const payload = {
    model: opts.model || DEFAULT_MODEL,
    messages,
    max_tokens: opts.max_tokens || 1000,
    temperature: opts.temperature ?? 0.7,
  };
  if (opts.json) payload.response_format = { type: 'json_object' };

  const { data } = await axios.post(
    'https://openrouter.ai/api/v1/chat/completions',
    payload,
    {
      headers: {
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': process.env.CLIENT_URL || 'http://localhost:3000',
        'X-Title': 'DoctorApp AI',
      },
      timeout: 30000,
    }
  );

  return data.choices[0].message.content;
};

/**
 * Convenience wrapper that parses JSON from the response.
 */
const chatJSON = async (messages, opts = {}) => {
  const text = await chat(messages, { ...opts, json: true });
  try {
    const match = text.match(/\{[\s\S]*\}/);
    return match ? JSON.parse(match[0]) : JSON.parse(text);
  } catch (err) {
    logger.error('OpenRouter JSON parse error:', err.message, '\nRaw:', text.slice(0, 200));
    throw new Error('AI returned invalid JSON');
  }
};

module.exports = { chat, chatJSON };
