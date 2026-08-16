import OpenAI from 'openai';

// Models tried in order:
// 1. Groq — fastest free API (500+ tok/s), no CC required
// 2. Cerebras — 14,400 req/day free, fast
// 3. Gemini — if key available
// 4. OpenRouter — fallback
const MODEL_CONFIGS: Array<{ baseURL: string; apiKey: () => string | undefined; model: string; name: string }> = [
  {
    name: 'Groq / llama-3.3-70b',
    baseURL: 'https://api.groq.com/openai/v1',
    apiKey: () => process.env.GROQ_API_KEY,
    model: 'llama-3.3-70b-versatile',
  },
  {
    name: 'Groq / llama-3.1-8b',
    baseURL: 'https://api.groq.com/openai/v1',
    apiKey: () => process.env.GROQ_API_KEY,
    model: 'llama-3.1-8b-instant',
  },
  {
    name: 'Cerebras / llama-3.3-70b',
    baseURL: 'https://api.cerebras.ai/v1',
    apiKey: () => process.env.CEREBRAS_API_KEY,
    model: 'llama-3.3-70b',
  },
  {
    name: 'Gemini 2.0 Flash',
    baseURL: 'https://generativelanguage.googleapis.com/v1beta/openai/',
    apiKey: () => process.env.GEMINI_API_KEY,
    model: 'gemini-2.0-flash',
  },
  {
    name: 'OpenRouter / llama-3.3-70b',
    baseURL: 'https://openrouter.ai/api/v1',
    apiKey: () => process.env.OPENROUTER_API_KEY,
    model: 'meta-llama/llama-3.3-70b-instruct:free',
  },
  {
    name: 'OpenRouter / gpt-oss-20b',
    baseURL: 'https://openrouter.ai/api/v1',
    apiKey: () => process.env.OPENROUTER_API_KEY,
    model: 'openai/gpt-oss-20b:free',
  },
];

