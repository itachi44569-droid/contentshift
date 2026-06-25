import { NextRequest } from 'next/server';

const YOUTUBE_PATTERN = /(?:youtube\.com\/watch\?v=|youtu\.be\/)([A-Za-z0-9_-]{11})/;

export async function POST(req: NextRequest) {
  let url: string;
  try {
    ({ url } = await req.json());
  } catch {
    return Response.json({ error: 'Invalid request' }, { status: 400 });
  }

  if (!url || !url.startsWith('http')) {
    return Response.json({ error: 'Please enter a valid URL starting with http' }, { status: 400 });
  }

  // YouTube: can't scrape video content — return helpful message
  if (YOUTUBE_PATTERN.test(url)) {
    return Response.json({
      error: "YouTube videos can't be scraped automatically. Open the video, click ••• → Show transcript, copy it, then paste it in the Paste tab.",
    }, { status: 422 });
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);

    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; ContentShift/1.0; +https://contentshift-cyan.vercel.app)',
        'Accept': 'text/html,application/xhtml+xml,text/plain',
      },
    });
    clearTimeout(timeout);

    if (!res.ok) {
      return Response.json({ error: `Could not fetch URL (${res.status})` }, { status: 400 });
    }

    const html = await res.text();

    // Strip scripts, styles, and tags
    const text = html
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
      .replace(/<!--[\s\S]*?-->/g, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/\s{3,}/g, '\n\n')
      .trim()
      .slice(0, 6000);

    if (text.length < 50) {
      return Response.json({ error: 'Could not extract readable content from this URL.' }, { status: 422 });
    }

    return Response.json({ text });
  } catch (err) {
    const msg = err instanceof Error ? err.message : '';
    if (msg.includes('abort')) {
      return Response.json({ error: 'Request timed out. The URL may be slow or blocked.' }, { status: 408 });
    }
    return Response.json({ error: 'Failed to fetch URL. Make sure it is publicly accessible.' }, { status: 400 });
  }
}
