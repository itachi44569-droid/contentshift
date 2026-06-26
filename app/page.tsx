'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// ─── Types ────────────────────────────────────────────────────────────────────

interface HistoryItem {
  id: string;
  date: string;
  preview: string;
  contentType: string;
  results: Record<string, string>;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const FREE_DAILY_LIMIT = 3;

// Your Gumroad product page. Override with NEXT_PUBLIC_GUMROAD_URL at deploy time.
const GUMROAD_URL = process.env.NEXT_PUBLIC_GUMROAD_URL || 'https://gumroad.com';

const CONTENT_TYPES = ['YouTube Script', 'Blog Post', 'Podcast Transcript', 'Article', 'Newsletter', 'Essay'];

const TONES = ['Casual', 'Professional', 'Funny', 'Bold'];

const CHAR_LIMITS: Record<string, number> = {
  instagram: 2200,
  tiktok: 150,
  twitter: 1400,
  linkedin: 3000,
  email: 0,
};

const PLATFORMS = [
  {
    id: 'instagram',
    label: 'Instagram',
    short: 'IG',
    colSpan: false,
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-4 h-4">
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" />
      </svg>
    ),
    gradient: 'from-pink-500 via-purple-500 to-orange-400',
    cardBg: 'bg-gradient-to-br from-pink-500/[0.07] to-purple-600/[0.07]',
    border: 'border-pink-500/20 hover:border-pink-500/35',
    badge: 'bg-pink-500/10 text-pink-400 border-pink-500/20',
  },
  {
    id: 'tiktok',
    label: 'TikTok Hook',
    short: 'TT',
    colSpan: false,
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
        <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V8.69a8.18 8.18 0 004.78 1.52V6.74a4.85 4.85 0 01-1.01-.05z" />
      </svg>
    ),
    gradient: 'from-red-400 to-pink-500',
    cardBg: 'bg-gradient-to-br from-red-500/[0.07] to-pink-500/[0.07]',
    border: 'border-red-500/20 hover:border-red-400/35',
    badge: 'bg-red-500/10 text-red-400 border-red-500/20',
  },
  {
    id: 'twitter',
    label: 'Twitter / X',
    short: 'X',
    colSpan: false,
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
    gradient: 'from-sky-400 to-blue-500',
    cardBg: 'bg-gradient-to-br from-sky-400/[0.07] to-blue-500/[0.07]',
    border: 'border-sky-500/20 hover:border-sky-400/35',
    badge: 'bg-sky-500/10 text-sky-400 border-sky-500/20',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    short: 'LI',
    colSpan: false,
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
        <path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6zM2 9h4v12H2z" />
        <circle cx="4" cy="4" r="2" />
      </svg>
    ),
    gradient: 'from-blue-500 to-blue-600',
    cardBg: 'bg-gradient-to-br from-blue-600/[0.07] to-blue-700/[0.07]',
    border: 'border-blue-500/20 hover:border-blue-400/35',
    badge: 'bg-blue-600/10 text-blue-400 border-blue-500/20',
  },
  {
    id: 'email',
    label: 'Email Newsletter',
    short: 'Email',
    colSpan: true,
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-4 h-4">
        <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
      </svg>
    ),
    gradient: 'from-emerald-400 to-teal-500',
    cardBg: 'bg-gradient-to-br from-emerald-500/[0.07] to-teal-600/[0.07]',
    border: 'border-emerald-500/20 hover:border-emerald-400/35',
    badge: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getGenerationsToday(): number {
  if (typeof window === 'undefined') return 0;
  const today = new Date().toDateString();
  if (localStorage.getItem('cs_gen_date') !== today) return 0;
  return parseInt(localStorage.getItem('cs_gen_count') || '0');
}

function incrementGenerations() {
  const today = new Date().toDateString();
  const cur = getGenerationsToday();
  localStorage.setItem('cs_gen_date', today);
  localStorage.setItem('cs_gen_count', String(cur + 1));
}

function loadHistory(): HistoryItem[] {
  if (typeof window === 'undefined') return [];
  try { return JSON.parse(localStorage.getItem('cs_history') || '[]'); }
  catch { return []; }
}

function pushHistory(preview: string, contentType: string, results: Record<string, string>) {
  const items = loadHistory();
  items.unshift({ id: Date.now().toString(), date: new Date().toLocaleDateString(), preview: preview.slice(0, 80) + (preview.length > 80 ? '…' : ''), contentType, results });
  localStorage.setItem('cs_history', JSON.stringify(items.slice(0, 10)));
}

