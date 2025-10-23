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

CRITICAL REQUIREMENTS:
1. Generate ${count} COMPLETELY DIFFERENT posts - not variations of the same post
2. Each post must take a DIFFERENT angle or perspective on the topic
3. EXACTLY match the formatting style specified above (line breaks, emojis, spacing, bullets, etc.)
4. Apply the tone, structure, vocabulary, and sentence style from the profile
5. Match the specified post length
6. Use the hook style and CTA patterns described
7. Label each post clearly as "===VARIATION 1===", "===VARIATION 2===", "===VARIATION 3==="

Generate the ${count} unique posts now, separating each with the === markers:`;

  const result = await agent.generate(prompt);
  
  // Parse the variations from the response
  const text = result.text;
  const variations: string[] = [];
  
  // Try multiple parsing strategies
  
  // Strategy 1: Look for ===VARIATION markers (handles content on same line or next line)
  const markerRegex = /===\s*VARIATION\s+\d+\s*===\s*\n?([\s\S]*?)(?====\s*VARIATION\s+\d+\s*===|$)/gi;
  let match;
  
  while ((match = markerRegex.exec(text)) !== null) {
    if (match[1] && match[1].trim().length > 50) {
      variations.push(match[1].trim());
    }
  }
  
  // Strategy 2: Look for "Variation N:" format
  if (variations.length === 0) {
    const numberedRegex = /(?:Variation\s+\d+:?\s*\n|^\d+\.\s*\n)([\s\S]*?)(?=(?:Variation\s+\d+:|^\d+\.\s*\n)|$)/gim;
    while ((match = numberedRegex.exec(text)) !== null) {
      if (match[1] && match[1].trim().length > 50) {
        variations.push(match[1].trim());
      }
    }
  }
  
  // Strategy 3: Split by "---" or multiple newlines as last resort
  if (variations.length === 0) {
    const separators = text.split(/\n-{3,}\n|\n{4,}/);
    for (const chunk of separators) {
      if (chunk.trim().length > 50) {
        variations.push(chunk.trim());
      }
    }
  }
  
  // Take only the requested count
  const finalVariations = variations.slice(0, count);
  
  // If we still don't have enough, generate them one by one
  if (finalVariations.length < count) {
    console.log(`Warning: Only got ${finalVariations.length} variations, expected ${count}. Response was not properly formatted.`);
    return finalVariations.length > 0 ? finalVariations : [text.trim()];
  }
  
  return finalVariations;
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
    // Format the style profile in a structured way
    let styleDescription = '';
    
    if (typeof persona.writingStyle === 'string') {
      styleDescription = persona.writingStyle;
    } else if (persona.writingStyle && typeof persona.writingStyle === 'object') {
      const parts = [];
      if (persona.writingStyle.tone) parts.push(`TONE: ${persona.writingStyle.tone}`);
      if (persona.writingStyle.structure) parts.push(`STRUCTURE: ${persona.writingStyle.structure}`);
      if (persona.writingStyle.vocabulary) parts.push(`VOCABULARY: ${persona.writingStyle.vocabulary}`);
      if (persona.writingStyle.sentenceStyle) parts.push(`SENTENCE STYLE: ${persona.writingStyle.sentenceStyle}`);
      if (persona.writingStyle.hooks) parts.push(`HOOKS: ${persona.writingStyle.hooks}`);
      if (persona.writingStyle.cta) parts.push(`CTA STYLE: ${persona.writingStyle.cta}`);
      if (persona.writingStyle.formatting) parts.push(`FORMATTING: ${persona.writingStyle.formatting}`);
      if (persona.writingStyle.length) parts.push(`LENGTH: ${persona.writingStyle.length}`);
      if (persona.writingStyle.tactics) parts.push(`TACTICS: ${persona.writingStyle.tactics}`);
      
      styleDescription = parts.length > 0 ? parts.join('\n') : JSON.stringify(persona.writingStyle, null, 2);
    }

    const prompt = `Generate ONE compelling LinkedIn post about: "${idea}"

WRITING STYLE TO MATCH (${persona.name}):
${styleDescription}

CRITICAL REQUIREMENTS:
- Create ONE engaging LinkedIn post that matches this writing style
- EXACTLY replicate the formatting style specified above (line breaks, emojis, spacing, bullets, etc.)
- Apply the tone, structure, vocabulary, and sentence style from the profile
- Match the specified post length
- Use the hook style and CTA patterns described
- Make it ready to copy-paste to LinkedIn
- Do NOT add labels like "Variation 1" or "Post:" or any meta-text

Generate the complete post now:`;

    const result = await agent.generate(prompt);
    const content = result.text.trim();
    
    posts.push({
      personaId: persona.id,
      personaName: persona.name,
      content,
    });
  }

  return posts;
}