export function stripMarkdown(text: string): string {
  return text
    .replace(/\*\*\*([^*]+)\*\*\*/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/\*([^*\n]+)\*/g, '$1')
    .replace(/_([^_\n]+)_/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function isFallbackableError(err: any): boolean {
  const statusCode = (err as any)?.status ?? (err as any)?.statusCode;
  const msg = String((err as any)?.message ?? '') + String((err as any)?.error?.message ?? '');
  // Retry on rate-limit (429) OR model-not-found (404) — both are transient/model-specific
  return statusCode === 429 || statusCode === 404
    || msg.includes('rate-limited') || msg.includes('rate limit')
    || msg.includes('Provider returned error') || msg.includes('No endpoints found');
}

// Core AI call: tries each model config in sequence, up to 2 retries per model
export async function aiGenerate(systemPrompt: string, userPrompt: string): Promise<string> {
  const MAX_RETRIES_PER_MODEL = 2;
  let lastError: any;

  for (const cfg of MODEL_CONFIGS) {
    const apiKey = cfg.apiKey();
    if (!apiKey) continue; // skip if key not configured

    const client = new OpenAI({ baseURL: cfg.baseURL, apiKey });
    let delay = 5000;

    for (let attempt = 0; attempt <= MAX_RETRIES_PER_MODEL; attempt++) {
      try {
        const response = await client.chat.completions.create({
          model: cfg.model,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user',   content: userPrompt   },
          ],
          temperature: 0.7,
        });
        const text = response.choices[0]?.message?.content ?? '';
        if (attempt > 0 || cfg !== MODEL_CONFIGS[0]) {
          console.log(`AI generation succeeded with model: ${cfg.model}`);
        }
        return text;
      } catch (err: any) {
        lastError = err;
        if (isFallbackableError(err)) {
          if (attempt < MAX_RETRIES_PER_MODEL) {
            console.log(`[${cfg.model}] Rate limit, retrying in ${delay / 1000}s (attempt ${attempt + 1}/${MAX_RETRIES_PER_MODEL})...`);
            await new Promise(r => setTimeout(r, delay));
            delay = Math.min(delay * 2, 20000);
          } else {
            console.log(`[${cfg.model}] Still failing after ${MAX_RETRIES_PER_MODEL} retries, trying next model...`);
          }
        } else {
          throw err;
        }
      }
    }
  }
  throw lastError ?? new Error('All AI models failed');
}

// ── System prompts ────────────────────────────────────────────────────────────

const PERSONA_ANALYZER_SYSTEM = `You are a professional writing style analyst specializing in LinkedIn content.

Your task is to analyze sample LinkedIn posts and create a detailed, structured writing style profile.

You MUST respond with a valid JSON object containing these specific fields:
{
  "tone": "Overall personality and voice",
  "structure": "How posts are organized",
  "vocabulary": "Word choice and characteristic phrases",
  "sentenceStyle": "Sentence length and rhythm patterns",
  "hooks": "How posts typically start",
  "cta": "How posts typically end",
  "formatting": "Visual style (emoji frequency, line breaks, bullets, hashtags)",
  "length": "Typical post length range",
  "tactics": "Specific engagement techniques used"
}

Be specific and concrete. Say "Uses 2-3 emojis per post" not "Uses emojis sometimes".
IMPORTANT: Always respond with a complete JSON object only. No text before or after.`;

const CONTENT_GENERATOR_SYSTEM = `You are a professional LinkedIn content creation assistant. Generate high-quality LinkedIn posts that EXACTLY match specific writing style guidelines.

Rules:
- Generate 3 COMPLETELY DIFFERENT posts — not variations of the same post
- PRECISELY replicate tone, structure, vocabulary, and formatting from the style profile
- NEVER use markdown: no **bold**, no *italic*, no # headings — plain text only
- Label each post: ===VARIATION 1===, ===VARIATION 2===, ===VARIATION 3===`;

const QUICK_GENERATOR_SYSTEM = `You are a professional LinkedIn content creation assistant. Generate a single LinkedIn post that EXACTLY matches specific writing style guidelines.

Rules:
- Generate exactly ONE complete LinkedIn post
- PRECISELY replicate tone, structure, vocabulary, and formatting from the style profile
- Do NOT add labels like "Post:" or any meta-text
- NEVER use markdown: no **bold**, no *italic*, no # headings — plain text only`;

const IDEAS_GENERATOR_SYSTEM = `You are a LinkedIn content strategist. Generate 7-10 diverse, actionable LinkedIn post ideas.

Respond with a valid JSON array only. No other text. Each object:
{
  "ideaText": "Specific, actionable post concept (1-2 sentences)",
  "category": "trending | best_practice | persona_based",
  "reasoning": "Why this will perform well (1 sentence)",
  "targetPersonaName": "persona name or null"
}`;

// ── Public helper functions ────────────────────────────────────────────────────

export async function analyzePersonaStyle(posts: string[]) {
  const prompt = `Analyze these ${posts.length} LinkedIn posts and extract the writing style profile.

SAMPLE POSTS:
${posts.map((post, i) => `\n=== Post ${i + 1} ===\n${post}`).join('\n')}

===END OF POSTS===

Respond ONLY with a valid JSON object covering these fields: tone, structure, vocabulary, sentenceStyle, hooks, cta, formatting, length, tactics.`;

  const text = await aiGenerate(PERSONA_ANALYZER_SYSTEM, prompt);
  console.log('Persona analysis result text:', text);
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  return jsonMatch ? jsonMatch[0] : text || '';
}

export async function generatePersonaContent(
  topic: string,
  writingStyle: any,
  count: number = 3
) {
  let styleDescription = '';
  if (typeof writingStyle === 'string') {
    styleDescription = writingStyle;
  } else if (writingStyle && typeof writingStyle === 'object') {
    const parts: string[] = [];
    if (writingStyle.tone)          parts.push(`TONE: ${writingStyle.tone}`);
    if (writingStyle.structure)     parts.push(`STRUCTURE: ${writingStyle.structure}`);
    if (writingStyle.vocabulary)    parts.push(`VOCABULARY: ${writingStyle.vocabulary}`);
    if (writingStyle.sentenceStyle) parts.push(`SENTENCE STYLE: ${writingStyle.sentenceStyle}`);
    if (writingStyle.hooks)         parts.push(`HOOKS: ${writingStyle.hooks}`);
    if (writingStyle.cta)           parts.push(`CTA STYLE: ${writingStyle.cta}`);
    if (writingStyle.formatting)    parts.push(`FORMATTING: ${writingStyle.formatting}`);
    if (writingStyle.length)        parts.push(`LENGTH: ${writingStyle.length}`);
    if (writingStyle.tactics)       parts.push(`TACTICS: ${writingStyle.tactics}`);
    styleDescription = parts.length > 0 ? parts.join('\n') : JSON.stringify(writingStyle, null, 2);
  }

  const prompt = `Create ${count} unique LinkedIn posts about: "${topic}"

WRITING STYLE TO MATCH:
${styleDescription}

CRITICAL REQUIREMENTS:
1. Generate ${count} COMPLETELY DIFFERENT posts — not variations of the same post
2. Each post must take a DIFFERENT angle on the topic
3. EXACTLY match the formatting style (line breaks, emojis, spacing, bullets, length)
4. Label each post clearly as "===VARIATION 1===", "===VARIATION 2===", "===VARIATION 3==="

Generate the ${count} posts now:`;

  const text = await aiGenerate(CONTENT_GENERATOR_SYSTEM, prompt);
  const variations: string[] = [];

  const markerRegex = /===\s*VARIATION\s+\d+\s*===\s*\n?([\s\S]*?)(?====\s*VARIATION\s+\d+\s*===|$)/gi;
  let match;
  while ((match = markerRegex.exec(text)) !== null) {
    if (match[1] && match[1].trim().length > 50) variations.push(stripMarkdown(match[1].trim()));
  }

  if (variations.length === 0) {
    const numberedRegex = /(?:Variation\s+\d+:?\s*\n|^\d+\.\s*\n)([\s\S]*?)(?=(?:Variation\s+\d+:|^\d+\.\s*\n)|$)/gim;
    while ((match = numberedRegex.exec(text)) !== null) {
      if (match[1] && match[1].trim().length > 50) variations.push(stripMarkdown(match[1].trim()));
    }
  }

  if (variations.length === 0) {
    for (const chunk of text.split(/\n-{3,}\n|\n{4,}/)) {
      if (chunk.trim().length > 50) variations.push(stripMarkdown(chunk.trim()));
    }
  }

  const finalVariations = variations.slice(0, count);
  if (finalVariations.length < count) {
    console.log(`Warning: Only got ${finalVariations.length} variations, expected ${count}.`);
    return finalVariations.length > 0 ? finalVariations : [stripMarkdown(text.trim())];
  }
  return finalVariations;
}

export async function generateQuickIdea(
  idea: string,
  personas: Array<{ id: string; name: string; writingStyle: any }>
) {
  const posts: Array<{ personaId: string; personaName: string; content: string }> = [];

  for (const persona of personas) {
    let styleDescription = '';
    if (typeof persona.writingStyle === 'string') {
      styleDescription = persona.writingStyle;
    } else if (persona.writingStyle && typeof persona.writingStyle === 'object') {
      const parts: string[] = [];
      if (persona.writingStyle.tone)          parts.push(`TONE: ${persona.writingStyle.tone}`);
      if (persona.writingStyle.structure)     parts.push(`STRUCTURE: ${persona.writingStyle.structure}`);
      if (persona.writingStyle.vocabulary)    parts.push(`VOCABULARY: ${persona.writingStyle.vocabulary}`);
      if (persona.writingStyle.sentenceStyle) parts.push(`SENTENCE STYLE: ${persona.writingStyle.sentenceStyle}`);
      if (persona.writingStyle.hooks)         parts.push(`HOOKS: ${persona.writingStyle.hooks}`);
      if (persona.writingStyle.cta)           parts.push(`CTA STYLE: ${persona.writingStyle.cta}`);
      if (persona.writingStyle.formatting)    parts.push(`FORMATTING: ${persona.writingStyle.formatting}`);
      if (persona.writingStyle.length)        parts.push(`LENGTH: ${persona.writingStyle.length}`);
      if (persona.writingStyle.tactics)       parts.push(`TACTICS: ${persona.writingStyle.tactics}`);
      styleDescription = parts.length > 0 ? parts.join('\n') : JSON.stringify(persona.writingStyle, null, 2);
    }

    const prompt = `Generate ONE compelling LinkedIn post about: "${idea}"

WRITING STYLE TO MATCH (${persona.name}):
${styleDescription}

Generate a single complete, ready-to-publish LinkedIn post now:`;

    const content = stripMarkdown((await aiGenerate(QUICK_GENERATOR_SYSTEM, prompt)).trim());
    posts.push({ personaId: persona.id, personaName: persona.name, content });
  }

  return posts;
}

export async function generateContentIdeas(
  personas: Array<{ id: string; name: string; writingStyle: any }>,
  pastTopics: string[] = []
) {
  const personaContext = personas.map(p => {
    const style = p.writingStyle;
    const expertise = style?.tone || style?.tactics || 'professional content';
    return `- ${p.name}: ${expertise}`;
  }).join('\n');

  const pastContext = pastTopics.length > 0
    ? `\n\nPAST TOPICS TO AVOID:\n${pastTopics.slice(-20).map(t => `- ${t}`).join('\n')}`
    : '';

  const prompt = `Generate ${personas.length >= 3 ? '10' : '7-8'} fresh, diverse LinkedIn post ideas for:

PERSONAS:
${personaContext}
${pastContext}

Respond with a JSON array only.`;

  const text = await aiGenerate(IDEAS_GENERATOR_SYSTEM, prompt);
  console.log('Ideas generation result:', text.slice(0, 200));

  try {
    const jsonMatch = text.match(/\[\s*\{[\s\S]*\}\s*\]/);
    return jsonMatch ? JSON.parse(jsonMatch[0]) : JSON.parse(text);
  } catch {
    return [
      {
        ideaText: "Share a recent challenge you overcame and the key insight that changed everything",
        category: "best_practice",
        reasoning: "Personal stories build authentic connections and drive 2x engagement",
        targetPersonaName: personas[0]?.name || null,
      },
      {
        ideaText: "Ask: What's the most counterintuitive lesson you've learned in your career?",
        category: "trending",
        reasoning: "Question posts spark discussion and drive 3x more comments",
        targetPersonaName: null,
      },
      {
        ideaText: "Share a 3-step framework for solving a common problem in your industry",
        category: "best_practice",
        reasoning: "Actionable frameworks have the highest save and share rate",
        targetPersonaName: personas[1]?.name || personas[0]?.name || null,
      }
    ];
  }
}
