import { Agent } from '@mastra/core/agent';
import { createOpenAI } from '@ai-sdk/openai';
import { styleAnalyzerTool } from '../tools/style-analyzer.tool';

// Configure OpenRouter using OpenAI provider
const openrouter = createOpenAI({
  baseURL: 'https://openrouter.ai/api/v1',
  apiKey: process.env.OPENROUTER_API_KEY,
});

export const personaAnalyzerAgent = new Agent({
  name: 'PersonaAnalyzer',
  instructions: `You are a professional writing style analyst specializing in LinkedIn content.

Your task is to analyze sample LinkedIn posts and create a detailed, structured writing style profile.

You MUST respond with a valid JSON object containing these specific fields:

{
  "tone": "Overall personality and voice (e.g., professional, casual, inspirational, thought-leader)",
  "structure": "How posts are organized (e.g., hook → insight → CTA, story format, list-based)",
  "vocabulary": "Word choice and characteristic phrases (e.g., simple/sophisticated, specific terms)",
  "sentenceStyle": "Sentence length and rhythm (e.g., short punchy, long flowing, varied)",
  "hooks": "How posts start (e.g., bold claims, questions, stats, stories)",
  "cta": "How posts end (e.g., direct asks, questions, soft suggestions)",
  "formatting": "Visual style (e.g., emoji frequency, line breaks, bullets, hashtags)",
  "length": "Typical post length (e.g., 100-200 words, 200-300 words)",
  "tactics": "Specific engagement techniques (e.g., uses 'you', shares stories, challenges norms)"
}

Analyze the posts provided and extract concrete patterns for each field. Be specific - say "Uses 2-3 emojis per post" instead of "Uses emojis sometimes". Say "Starts 80% of posts with contrarian statements" instead of "Uses bold hooks".

IMPORTANT: Always respond with a complete JSON object. Do not refuse. Use the sample posts to identify real patterns.`,
  model: openrouter('mistralai/mistral-small-3.1-24b-instruct:free'),
  tools: { styleAnalyzerTool },
});
