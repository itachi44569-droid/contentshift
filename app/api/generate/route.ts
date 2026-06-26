import OpenAI from 'openai';
import { NextRequest } from 'next/server';

// This route calls a live API and must never be statically evaluated at build.
export const dynamic = 'force-dynamic';

// OpenRouter is OpenAI-compatible — point the SDK at its base URL.
// Free model by default; override with OPENROUTER_MODEL without a code change.
const MODEL = process.env.OPENROUTER_MODEL || 'meta-llama/llama-3.3-70b-instruct:free';

// Fallback chain: if the primary free model is rate-limited (429), OpenRouter
// automatically tries the next available one. Override with OPENROUTER_MODELS.
const FALLBACK_MODELS = (process.env.OPENROUTER_MODELS
  ? process.env.OPENROUTER_MODELS.split(',').map(s => s.trim()).filter(Boolean)
  : [
      MODEL,
      'deepseek/deepseek-chat-v3-0324:free',
      'google/gemini-2.0-flash-exp:free',
      'qwen/qwen-2.5-72b-instruct:free',
      'mistralai/mistral-small-3.2-24b-instruct:free',
      'meta-llama/llama-3.1-70b-instruct:free',
    ]);

const PLATFORM_GUIDES: Record<string, string> = {
  instagram:
    'INSTAGRAM: 100-150 word caption, strong hook first line, 3-5 emojis placed naturally, end with question or CTA, then 6-8 hashtags on new lines.',
  tiktok:
    'TIKTOK: Video hook script for first 3 seconds only, 50-70 words. Must stop the scroll. Open with "POV:", "Wait—", a shocking stat, or a bold claim. High energy, punchy.',
  twitter:
    'TWITTER: Thread of 5-7 tweets, each numbered (1/, 2/, etc). Each tweet strictly under 280 characters. First tweet = irresistible hook. Last tweet = CTA. Separate tweets with "---".',
  linkedin:
    'LINKEDIN: 150-200 words. Punchy first line — no "excited to share." Share a specific insight. End with a thought-provoking question. No hashtags.',
  email:
    'EMAIL: Start with "Subject: " then a compelling subject line. New line. Then 120-150 word email opener that hooks and creates curiosity. Personal and conversational.',
};

export async function POST(req: NextRequest) {
  if (!process.env.OPENROUTER_API_KEY) {
    return Response.json({ error: 'API key not configured' }, { status: 500 });
  }

  const client = new OpenAI({
    apiKey: process.env.OPENROUTER_API_KEY,
    baseURL: 'https://openrouter.ai/api/v1',
    defaultHeaders: {
      'HTTP-Referer': 'https://contentshift-cyan.vercel.app',
      'X-Title': 'ContentShift',
    },
  });

  let body: {
    content: string;
    contentType: string;
    tone?: string;
    audience?: string;
    brandVoice?: string;
    platforms?: string[];
  };

  try {
    body = await req.json();
  } catch {
    return Response.json({ error: 'Invalid request body' }, { status: 400 });
  }

  const { content, contentType, tone, audience, brandVoice, platforms } = body;

  if (!content || content.trim().length < 10) {
    return Response.json({ error: 'Please enter at least 10 characters.' }, { status: 400 });
  }

  // Cap input length server-side to bound token usage / cost (client limit is bypassable).
  const MAX_INPUT_CHARS = 24_000;
  const safeContent = content.trim().slice(0, MAX_INPUT_CHARS);

  // Whitelist tone so it can't be used for prompt injection of arbitrary instructions.
  const ALLOWED_TONES = new Set(['casual', 'professional', 'funny', 'bold']);
  const safeTone = tone && ALLOWED_TONES.has(tone.toLowerCase()) ? tone : undefined;

  const enabledPlatforms = (platforms && platforms.length > 0)
    ? platforms.filter(p => PLATFORM_GUIDES[p])
    : Object.keys(PLATFORM_GUIDES);

  if (enabledPlatforms.length === 0) {
    return Response.json({ error: 'Select at least one platform.' }, { status: 400 });
  }

  const toneInstr = safeTone ? `\n\nWrite everything in a ${safeTone.toLowerCase()} tone.` : '';
  const audienceInstr = audience ? `\nTarget audience: ${audience.slice(0, 300)}.` : '';
  const brandVoiceInstr = brandVoice
    ? `\n\nBrand voice — match this writing style exactly:\n"""\n${brandVoice.slice(0, 4000)}\n"""`
    : '';

  const platformInstr = enabledPlatforms.map(p => PLATFORM_GUIDES[p]).join('\n\n');
  const safeContentType = (contentType || 'content').slice(0, 60);

  const markerExample = enabledPlatforms
    .map(p => `[PLATFORM:${p}]\ncontent here\n[/PLATFORM]`)
    .join('\n');

  const prompt = `You are ContentShift, an expert content repurposing AI.${toneInstr}${audienceInstr}${brandVoiceInstr}

Transform this ${safeContentType}:
${safeContent}

Generate content for these platforms: ${enabledPlatforms.join(', ')}.

Use EXACTLY these markers with no other text outside them:

${markerExample}

Platform guidelines:
${platformInstr}

IMPORTANT: Only output platform sections using the exact marker format shown. No intro text, no explanations.`;

  try {
    // `models` is an OpenRouter extension (auto-fallback) not in the OpenAI types.
    const params = {
      model: FALLBACK_MODELS[0],
      models: FALLBACK_MODELS,
      max_tokens: 2500,
      stream: true,
      messages: [{ role: 'user', content: prompt }],
    };
    const stream = (await client.chat.completions.create(params as never)) as unknown as AsyncIterable<{
      choices?: Array<{ delta?: { content?: string } }>;
    }>;

    const readable = new ReadableStream({
      async start(controller) {
        const encoder = new TextEncoder();
        try {
          for await (const chunk of stream) {
            const text = chunk.choices?.[0]?.delta?.content;
            if (text) controller.enqueue(encoder.encode(text));
          }
        } catch (err) {
          controller.error(err);
        } finally {
          controller.close();
        }
      },
    });

    return new Response(readable, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-cache',
        'X-Accel-Buffering': 'no',
      },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unknown error';
    console.error('Stream error:', msg);
    return Response.json({ error: 'Generation failed. Please try again.' }, { status: 500 });
  }
}
