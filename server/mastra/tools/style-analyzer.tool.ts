import { createTool } from '@mastra/core/tools';
import { z } from 'zod';

export const styleAnalyzerTool = createTool({
  id: 'analyze-writing-style',
  description: 'Analyzes an array of posts to extract writing style characteristics including tone, structure, vocabulary, and patterns',
  inputSchema: z.object({
    posts: z.array(z.string()).describe('Array of sample posts to analyze'),
  }),
  outputSchema: z.object({
    tone: z.string().describe('Overall tone (e.g., professional, casual, inspirational, educational)'),
    avgLength: z.number().describe('Average post length in characters'),
    commonPhrases: z.array(z.string()).describe('Common phrases or patterns used'),
    structure: z.string().describe('Post structure pattern (e.g., hook-story-lesson, question-answer, listicle)'),
    vocabulary: z.array(z.string()).describe('Notable vocabulary and word choices'),
    hooks: z.array(z.string()).describe('Common opening hooks or patterns'),
    callToActions: z.array(z.string()).describe('Common CTAs or closing patterns'),
  }),
  execute: async ({ context }) => {
    const { posts } = context;
    
    // Calculate average length
    const totalLength = posts.reduce((sum, post) => sum + post.length, 0);
    const avgLength = Math.round(totalLength / posts.length);
    
    // Extract common patterns (basic implementation - the AI will do the heavy lifting)
    const firstLines = posts.map(p => p.split('\n')[0] || p.substring(0, 100));
    const lastLines = posts.map(p => {
      const lines = p.split('\n');
      return lines[lines.length - 1] || p.substring(p.length - 100);
    });
    
    // This is a simplified version - the LLM will provide the actual analysis
    return {
      tone: 'To be determined by LLM analysis',
      avgLength,
      commonPhrases: ['To be extracted by LLM'],
      structure: 'To be analyzed by LLM',
      vocabulary: ['To be identified by LLM'],
      hooks: firstLines.slice(0, 3),
      callToActions: lastLines.slice(0, 3),
    };
  },
});
