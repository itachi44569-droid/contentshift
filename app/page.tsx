'use client';

import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const CONTENT_TYPES = [
  'YouTube Script',
  'Blog Post',
  'Podcast Transcript',
  'Article',
  'Newsletter',
  'Essay',
];

const PLATFORMS = [
  {
    id: 'instagram',
    label: 'Instagram',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-5 h-5">
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" />
      </svg>
    ),
    gradient: 'from-pink-500 via-purple-500 to-orange-400',
    cardBg: 'bg-gradient-to-br from-pink-500/[0.07] to-purple-600/[0.07]',
    border: 'border-pink-500/20 hover:border-pink-500/40',
    badge: 'bg-pink-500/10 text-pink-400 border-pink-500/20',
    copyHover: 'hover:bg-pink-500/10 hover:text-pink-300 hover:border-pink-500/30',
    colSpan: '',
  },
  {
    id: 'tiktok',
    label: 'TikTok Hook',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
        <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V8.69a8.18 8.18 0 004.78 1.52V6.74a4.85 4.85 0 01-1.01-.05z"/>
      </svg>
    ),
    gradient: 'from-red-400 to-pink-500',
    cardBg: 'bg-gradient-to-br from-red-500/[0.07] to-pink-500/[0.07]',
    border: 'border-red-500/20 hover:border-red-400/40',
    badge: 'bg-red-500/10 text-red-400 border-red-500/20',
    copyHover: 'hover:bg-red-500/10 hover:text-red-300 hover:border-red-500/30',
    colSpan: '',
  },
  {
    id: 'twitter',
    label: 'Twitter / X Thread',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
      </svg>
    ),
    gradient: 'from-sky-400 to-blue-500',
    cardBg: 'bg-gradient-to-br from-sky-400/[0.07] to-blue-500/[0.07]',
    border: 'border-sky-500/20 hover:border-sky-400/40',
    badge: 'bg-sky-500/10 text-sky-400 border-sky-500/20',
    copyHover: 'hover:bg-sky-500/10 hover:text-sky-300 hover:border-sky-500/30',
    colSpan: '',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
        <path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6zM2 9h4v12H2z"/>
        <circle cx="4" cy="4" r="2"/>
      </svg>
    ),
    gradient: 'from-blue-500 to-blue-600',
    cardBg: 'bg-gradient-to-br from-blue-600/[0.07] to-blue-700/[0.07]',
    border: 'border-blue-500/20 hover:border-blue-400/40',
    badge: 'bg-blue-600/10 text-blue-400 border-blue-500/20',
    copyHover: 'hover:bg-blue-600/10 hover:text-blue-300 hover:border-blue-500/30',
    colSpan: '',
  },
  {
    id: 'email',
    label: 'Email Newsletter',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-5 h-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
      </svg>
    ),
    gradient: 'from-emerald-400 to-teal-500',
    cardBg: 'bg-gradient-to-br from-emerald-500/[0.07] to-teal-600/[0.07]',
    border: 'border-emerald-500/20 hover:border-emerald-400/40',
    badge: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    copyHover: 'hover:bg-emerald-500/10 hover:text-emerald-300 hover:border-emerald-500/30',
    colSpan: 'md:col-span-2',
  },
];

