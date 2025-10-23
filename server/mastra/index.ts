import { Mastra } from '@mastra/core';
import { personaAnalyzerAgent } from './agents/persona-analyzer.agent';
import { contentGeneratorAgent } from './agents/content-generator.agent';
import { quickGeneratorAgent } from './agents/quick-generator.agent';

export const mastra = new Mastra({
  agents: { 
    personaAnalyzer: personaAnalyzerAgent,
    contentGenerator: contentGeneratorAgent,
    quickGenerator: quickGeneratorAgent,
  },
});

// Helper function to analyze persona from posts
export async function analyzePersonaStyle(posts: string[]) {
  const agent = await mastra.getAgent('personaAnalyzer');
  
  const prompt = `Analyze these ${posts.length} LinkedIn posts and extract the writing style profile.

SAMPLE POSTS TO ANALYZE:
${posts.map((post, i) => `\n=== Post ${i + 1} ===\n${post}`).join('\n')}

===END OF POSTS===

Based on the posts above, create a JSON writing style profile with these exact fields:
- tone: Overall voice and personality
- structure: How posts are organized
- vocabulary: Word choice and characteristic phrases
- sentenceStyle: Sentence length and rhythm patterns
- hooks: How posts typically start
- cta: How posts typically end
- formatting: Visual style (emojis, breaks, bullets)
- length: Typical post length range
- tactics: Specific engagement techniques used

Respond ONLY with a valid JSON object. No additional text before or after the JSON.`;

  const result = await agent.generate(prompt);
  const text = result.text;
  console.log('Persona analysis result text:', text);
  
  // Try to extract JSON from the response
  let jsonMatch = text.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    return jsonMatch[0];
  }
  
  return text || '';
}

// Helper function to generate content in persona style
export async function generatePersonaContent(
  topic: string,
  writingStyle: any,
  count: number = 3
) {
  const agent = await mastra.getAgent('contentGenerator');
  
  // Format the style profile in a clear, structured way
  let styleDescription = '';
  
  if (typeof writingStyle === 'string') {
    styleDescription = writingStyle;
  } else if (writingStyle && typeof writingStyle === 'object') {
    // Create a formatted description from the style object
    const parts = [];
    if (writingStyle.tone) parts.push(`TONE: ${writingStyle.tone}`);
    if (writingStyle.structure) parts.push(`STRUCTURE: ${writingStyle.structure}`);
    if (writingStyle.vocabulary) parts.push(`VOCABULARY: ${writingStyle.vocabulary}`);
    if (writingStyle.sentenceStyle) parts.push(`SENTENCE STYLE: ${writingStyle.sentenceStyle}`);
    if (writingStyle.hooks) parts.push(`HOOKS: ${writingStyle.hooks}`);
    if (writingStyle.cta) parts.push(`CTA STYLE: ${writingStyle.cta}`);
    if (writingStyle.formatting) parts.push(`FORMATTING: ${writingStyle.formatting}`);
    if (writingStyle.length) parts.push(`LENGTH: ${writingStyle.length}`);
    if (writingStyle.tactics) parts.push(`TACTICS: ${writingStyle.tactics}`);
    
    styleDescription = parts.length > 0 ? parts.join('\n') : JSON.stringify(writingStyle, null, 2);
  }
  
  const prompt = `Create ${count} unique LinkedIn posts about: "${topic}"

WRITING STYLE TO MATCH:
${styleDescription}

TASK:
- Generate exactly ${count} different LinkedIn posts
- Each post must apply the style guidelines above
- Number each one clearly (Variation 1, Variation 2, Variation 3)
- Make each post complete and ready to publish
- Vary the angle/approach but maintain consistent style

Generate all ${count} variations now:`;

  const result = await agent.generate(prompt);
  
  // Parse the variations from the response
  const text = result.text;
  const variations: string[] = [];
  
  // Try to extract numbered variations
  const variationRegex = /Variation\s+\d+:?\s*\n([\s\S]*?)(?=Variation\s+\d+:|$)/gi;
  let match;
  
  while ((match = variationRegex.exec(text)) !== null) {
    if (match[1]) {
      variations.push(match[1].trim());
    }
  }
  
  // If regex parsing fails, split by double newlines and take first 3 substantial chunks
  if (variations.length === 0) {
    const chunks = text.split('\n\n').filter(chunk => chunk.trim().length > 100);
    variations.push(...chunks.slice(0, count));
  }
  
  return variations.length > 0 ? variations : [text];
}

// Helper function for quick multi-persona generation
export async function generateQuickIdea(
  idea: string,
  personas: Array<{ id: string; name: string; writingStyle: any }>
) {
  const agent = await mastra.getAgent('quickGenerator');
  const posts: Array<{ personaId: string; personaName: string; content: string }> = [];

  // Generate a post for each persona
  for (const persona of personas) {
    const styleDescription = typeof persona.writingStyle === 'string' 
      ? persona.writingStyle 
      : JSON.stringify(persona.writingStyle, null, 2);

    const prompt = `Generate ONE compelling LinkedIn post about: "${idea}"

Writing Style Profile for ${persona.name}:
${styleDescription}

Requirements:
- Create ONE engaging LinkedIn post that matches this writing style
- Authentically replicate the tone, structure, and vocabulary patterns
- Make it ready to post without editing
- Focus on providing value and encouraging engagement
- Do NOT number the post or add labels like "Variation 1"

Generate the post now:`;

    const result = await agent.generate(prompt);
    const content = result.text;
    
    posts.push({
      personaId: persona.id,
      personaName: persona.name,
      content: content.trim(),
    });
  }

  return posts;
}
