import { createTool } from '@mastra/core/tools';
import { z } from 'zod';

export const contentValidatorTool = createTool({
  id: 'validate-linkedin-content',
  description: 'Validates LinkedIn post content for best practices, character limits, and engagement optimization',
  inputSchema: z.object({
    content: z.string().describe('The post content to validate'),
  }),
  outputSchema: z.object({
    isValid: z.boolean().describe('Whether the content meets LinkedIn guidelines'),
    issues: z.array(z.string()).describe('List of issues found'),
    suggestions: z.array(z.string()).describe('Suggestions for improvement'),
    score: z.number().describe('Content quality score from 0-100'),
  }),
  execute: async ({ context }) => {
    const { content } = context;
    const issues: string[] = [];
    const suggestions: string[] = [];
    
    // Check length (LinkedIn limit is 3000 chars, but 1300-2000 is optimal)
    if (content.length > 3000) {
      issues.push('Content exceeds LinkedIn character limit (3000)');
    } else if (content.length < 100) {
      issues.push('Content is too short for meaningful engagement');
    } else if (content.length > 2000) {
      suggestions.push('Consider shortening to 1300-2000 chars for better engagement');
    }
    
    // Check for engagement elements
    if (!content.includes('?')) {
      suggestions.push('Consider adding a question to encourage engagement');
    }
    
    // Check for line breaks (readability)
    const lineBreaks = (content.match(/\n/g) || []).length;
    if (lineBreaks < 2 && content.length > 500) {
      suggestions.push('Add line breaks for better readability');
    }
    
    // Calculate basic score
    let score = 70;
    if (content.length >= 1300 && content.length <= 2000) score += 10;
    if (lineBreaks >= 2) score += 10;
    if (content.includes('?')) score += 10;
    
    return {
      isValid: issues.length === 0,
      issues,
      suggestions,
      score: Math.min(score, 100),
    };
  },
});
