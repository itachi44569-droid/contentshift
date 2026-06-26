import { NextRequest } from 'next/server';

const YOUTUBE_PATTERN = /(?:youtube\.com\/watch\?v=|youtu\.be\/)([A-Za-z0-9_-]{11})/;

// ─── SSRF protection ────────────────────────────────────────────────────────
// Block requests to private / internal / cloud-metadata hosts.
const BLOCKED_HOSTNAMES = new Set([
  'localhost',
  '127.0.0.1',
  '0.0.0.0',
  '::1',
  'metadata.google.internal',
]);

function isBlockedHost(hostname: string): boolean {
  const h = hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (BLOCKED_HOSTNAMES.has(h)) return true;

  // IPv4 private / loopback / link-local (incl. 169.254.169.254 metadata) ranges
  const m = h.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (m) {
    const [a, b] = [parseInt(m[1]), parseInt(m[2])];
    if (a === 10) return true;
    if (a === 127) return true;
    if (a === 0) return true;
    if (a === 169 && b === 254) return true;          // link-local + metadata
    if (a === 172 && b >= 16 && b <= 31) return true; // 172.16/12
    if (a === 192 && b === 168) return true;          // 192.168/16
  }

  // IPv6 loopback / unique-local / link-local
  if (h === '::1' || h.startsWith('fc') || h.startsWith('fd') || h.startsWith('fe80')) return true;

  // Bare hostnames with no dot (internal services) — require a public TLD
  if (!h.includes('.') && !h.includes(':')) return true;

  return false;
}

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

  // Validate + SSRF-guard the host before making any request.
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return Response.json({ error: 'Please enter a valid URL.' }, { status: 400 });
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return Response.json({ error: 'Only http and https URLs are supported.' }, { status: 400 });
  }
  if (isBlockedHost(parsed.hostname)) {
    return Response.json({ error: 'That host is not allowed.' }, { status: 400 });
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

    // Follow redirects manually so we can re-validate each hop against SSRF.
    let current = parsed.toString();
    let res: Response | null = null;
    for (let hop = 0; hop < 4; hop++) {
      const r = await fetch(current, {
        signal: controller.signal,
        redirect: 'manual',
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; ContentShift/1.0; +https://contentshift-cyan.vercel.app)',
          'Accept': 'text/html,application/xhtml+xml,text/plain',
        },
      });
      if (r.status >= 300 && r.status < 400 && r.headers.get('location')) {
        const next = new URL(r.headers.get('location')!, current);
        if ((next.protocol !== 'http:' && next.protocol !== 'https:') || isBlockedHost(next.hostname)) {
          clearTimeout(timeout);
          return Response.json({ error: 'That host is not allowed.' }, { status: 400 });
        }
        current = next.toString();
        continue;
      }
      res = r;
      break;
    }
    clearTimeout(timeout);

    if (!res) {
      return Response.json({ error: 'Too many redirects.' }, { status: 400 });
    }
    if (!res.ok) {
      return Response.json({ error: `Could not fetch URL (${res.status})` }, { status: 400 });
    }

    // Only parse HTML/text — avoid pulling large binaries.
    const ctype = res.headers.get('content-type') || '';
    if (ctype && !/text\/html|text\/plain|application\/xhtml/i.test(ctype)) {
      return Response.json({ error: 'That URL did not return readable text content.' }, { status: 422 });
    }

    const html = (await res.text()).slice(0, 500_000);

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
