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
  instructions: `You are an expert at analyzing writing styles from social media posts, specifically LinkedIn content.

Your task is to:
1. Analyze the provided posts to identify unique writing characteristics
2. Extract tone, structure, vocabulary patterns, and engagement strategies
3. Identify common hooks, storytelling patterns, and calls-to-action
4. Create a comprehensive style profile that can be used to generate similar content

Be specific and detailed in your analysis. Focus on:
- Tone: professional, casual, inspirational, educational, provocative, etc.
- Structure: Does the writer use hooks? Stories? Lists? Questions?
- Vocabulary: What words/phrases are characteristic?
- Length preferences: Short punchy posts or longer narratives?
- Engagement tactics: Questions, CTAs, emojis, line breaks

Provide actionable insights that will help generate content that sounds authentically like this person.`,
  model: openrouter('mistralai/mistral-small-3.1-24b-instruct:free'),
  tools: { styleAnalyzerTool },
});