export default function Home() {
  const [content, setContent] = useState('');
  const [contentType, setContentType] = useState('YouTube Script');
  const [isGenerating, setIsGenerating] = useState(false);
  const [results, setResults] = useState<Record<string, string> | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  const handleGenerate = async () => {
    if (!content.trim() || isGenerating) return;
    setIsGenerating(true);
    setError(null);
    setResults(null);

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content, contentType }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Generation failed. Please try again.');
        return;
      }
      setResults(data);
      setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
    } catch {
      setError('Network error. Please check your connection and try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = (platformId: string, text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(platformId);
      setTimeout(() => setCopied(null), 2000);
    });
  };

  return (
    <main className="min-h-screen bg-[#0A0A0F] text-white overflow-x-hidden font-inter">
      {/* Background orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-[20%] -left-[10%] w-[700px] h-[700px] rounded-full bg-purple-700/20 blur-[130px] animate-pulse-slow" />
        <div className="absolute top-[40%] -right-[10%] w-[500px] h-[500px] rounded-full bg-cyan-500/15 blur-[110px] animate-pulse-slower" />
        <div className="absolute bottom-[-5%] left-[30%] w-[400px] h-[400px] rounded-full bg-pink-600/10 blur-[120px] animate-pulse-slow" style={{ animationDelay: '3s' }} />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 py-12 pb-20">

        {/* Nav */}
        <motion.nav
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-20"
        >
          <span className="font-space-grotesk font-bold text-xl tracking-tight">
            Content<span className="bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">Shift</span>
          </span>
          <a
            href="https://gumroad.com"
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 rounded-xl border border-white/10 bg-white/[0.04] text-white/60 hover:text-white hover:bg-white/[0.08] hover:border-white/20 text-sm font-inter transition-all duration-200"
          >
            Get Full Access →
          </a>
        </motion.nav>

        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="text-center mb-14"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/[0.04] border border-white/10 text-sm text-white/50 mb-7"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Powered by Claude AI • No signup required
          </motion.div>

          <h1 className="font-space-grotesk text-5xl sm:text-6xl md:text-7xl font-bold leading-[1.05] tracking-tight mb-5">
            <span className="text-white">One piece of content.</span>
            <br />
            <span className="bg-gradient-to-r from-purple-400 via-cyan-400 to-pink-400 bg-clip-text text-transparent">
              Five platforms. Instantly.
            </span>
          </h1>

          <p className="text-white/40 text-lg max-w-xl mx-auto leading-relaxed">
            Paste your YouTube script, blog post, or podcast transcript. Get platform-optimized content for Instagram, TikTok, Twitter, LinkedIn, and Email — ready to post.
          </p>
        </motion.div>

        {/* Input Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="rounded-2xl border border-white/[0.08] bg-white/[0.02] backdrop-blur-xl p-6 mb-4"
        >
          {/* Content type pills */}
          <div className="mb-5">
            <p className="text-white/30 text-xs font-inter uppercase tracking-wider mb-3">Content type</p>
            <div className="flex flex-wrap gap-2">
              {CONTENT_TYPES.map((type) => (
                <button
                  key={type}
                  onClick={() => setContentType(type)}
                  className={`px-3.5 py-1.5 rounded-lg text-sm font-inter transition-all duration-150 border ${
                    contentType === type
                      ? 'bg-white/10 border-white/20 text-white'
                      : 'bg-transparent border-white/[0.06] text-white/35 hover:text-white/60 hover:border-white/12'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* Textarea */}
          <div className="relative">
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={`Paste your ${contentType.toLowerCase()} here...\n\nMinimum 10 characters. The more content you paste, the better the output.`}
              rows={9}
              className="w-full bg-white/[0.03] border border-white/[0.07] rounded-xl px-5 py-4 text-white/80 placeholder-white/20 resize-none outline-none focus:border-white/15 focus:bg-white/[0.05] transition-all duration-200 font-inter text-[15px] leading-relaxed"
            />
            <div className="flex items-center justify-between mt-2 px-1">
              <span className="text-white/20 text-xs">{content.length.toLocaleString()} chars</span>
              {content.length > 0 && (
                <button
                  onClick={() => { setContent(''); setResults(null); setError(null); }}
                  className="text-white/20 hover:text-white/45 text-xs transition-colors duration-150"
                >
                  Clear ✕
                </button>
              )}
            </div>
          </div>
        </motion.div>

        {/* Generate Button */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-6"
        >
          <button
            onClick={handleGenerate}
            disabled={content.trim().length < 10 || isGenerating}
            className="relative w-full py-4 rounded-2xl font-space-grotesk font-semibold text-lg overflow-hidden group disabled:opacity-40 disabled:cursor-not-allowed transition-opacity duration-300"
            style={{ background: 'linear-gradient(135deg, #7C3AED 0%, #2563EB 50%, #06B6D4 100%)' }}
          >
            {/* Shimmer overlay */}
            {!isGenerating && content.trim().length >= 10 && (
              <div className="absolute top-0 left-0 w-1/3 h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-[400%] transition-transform duration-700 ease-in-out pointer-events-none" />
            )}

            <span className="relative flex items-center justify-center gap-2.5 text-white">
              {isGenerating ? (
                <>
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Generating your content...
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  Generate Platform Content
                </>
              )}
            </span>
          </button>

          <AnimatePresence>
            {error && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mt-3 text-center text-red-400/80 text-sm"
              >
                {error}
              </motion.p>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Results */}
        <AnimatePresence>
          {results && (
            <motion.div
              ref={resultsRef}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="pt-4"
            >
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center justify-between mb-7"
              >
                <h2 className="font-space-grotesk text-xl font-semibold text-white/90">
                  Your content is ready
                  <span className="ml-2 text-lg">✦</span>
                </h2>
                <button
                  onClick={handleGenerate}
                  disabled={isGenerating}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-white/10 bg-white/[0.04] text-white/50 hover:text-white/80 hover:bg-white/[0.07] text-sm transition-all duration-200 disabled:opacity-40"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  Regenerate
                </button>
              </motion.div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {PLATFORMS.map((platform, i) => {
                  const text = results[platform.id] ?? '';
                  const isCopied = copied === platform.id;

                  return (
                    <motion.div
                      key={platform.id}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.07, type: 'spring', stiffness: 300, damping: 30 }}
                      className={`${platform.colSpan} group rounded-2xl border ${platform.border} ${platform.cardBg} backdrop-blur-xl p-5 transition-all duration-300`}
                    >
                      {/* Card header */}
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2.5">
                          <div className={`p-1.5 rounded-lg bg-gradient-to-br ${platform.gradient} text-white`}>
                            {platform.icon}
                          </div>
                          <span className="font-space-grotesk font-semibold text-white/90 text-sm">
                            {platform.label}
                          </span>
                        </div>

                        <div className="flex items-center gap-2.5">
                          <span className={`px-2 py-0.5 rounded-md text-[11px] border ${platform.badge}`}>
                            {text.length} chars
                          </span>
                          <button
                            onClick={() => handleCopy(platform.id, text)}
                            className={`px-3 py-1.5 rounded-lg text-xs border transition-all duration-200 ${
                              isCopied
                                ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
                                : `border-white/10 bg-white/[0.04] text-white/40 ${platform.copyHover}`
                            }`}
                          >
                            {isCopied ? (
                              <span className="flex items-center gap-1">
                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                                </svg>
                                Copied
                              </span>
                            ) : (
                              <span className="flex items-center gap-1">
                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                </svg>
                                Copy
                              </span>
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Content */}
                      <p className="text-white/65 text-sm leading-relaxed whitespace-pre-wrap font-inter">
                        {text}
                      </p>
                    </motion.div>
                  );
                })}
              </div>

              {/* Bottom CTA */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="mt-10 text-center"
              >
                <p className="text-white/25 text-sm mb-4">
                  Want unlimited generations + remove the AI branding?
                </p>
                <a
                  href="https://gumroad.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-purple-500/25 bg-purple-500/[0.07] text-purple-300/80 hover:text-purple-200 hover:bg-purple-500/[0.12] hover:border-purple-500/40 text-sm font-inter transition-all duration-200"
                >
                  ✦ Get Full Access on Gumroad →
                </a>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Footer */}
        <footer className="mt-20 pt-8 border-t border-white/[0.05] text-center">
          <p className="text-white/15 text-xs font-inter">
            ContentShift — Built with Claude AI by{' '}
            <a href="mailto:itachi44569@gmail.com" className="hover:text-white/30 transition-colors">
              Anjali
            </a>
          </p>
        </footer>
      </div>
    </main>
  );
}