function exportAll(results: Record<string, string>) {
  const text = PLATFORMS.filter(p => results[p.id]).map(p => `=== ${p.label.toUpperCase()} ===\n${results[p.id]}`).join('\n\n');
  const blob = new Blob([text], { type: 'text/plain' });
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: 'contentshift-export.txt' });
  a.click();
  URL.revokeObjectURL(a.href);
}

function limitBarColor(count: number, limit: number): string {
  if (!limit) return 'bg-emerald-500/40';
  const r = count / limit;
  if (r > 1) return 'bg-red-500';
  if (r > 0.85) return 'bg-yellow-400';
  return 'bg-emerald-500';
}

const LICENSE_STORE = 'cs_license';

function loadLicense(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(LICENSE_STORE);
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function Home() {
  // ── Input
  const [inputMode, setInputMode] = useState<'paste' | 'url' | 'bulk'>('paste');
  const [content, setContent] = useState('');
  const [urlInput, setUrlInput] = useState('');
  const [scrapedContent, setScrapedContent] = useState('');
  const [bulkContent, setBulkContent] = useState('');
  const [contentType, setContentType] = useState('YouTube Script');
  const [tone, setTone] = useState('Casual');
  const [audience, setAudience] = useState('');
  const [brandVoice, setBrandVoice] = useState('');
  const [showBrandVoice, setShowBrandVoice] = useState(false);
  const [enabled, setEnabled] = useState<Set<string>>(new Set(PLATFORMS.map(p => p.id)));

  // ── Generation
  const [isGenerating, setIsGenerating] = useState(false);
  const [streamingPlatform, setStreamingPlatform] = useState<string | null>(null);
  const [streamingText, setStreamingText] = useState('');
  const [completedResults, setCompletedResults] = useState<Record<string, string>>({});
  const [results, setResults] = useState<Record<string, string> | null>(null);

  // ── Edit
  const [editingPlatform, setEditingPlatform] = useState<string | null>(null);
  const [edits, setEdits] = useState<Record<string, string>>({});

  // ── URL scraping
  const [isScrapingUrl, setIsScrapingUrl] = useState(false);

  // ── Bulk
  const [bulkProgress, setBulkProgress] = useState<{ n: number; total: number } | null>(null);
  const [bulkResults, setBulkResults] = useState<Array<{ preview: string; results: Record<string, string> }>>([]);

  // ── UI
  const [copied, setCopied] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [showUpgrade, setShowUpgrade] = useState(false);
  const [gensToday, setGensToday] = useState(0);

  // ── License / Pro
  const [isPro, setIsPro] = useState(false);
  const [licenseInput, setLicenseInput] = useState('');
  const [licenseChecking, setLicenseChecking] = useState(false);
  const [licenseError, setLicenseError] = useState<string | null>(null);

  const resultsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setGensToday(getGenerationsToday());
    setHistory(loadHistory());

    // Restore Pro from a stored license, then re-validate in the background.
    const stored = loadLicense();
    if (stored) {
      setIsPro(true);
      fetch('/api/verify-license', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ licenseKey: stored }),
      })
        .then(r => r.json())
        .then(d => {
          if (!d.valid) { localStorage.removeItem(LICENSE_STORE); setIsPro(false); }
        })
        .catch(() => { /* offline — keep optimistic Pro */ });
    }
  }, []);

  const verifyLicense = async () => {
    const key = licenseInput.trim();
    if (!key || licenseChecking) return;
    setLicenseChecking(true);
    setLicenseError(null);
    try {
      const res = await fetch('/api/verify-license', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ licenseKey: key }),
      });
      const d = await res.json();
      if (d.valid) {
        localStorage.setItem(LICENSE_STORE, key);
        setIsPro(true);
        setShowUpgrade(false);
        setLicenseInput('');
        setError(null);
      } else {
        setLicenseError(d.error || 'License key not found.');
      }
    } catch {
      setLicenseError('Could not verify right now. Try again.');
    } finally {
      setLicenseChecking(false);
    }
  };

  const deactivateLicense = () => {
    localStorage.removeItem(LICENSE_STORE);
    setIsPro(false);
  };

  const gensLeft = Math.max(0, FREE_DAILY_LIMIT - gensToday);
  const limitHit = !isPro && gensLeft === 0;

  const activeContent =
    inputMode === 'url' ? scrapedContent :
    inputMode === 'bulk' ? bulkContent :
    content;

  function displayFor(id: string): string {
    if (edits[id] !== undefined) return edits[id];
    if (completedResults[id]) return completedResults[id];
    if (streamingPlatform === id) return streamingText;
    return '';
  }

  // ── Parse streaming buffer
  async function runStream(textContent: string): Promise<Record<string, string>> {
    const res = await fetch('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        content: textContent, contentType, tone,
        audience: audience.trim() || undefined,
        brandVoice: showBrandVoice && brandVoice.trim() ? brandVoice : undefined,
        platforms: Array.from(enabled),
      }),
    });

    if (!res.ok) {
      const d = await res.json().catch(() => ({}));
      throw new Error((d as { error?: string }).error || 'Generation failed');
    }

    const reader = res.body!.getReader();
    const dec = new TextDecoder();
    let buf = '';
    const done: Record<string, string> = {};

    while (true) {
      const { done: eof, value } = await reader.read();
      if (eof) break;
      buf += dec.decode(value, { stream: true });

      // Completed sections
      const closed = /\[PLATFORM:(\w+)\]([\s\S]*?)\[\/PLATFORM\]/g;
      let m: RegExpExecArray | null;
      while ((m = closed.exec(buf)) !== null) {
        const [, id, txt] = m;
        if (!done[id]) {
          done[id] = txt.trim();
          setCompletedResults(prev => ({ ...prev, [id]: txt.trim() }));
        }
      }

      // Currently streaming platform (open but not closed)
      const opens = Array.from(buf.matchAll(/\[PLATFORM:(\w+)\]/g));
      const closes = Array.from(buf.matchAll(/\[\/PLATFORM\]/g));
      if (opens.length > closes.length) {
        const last = opens[opens.length - 1];
        const id = last[1];
        const after = buf.slice((last.index ?? 0) + last[0].length);
        const partial = after.replace(/\[\/PLATFORM\][\s\S]*$/, '');
        if (!done[id]) {
          setStreamingPlatform(id);
          setStreamingText(partial.trimStart());
        }
      } else {
        setStreamingPlatform(null);
      }
    }

    return done;
  }

  // ── Single generate
  const handleGenerate = async () => {
    if (isGenerating) return;
    const txt = activeContent.trim();
    if (txt.length < 10) { setError('Please enter at least 10 characters.'); return; }
    if (limitHit) { setShowUpgrade(true); return; }
    if (enabled.size === 0) { setError('Enable at least one platform.'); return; }

    setIsGenerating(true);
    setError(null);
    setResults(null);
    setCompletedResults({});
    setStreamingPlatform(null);
    setStreamingText('');
    setEdits({});

    try {
      const done = await runStream(txt);
      setResults(done);
      pushHistory(txt, contentType, done);
      setHistory(loadHistory());
      incrementGenerations();
      setGensToday(getGenerationsToday());
      setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Generation failed. Please try again.');
    } finally {
      setIsGenerating(false);
      setStreamingPlatform(null);
      setStreamingText('');
    }
  };

  // ── Bulk generate
  const handleBulkGenerate = async () => {
    const pieces = bulkContent.split(/\n===\n/).map(s => s.trim()).filter(s => s.length >= 10);
    if (!pieces.length) { setError('Separate content pieces with a line containing only "===".'); return; }
    if (limitHit) { setShowUpgrade(true); return; }

    setIsGenerating(true);
    setError(null);
    setBulkResults([]);
    setBulkProgress({ n: 0, total: pieces.length });

    const all: typeof bulkResults = [];
    for (let i = 0; i < pieces.length; i++) {
      if (getGenerationsToday() >= FREE_DAILY_LIMIT) { setShowUpgrade(true); break; }
      setBulkProgress({ n: i + 1, total: pieces.length });
      setCompletedResults({});
      setStreamingPlatform(null);
      try {
        const done = await runStream(pieces[i]);
        all.push({ preview: pieces[i].slice(0, 80), results: done });
        incrementGenerations();
        setGensToday(getGenerationsToday());
        pushHistory(pieces[i], contentType, done);
        setHistory(loadHistory());
      } catch { /* skip failed piece */ }
    }

    setBulkResults(all);
    setBulkProgress(null);
    setIsGenerating(false);
  };

  // ── URL scrape
  const handleScrape = async () => {
    if (!urlInput.trim() || isScrapingUrl) return;
    setIsScrapingUrl(true);
    setError(null);
    setScrapedContent('');
    try {
      const res = await fetch('/api/scrape', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ url: urlInput }) });
      const d = await res.json();
      if (!res.ok) { setError(d.error || 'Failed to fetch URL'); return; }
      setScrapedContent(d.text);
    } catch { setError('Failed to fetch URL. Make sure it is publicly accessible.'); }
    finally { setIsScrapingUrl(false); }
  };

  // ── Copy
  const handleCopy = (key: string, text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(key);
      setTimeout(() => setCopied(null), 2000);
    });
  };

  // ── Platform toggle (keep at least 1)
  const togglePlatform = (id: string) => {
    setEnabled(prev => {
      const n = new Set(prev);
      if (n.has(id)) { if (n.size > 1) n.delete(id); }
      else n.add(id);
      return n;
    });
  };

  const showResults = results !== null || (isGenerating && Object.keys(completedResults).length > 0) || (isGenerating && streamingPlatform !== null);
  const visiblePlatforms = PLATFORMS.filter(p => enabled.has(p.id));
  const displayResults = results ? { ...results, ...edits } : completedResults;

  return (
    <main className="min-h-screen bg-[#0A0A0F] text-white overflow-x-hidden font-inter">
      {/* Orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-[20%] -left-[10%] w-[700px] h-[700px] rounded-full bg-purple-700/20 blur-[130px] animate-pulse-slow" />
        <div className="absolute top-[40%] -right-[10%] w-[500px] h-[500px] rounded-full bg-cyan-500/15 blur-[110px] animate-pulse-slower" />
        <div className="absolute bottom-[-5%] left-[30%] w-[400px] h-[400px] rounded-full bg-pink-600/10 blur-[120px] animate-pulse-slow" style={{ animationDelay: '3s' }} />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 py-10 pb-24">

        {/* ── Nav */}
        <motion.nav initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between mb-12">
          <span className="font-space-grotesk font-bold text-xl tracking-tight">
            Content<span className="bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">Shift</span>
          </span>
          <div className="flex items-center gap-2">
            {isPro ? (
              <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs border border-purple-500/30 bg-purple-500/10 text-purple-300">
                <span className="w-1.5 h-1.5 rounded-full bg-purple-400" /> ✦ Pro — Unlimited
              </div>
            ) : (
              <div className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs border ${limitHit ? 'bg-red-500/10 border-red-500/20 text-red-400' : gensLeft === 1 ? 'bg-yellow-500/10 border-yellow-500/20 text-yellow-400' : 'bg-white/[0.04] border-white/10 text-white/35'}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${limitHit ? 'bg-red-400' : 'bg-emerald-400'}`} />
                {limitHit ? 'Limit reached' : `${gensLeft}/${FREE_DAILY_LIMIT} left today`}
              </div>
            )}
            <button onClick={() => setShowHistory(s => !s)} className={`p-2 rounded-xl border transition-all ${showHistory ? 'bg-white/10 border-white/20 text-white' : 'bg-white/[0.04] border-white/10 text-white/35 hover:text-white/70'}`} title="History">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            </button>
            {isPro ? (
              <button onClick={deactivateLicense} className="px-3 py-2 rounded-xl border border-white/10 bg-white/[0.04] text-white/35 hover:text-white/70 text-xs transition-all" title="Sign out of Pro on this device">Sign out</button>
            ) : (
              <button onClick={() => setShowUpgrade(true)} className="px-4 py-2 rounded-xl border border-white/10 bg-white/[0.04] text-white/55 hover:text-white hover:bg-white/[0.08] text-sm transition-all">Get Full Access →</button>
            )}
          </div>
        </motion.nav>

        {/* ── Hero */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="text-center mb-10">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/[0.04] border border-white/10 text-xs text-white/45 mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Free AI generation • Streaming output
          </motion.div>
          <h1 className="font-space-grotesk text-4xl sm:text-5xl md:text-6xl font-bold leading-[1.08] tracking-tight mb-4">
            <span className="text-white">One piece of content.</span><br />
            <span className="bg-gradient-to-r from-purple-400 via-cyan-400 to-pink-400 bg-clip-text text-transparent">Five platforms. Instantly.</span>
          </h1>
          <p className="text-white/35 text-base max-w-lg mx-auto">Paste, pick your tone, and get platform-ready posts for Instagram, TikTok, Twitter, LinkedIn, and Email.</p>
        </motion.div>

        {/* ── Input Card */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="rounded-2xl border border-white/[0.08] bg-white/[0.02] backdrop-blur-xl p-5 mb-3">

          {/* Mode tabs */}
          <div className="flex gap-1 mb-5 p-1 bg-white/[0.04] rounded-xl w-fit">
            {(['paste', 'url', 'bulk'] as const).map(m => (
              <button key={m} onClick={() => { setInputMode(m); setError(null); }} className={`px-4 py-1.5 rounded-lg text-sm transition-all capitalize ${inputMode === m ? 'bg-white/10 text-white' : 'text-white/30 hover:text-white/60'}`}>
                {m === 'url' ? 'From URL' : m === 'bulk' ? 'Bulk Mode' : 'Paste Content'}
              </button>
            ))}
          </div>

          {/* Content type + Tone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <div>
              <p className="text-white/25 text-[11px] uppercase tracking-wider mb-2">Content type</p>
              <div className="flex flex-wrap gap-1.5">
                {CONTENT_TYPES.map(t => (
                  <button key={t} onClick={() => setContentType(t)} className={`px-3 py-1 rounded-lg text-xs border transition-all ${contentType === t ? 'bg-white/10 border-white/20 text-white' : 'border-white/[0.06] text-white/30 hover:text-white/55 hover:border-white/12'}`}>{t}</button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-white/25 text-[11px] uppercase tracking-wider mb-2">Tone</p>
              <div className="flex flex-wrap gap-1.5">
                {TONES.map(t => (
                  <button key={t} onClick={() => setTone(t)} className={`px-3 py-1 rounded-lg text-xs border transition-all ${tone === t ? 'bg-purple-500/20 border-purple-500/30 text-purple-300' : 'border-white/[0.06] text-white/30 hover:text-white/55'}`}>{t}</button>
                ))}
              </div>
            </div>
          </div>

          {/* Audience */}
          <input type="text" value={audience} onChange={e => setAudience(e.target.value)} placeholder="Target audience (optional) — e.g. Gen Z fitness enthusiasts aged 18-25" className="w-full bg-white/[0.03] border border-white/[0.07] rounded-xl px-4 py-2.5 text-white/70 placeholder-white/20 outline-none focus:border-white/15 transition-colors text-sm mb-4" />

          {/* Input area */}
          {inputMode === 'paste' && (
            <div>
              <textarea value={content} onChange={e => setContent(e.target.value)} placeholder={`Paste your ${contentType.toLowerCase()} here...\n\nMinimum 10 characters. More content = better output.`} rows={8} className="w-full bg-white/[0.03] border border-white/[0.07] rounded-xl px-5 py-4 text-white/80 placeholder-white/20 resize-none outline-none focus:border-white/15 transition-colors text-[15px] leading-relaxed mb-2" />
              <div className="flex justify-between px-1">
                <span className="text-white/20 text-xs">{content.length.toLocaleString()} chars</span>
                {content && <button onClick={() => { setContent(''); setResults(null); setCompletedResults({}); }} className="text-white/20 hover:text-white/45 text-xs transition-colors">Clear ✕</button>}
              </div>
            </div>
          )}

          {inputMode === 'url' && (
            <div className="space-y-3">
              <div className="flex gap-2">
                <input type="url" value={urlInput} onChange={e => setUrlInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleScrape()} placeholder="https://yourblog.com/post-title" className="flex-1 bg-white/[0.03] border border-white/[0.07] rounded-xl px-4 py-2.5 text-white/70 placeholder-white/20 outline-none focus:border-white/15 transition-colors text-sm" />
                <button onClick={handleScrape} disabled={!urlInput.trim() || isScrapingUrl} className="px-4 py-2.5 rounded-xl bg-white/[0.06] border border-white/10 text-white/55 hover:text-white hover:bg-white/[0.1] text-sm transition-all disabled:opacity-40 whitespace-nowrap">
                  {isScrapingUrl ? <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg> : 'Fetch →'}
                </button>
              </div>
              {scrapedContent ? (
                <div className="bg-emerald-500/[0.05] border border-emerald-500/20 rounded-xl px-4 py-3">
                  <p className="text-emerald-400 text-xs mb-1">✓ Content extracted ({scrapedContent.length.toLocaleString()} chars)</p>
                  <p className="text-white/40 text-sm line-clamp-2">{scrapedContent.slice(0, 180)}…</p>
                </div>
              ) : (
                <p className="text-white/20 text-xs">Paste any blog, article, or newsletter URL. YouTube links need manual transcript paste.</p>
              )}
            </div>
          )}

          {inputMode === 'bulk' && (
            <div>
              <textarea value={bulkContent} onChange={e => setBulkContent(e.target.value)} placeholder={`Paste multiple content pieces separated by a line containing only "===":\n\nFirst YouTube script here...\n===\nSecond blog post here...\n===\nThird podcast transcript here...`} rows={10} className="w-full bg-white/[0.03] border border-white/[0.07] rounded-xl px-5 py-4 text-white/80 placeholder-white/20 resize-none outline-none focus:border-white/15 transition-colors text-sm leading-relaxed mb-2" />
              {bulkContent && <p className="text-white/25 text-xs">{bulkContent.split(/\n===\n/).filter(s => s.trim().length >= 10).length} pieces detected</p>}
            </div>
          )}

          {/* Brand voice */}
          <div className="mt-4 pt-3 border-t border-white/[0.05]">
            <button onClick={() => setShowBrandVoice(s => !s)} className="flex items-center gap-1.5 text-white/25 hover:text-white/55 text-xs transition-colors">
              <svg className={`w-3 h-3 transition-transform ${showBrandVoice ? 'rotate-90' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
              {showBrandVoice ? 'Hide brand voice' : '✦ Add brand voice — Claude will match your writing style'}
            </button>
            <AnimatePresence>
              {showBrandVoice && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden mt-3">
                  <textarea value={brandVoice} onChange={e => setBrandVoice(e.target.value)} placeholder="Paste 2-3 examples of your best-performing posts. Claude will mimic your exact tone, vocabulary, and style..." rows={4} className="w-full bg-white/[0.02] border border-purple-500/20 rounded-xl px-4 py-3 text-white/70 placeholder-white/20 resize-none outline-none focus:border-purple-500/40 transition-colors text-sm" />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        {/* ── Platform toggles */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.14 }} className="flex flex-wrap items-center gap-2 mb-4">
          <span className="text-white/20 text-xs">Platforms:</span>
          {PLATFORMS.map(p => (
            <button key={p.id} onClick={() => togglePlatform(p.id)} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs border transition-all ${enabled.has(p.id) ? p.badge : 'border-white/[0.06] text-white/22 hover:text-white/45'}`}>
              <span>{enabled.has(p.id) ? '✓' : '○'}</span> {p.short}
            </button>
          ))}
        </motion.div>

        {/* ── Generate button */}
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.17 }} className="mb-6">
          <button
            onClick={inputMode === 'bulk' ? handleBulkGenerate : handleGenerate}
            disabled={isGenerating || (inputMode === 'paste' && content.trim().length < 10) || (inputMode === 'url' && !scrapedContent) || (inputMode === 'bulk' && !bulkContent.split(/\n===\n/).some(s => s.trim().length >= 10))}
            className="relative w-full py-4 rounded-2xl font-space-grotesk font-semibold text-lg overflow-hidden group disabled:opacity-40 disabled:cursor-not-allowed transition-opacity"
            style={{ background: 'linear-gradient(135deg, #7C3AED 0%, #2563EB 50%, #06B6D4 100%)' }}
          >
            <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/20 to-transparent pointer-events-none" />
            <span className="relative flex items-center justify-center gap-2.5 text-white">
              {isGenerating ? (
                <>
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" /></svg>
                  {bulkProgress ? `Processing ${bulkProgress.n} of ${bulkProgress.total}…` : 'Generating…'}
                </>
              ) : limitHit ? '✦ Upgrade for Unlimited →' : (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                  {inputMode === 'bulk' ? 'Generate All' : 'Generate Platform Content'}
                </>
              )}
            </span>
          </button>
          <div className="flex items-center justify-between mt-2 px-1">
            <span className={`text-xs sm:hidden ${limitHit ? 'text-red-400' : 'text-white/20'}`}>{limitHit ? 'Daily limit reached' : `${gensLeft}/${FREE_DAILY_LIMIT} free generations left today`}</span>
            <span />
          </div>
          <AnimatePresence>
            {error && (
              <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-3 text-center text-red-400/80 text-sm">
                {error}
              </motion.p>
            )}
          </AnimatePresence>
        </motion.div>

        {/* ── Results */}
        <AnimatePresence>
          {showResults && (
            <motion.div ref={resultsRef} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div className="flex items-center justify-between mb-5">
                <motion.h2 initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="font-space-grotesk text-lg font-semibold text-white/90">
                  {isGenerating ? (
                    <span className="flex items-center gap-2 text-white/60">
                      <span className="w-2 h-2 rounded-full bg-purple-400 animate-pulse" /> Generating…
                    </span>
                  ) : 'Your content is ready ✦'}
                </motion.h2>
                {results && (
                  <div className="flex gap-2">
                    <button onClick={() => exportAll(displayResults)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-white/10 bg-white/[0.04] text-white/45 hover:text-white/75 hover:bg-white/[0.07] text-xs transition-all">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                      Export All
                    </button>
                    <button onClick={handleGenerate} disabled={isGenerating} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-white/10 bg-white/[0.04] text-white/45 hover:text-white/75 text-xs transition-all disabled:opacity-40">
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                      Regenerate
                    </button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {visiblePlatforms.map((platform, i) => {
                  const text = displayFor(platform.id);
                  const isStreaming = streamingPlatform === platform.id;
                  const isDone = !!completedResults[platform.id];
                  const isEditing = editingPlatform === platform.id;
                  const count = text.length;
                  const limit = CHAR_LIMITS[platform.id];
                  const pct = limit ? Math.min(100, (count / limit) * 100) : 0;
                  const barColor = limitBarColor(count, limit);
                  const isCopied = copied === platform.id;

                  if (!isStreaming && !text && !isGenerating) return null;

                  return (
                    <motion.div
                      key={platform.id}
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className={`${platform.colSpan && visiblePlatforms.length > 1 ? 'md:col-span-2' : ''} group rounded-2xl border ${platform.border} ${platform.cardBg} backdrop-blur-xl p-5 transition-all duration-300`}
                    >
                      {/* Header */}
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <div className={`p-1.5 rounded-lg bg-gradient-to-br ${platform.gradient} text-white`}>{platform.icon}</div>
                          <span className="font-space-grotesk font-semibold text-white/90 text-sm">{platform.label}</span>
                          {isStreaming && <span className="flex items-center gap-1 text-[11px] text-purple-400 animate-pulse"><span className="w-1 h-1 rounded-full bg-purple-400" />Live</span>}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className={`text-[11px] px-2 py-0.5 rounded-md border ${platform.badge} ${limit && count > limit ? '!text-red-400 !border-red-500/30' : ''}`}>
                            {count.toLocaleString()}{limit ? `/${limit.toLocaleString()}` : ''} chars
                          </span>
                          {!isEditing && isDone && (
                            <button onClick={() => { setEditingPlatform(platform.id); setEdits(e => ({ ...e, [platform.id]: text })); }} className="p-1.5 rounded-lg border border-white/10 bg-white/[0.04] text-white/25 hover:text-white/65 transition-all" title="Edit">
                              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                            </button>
                          )}
                          {isEditing ? (
                            <button onClick={() => setEditingPlatform(null)} className="px-2 py-1 rounded-lg text-[11px] border border-white/15 text-white/50 hover:text-white/80 transition-all">Done</button>
                          ) : (
                            <button onClick={() => handleCopy(platform.id, text)} disabled={!text} className={`px-2.5 py-1 rounded-lg text-xs border transition-all ${isCopied ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400' : 'border-white/10 bg-white/[0.04] text-white/40 hover:text-white/80 hover:bg-white/[0.08] disabled:opacity-30'}`}>
                              {isCopied ? '✓ Copied' : 'Copy'}
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Char limit bar */}
                      {limit > 0 && count > 0 && (
                        <div className="h-0.5 bg-white/[0.05] rounded-full mb-3 overflow-hidden">
                          <motion.div className={`h-full rounded-full transition-colors duration-300 ${barColor}`} initial={{ width: 0 }} animate={{ width: `${pct}%` }} />
                        </div>
                      )}

                      {/* Content */}
                      {isEditing ? (
                        <textarea autoFocus value={edits[platform.id] ?? text} onChange={e => setEdits(prev => ({ ...prev, [platform.id]: e.target.value }))} className="w-full bg-white/[0.03] border border-white/10 rounded-xl p-3 text-white/80 text-sm leading-relaxed resize-none outline-none focus:border-white/20 font-inter min-h-[120px]" />
                      ) : text ? (
                        <p className="text-white/65 text-sm leading-relaxed whitespace-pre-wrap">
                          {text}
                          {isStreaming && <span className="inline-block w-0.5 h-[1em] bg-purple-400 ml-0.5 animate-pulse align-middle" />}
                        </p>
                      ) : (
                        <div className="space-y-2 py-1">
                          {[1, 0.83, 0.67].map((w, j) => (
                            <div key={j} className="h-3 bg-white/[0.05] rounded animate-pulse" style={{ width: `${w * 100}%` }} />
                          ))}
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </div>

              {results && !isGenerating && !isPro && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }} className="text-center mt-10">
                  <p className="text-white/22 text-sm mb-3">Want unlimited generations + brand voice + bulk unlocked forever?</p>
                  <a href={GUMROAD_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-purple-500/25 bg-purple-500/[0.07] text-purple-300/80 hover:text-purple-200 hover:bg-purple-500/12 hover:border-purple-500/40 text-sm transition-all">
                    ✦ Get Full Access on Gumroad →
                  </a>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Bulk results */}
        <AnimatePresence>
          {bulkResults.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mt-8">
              <h3 className="font-space-grotesk text-lg font-semibold mb-4">Bulk Results — {bulkResults.length} pieces</h3>
              <div className="space-y-3">
                {bulkResults.map((item, i) => (
                  <div key={i} className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-4">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-white/45 text-sm">#{i + 1} — {item.preview}</p>
                      <button onClick={() => exportAll(item.results)} className="px-3 py-1 rounded-lg text-xs border border-white/10 text-white/35 hover:text-white/65 transition-all">Export</button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {PLATFORMS.filter(p => item.results[p.id]).map(p => (
                        <button key={p.id} onClick={() => handleCopy(`bulk-${i}-${p.id}`, item.results[p.id])} className={`px-3 py-1 rounded-lg text-xs border transition-all ${copied === `bulk-${i}-${p.id}` ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400' : p.badge}`}>
                          {copied === `bulk-${i}-${p.id}` ? '✓ ' : ''}{p.short}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── History panel */}
        <AnimatePresence>
          {showHistory && (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }} className="mt-8 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-space-grotesk font-semibold text-white/90">History</h3>
                {history.length > 0 && (
                  <button onClick={() => { localStorage.removeItem('cs_history'); setHistory([]); }} className="text-white/22 hover:text-white/50 text-xs transition-colors">Clear all</button>
                )}
              </div>
              {history.length === 0 ? (
                <p className="text-white/25 text-sm">No history yet. Generate some content first.</p>
              ) : (
                <div className="space-y-2">
                  {history.map(item => (
                    <button key={item.id} onClick={() => { setResults(item.results); setCompletedResults(item.results); setEdits({}); setShowHistory(false); setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80); }} className="w-full text-left p-3 rounded-xl border border-white/[0.06] hover:border-white/15 hover:bg-white/[0.04] transition-all">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-white/40 text-xs">{item.contentType}</span>
                        <span className="text-white/22 text-xs">{item.date}</span>
                      </div>
                      <p className="text-white/65 text-sm truncate">{item.preview}</p>
                      <p className="text-white/20 text-xs mt-1">{Object.keys(item.results).length} platforms · click to restore</p>
                    </button>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Footer */}
        <footer className="mt-20 pt-8 border-t border-white/[0.05] text-center">
          <p className="text-white/12 text-xs">ContentShift — Built by <a href="mailto:itachi44569@gmail.com" className="hover:text-white/30 transition-colors">Anjali</a></p>
        </footer>
      </div>

      {/* ── Upgrade modal */}
      <AnimatePresence>
        {showUpgrade && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/65 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setShowUpgrade(false)}>
            <motion.div initial={{ scale: 0.92, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.92, opacity: 0 }} onClick={e => e.stopPropagation()} className="bg-[#0F0F1A] border border-white/10 rounded-2xl p-8 max-w-sm w-full text-center shadow-2xl">
              <div className="text-4xl mb-4">✦</div>
              <h2 className="font-space-grotesk text-xl font-bold mb-2">{limitHit ? 'Daily limit reached' : 'Unlock ContentShift Pro'}</h2>
              <p className="text-white/45 text-sm mb-5">{limitHit ? `You've used all ${FREE_DAILY_LIMIT} free generations for today. ` : ''}Go Pro for <span className="text-white/70">unlimited generations</span>, brand voice, bulk mode &amp; priority speed.</p>
              <a href={GUMROAD_URL} target="_blank" rel="noopener noreferrer" className="block w-full py-3 rounded-xl font-space-grotesk font-semibold text-white mb-5" style={{ background: 'linear-gradient(135deg, #7C3AED, #06B6D4)' }}>
                Get Full Access →
              </a>

              {/* License unlock */}
              <div className="pt-4 border-t border-white/[0.08] text-left">
                <p className="text-white/35 text-xs mb-2 text-center">Already purchased? Enter your license key</p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={licenseInput}
                    onChange={e => { setLicenseInput(e.target.value); setLicenseError(null); }}
                    onKeyDown={e => e.key === 'Enter' && verifyLicense()}
                    placeholder="XXXXXXXX-XXXXXXXX-..."
                    className="flex-1 min-w-0 bg-white/[0.04] border border-white/10 rounded-xl px-3 py-2.5 text-white/80 placeholder-white/20 outline-none focus:border-purple-500/40 transition-colors text-sm"
                  />
                  <button onClick={verifyLicense} disabled={licenseChecking || !licenseInput.trim()} className="px-4 py-2.5 rounded-xl bg-white/[0.06] border border-white/10 text-white/70 hover:text-white hover:bg-white/[0.1] text-sm transition-all disabled:opacity-40 whitespace-nowrap">
                    {licenseChecking ? '…' : 'Unlock'}
                  </button>
                </div>
                <AnimatePresence>
                  {licenseError && (
                    <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="text-red-400/80 text-xs mt-2 text-center">{licenseError}</motion.p>
                  )}
                </AnimatePresence>
              </div>

              <button onClick={() => setShowUpgrade(false)} className="text-white/25 hover:text-white/55 text-sm transition-colors mt-5 inline-block">
                {limitHit ? 'Come back tomorrow (resets at midnight)' : 'Maybe later'}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
