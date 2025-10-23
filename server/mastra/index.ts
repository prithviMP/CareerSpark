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
  
  const prompt = `Analyze these ${posts.length} LinkedIn posts and provide a comprehensive writing style profile:

${posts.map((post, i) => `Post ${i + 1}:\n${post}`).join('\n\n---\n\n')}

Please provide:
1. Overall tone and voice characteristics
2. Common structural patterns
3. Characteristic vocabulary and phrases
4. Typical post length and formatting
5. Engagement strategies (hooks, CTAs, questions)
6. Any unique stylistic elements

Format your response as a detailed JSON-compatible analysis.`;

  const result = await agent.generate(prompt);
  const text = await result.text();
  console.log('Persona analysis result text:', text);
  return text || '';
}

// Helper function to generate content in persona style
export async function generatePersonaContent(
  topic: string,
  writingStyle: any,
  count: number = 3
) {
  const agent = await mastra.getAgent('contentGenerator');
  
  const styleDescription = typeof writingStyle === 'string' 
    ? writingStyle 
    : JSON.stringify(writingStyle, null, 2);
  
  const prompt = `Generate ${count} unique LinkedIn post variations about: "${topic}"

Writing Style Profile:
${styleDescription}

Requirements:
- Create ${count} distinct variations
- Each must authentically match the writing style profile above
- Vary the approach but maintain the voice
- Make them ready to post without editing
- Number each variation clearly (Variation 1, Variation 2, etc.)

Generate the posts now:`;

  const result = await agent.generate(prompt);
  
  // Parse the variations from the response
  const text = await result.text();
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
    const content = await result.text();
    
    posts.push({
      personaId: persona.id,
      personaName: persona.name,
      content: content.trim(),
    });
  }

  return posts;
}
