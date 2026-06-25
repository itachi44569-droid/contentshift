import Anthropic from '@anthropic-ai/sdk';
import { NextRequest } from 'next/server';

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function POST(req: NextRequest) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return Response.json({ error: 'API key not configured' }, { status: 500 });
  }

  try {
    const body = await req.json();
    const { content, contentType } = body as { content: string; contentType: string };

    if (!content || content.trim().length < 10) {
      return Response.json({ error: 'Please paste at least 10 characters of content.' }, { status: 400 });
    }

    const message = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 2048,
      messages: [
        {
          role: 'user',
          content: `You are ContentShift, a world-class content repurposing expert. Transform the following ${contentType} into highly engaging, platform-native content for each social platform.

ORIGINAL CONTENT:
${content}

Generate platform-optimized content following these exact guidelines:

INSTAGRAM: Conversational caption, 100-150 words, strong hook in first line, 3-5 emojis placed naturally within text, end with a question or CTA, then 6-8 relevant hashtags on new lines.

TIKTOK: Video hook script for first 3 seconds only (50-70 words). Must STOP the scroll instantly. Open with one of: "POV:", "Wait—", a shocking stat, or a bold polarizing claim. High energy, punchy sentences.

TWITTER: A thread of 5 tweets. Number each (1/5, 2/5, etc.). Each tweet strictly under 280 characters. First tweet = irresistible hook. Build tension across tweets. Last tweet = powerful CTA or insight. Separate tweets with the literal text "---".

LINKEDIN: Professional but human post, 150-200 words. First line must be punchy and standalone (it's the preview). NO "I'm excited to share" or "Thrilled to announce." Share one specific insight or lesson. End with a thought-provoking question. No hashtags.

EMAIL: Start with "Subject: " then a compelling subject line. New line. Then write a 120-150 word email opener that hooks the reader, creates curiosity, and makes them want to keep reading. Personal, conversational, feels like it's from a human.

Return ONLY a valid JSON object with exactly these keys: "instagram", "tiktok", "twitter", "linkedin", "email". No markdown, no code fences, no extra text — pure JSON only.`,
        },
      ],
    });

    const raw = message.content[0].type === 'text' ? message.content[0].text : '';

    const match = raw.match(/\{[\s\S]*\}/);
    if (!match) {
      return Response.json({ error: 'Failed to parse AI response. Please try again.' }, { status: 500 });
    }

    const result = JSON.parse(match[0]);
    return Response.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('Generate error:', message);
    return Response.json({ error: 'Generation failed. Please try again.' }, { status: 500 });
  }
}
