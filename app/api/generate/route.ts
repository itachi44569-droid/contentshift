import Anthropic from '@anthropic-ai/sdk';
import { NextRequest } from 'next/server';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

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
  if (!process.env.ANTHROPIC_API_KEY) {
    return Response.json({ error: 'API key not configured' }, { status: 500 });
  }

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

  const toneInstr = safeTone ? `\n\nWrite everything in a ${safeTone.toLowerCase()} tone.` : '';
  const audienceInstr = audience ? `\nTarget audience: ${audience.slice(0, 300)}.` : '';
  const brandVoiceInstr = brandVoice
    ? `\n\nBrand voice — match this writing style exactly:\n"""\n${brandVoice.slice(0, 4000)}\n"""`
    : '';

  const platformInstr = enabledPlatforms.map(p => PLATFORM_GUIDES[p]).join('\n\n');
  const safeContentType = (contentType || 'content').slice(0, 60);

  const prompt = `You are ContentShift, an expert content repurposing AI.${toneInstr}${audienceInstr}${brandVoiceInstr}

Transform this ${safeContentType}:
${safeContent}

Generate content for these platforms: ${enabledPlatforms.join(', ')}.

Use EXACTLY these markers with no other text outside them:

[PLATFORM:instagram]
content here
[/PLATFORM]
[PLATFORM:tiktok]
content here
[/PLATFORM]

Platform guidelines:
${platformInstr}

IMPORTANT: Only output platform sections using the exact marker format shown. No intro text, no explanations.`;

  try {
    const stream = client.messages.stream({
      model: 'claude-sonnet-4-6',
      max_tokens: 2500,
      messages: [{ role: 'user', content: prompt }],
    });

    const readable = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of stream) {
            if (
              chunk.type === 'content_block_delta' &&
              chunk.delta.type === 'text_delta'
            ) {
              controller.enqueue(new TextEncoder().encode(chunk.delta.text));
            }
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
