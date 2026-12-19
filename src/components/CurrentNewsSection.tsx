import React, { useEffect, useMemo, useState } from 'react';
import { Lock, Pencil, Plus, Search, Shield, Trash2, X } from 'lucide-react';
import { FALLBACK_NEWS } from '../data/catalog';
import type { Language, NewsItem } from '../types/app';

interface CurrentNewsSectionProps {
  lang: Language;
  onSelectTagInquiry: (tag: string) => void;
}

interface AdminInquirySummary {
  id: string;
  formType: string;
  service: string;
  name: string;
  email: string;
  organization: string;
  createdAt: string;
  expiresAt: string;
  attachmentName: string | null;
}

export const CurrentNewsSection: React.FC<CurrentNewsSectionProps> = ({ lang, onSelectTagInquiry }) => {
  const [newsItems, setNewsItems] = useState<NewsItem[]>(FALLBACK_NEWS);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTag, setActiveTag] = useState<string>('All');
  const [loading, setLoading] = useState(true);

  // Admin panel state (token strictly kept in React memory, never localStorage)
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminMode, setAdminMode] = useState<'env' | 'claimed' | 'unclaimed'>('unclaimed');
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [adminTab, setAdminTab] = useState<'news' | 'inquiries'>('news');
  const [inquiries, setInquiries] = useState<AdminInquirySummary[]>([]);

  // Editor state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [titleEn, setTitleEn] = useState('');
  const [titleBn, setTitleBn] = useState('');
  const [summaryEn, setSummaryEn] = useState('');
  const [summaryBn, setSummaryBn] = useState('');
  const [tag, setTag] = useState('Health-Tech AI');
  const [keywordsText, setKeywordsText] = useState('');
  const [featured, setFeatured] = useState(false);
  const [editorStatus, setEditorStatus] = useState('');

  const fetchNews = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/news', { cache: 'no-store' });
      const contentType = res.headers.get('content-type') || '';
      if (res.ok && contentType.includes('application/json')) {
        const data = (await res.json()) as { items: NewsItem[] };
        if (Array.isArray(data.items) && data.items.length > 0) {
          setNewsItems(data.items);
        }
      }
    } catch {
      // keep fallback curated news when running static build
    } finally {
      setLoading(false);
    }
  };

  const fetchAdminStatus = async () => {
    try {
      const res = await fetch('/api/admin/status', {
        headers: adminToken ? { Authorization: `Bearer ${adminToken}` } : {},
      });
      const contentType = res.headers.get('content-type') || '';
      if (res.ok && contentType.includes('application/json')) {
        const data = (await res.json()) as { mode: 'env' | 'claimed' | 'unclaimed'; authenticated: boolean };
        setAdminMode(data.mode);
      }
    } catch {
      // static mode
    }
  };

  useEffect(() => {
    void fetchNews();
  }, []);

  useEffect(() => {
    if (adminOpen) {
      void fetchAdminStatus();
    }
  }, [adminOpen]);

  const allTags = useMemo(() => {
    const set = new Set<string>(['All']);
    newsItems.forEach((item) => {
      if (item.tag) set.add(item.tag);
    });
    return Array.from(set);
  }, [newsItems]);

  const filteredNews = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return newsItems.filter((item) => {
      const matchesTag = activeTag === 'All' || item.tag === activeTag;
      if (!matchesTag) return false;
      if (!q) return true;
      const haystack = [
        item.titleEn,
        item.titleBn,
        item.summaryEn,
        item.summaryBn,
        item.tag,
        ...item.keywords,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [newsItems, activeTag, searchQuery]);

  const handleClaimOrLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const endpoint = adminMode === 'unclaimed' ? '/api/admin/claim' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcodeInput }),
      });
      const data = (await res.json()) as { token?: string; mode?: 'env' | 'claimed'; error?: string };
      if (!res.ok || !data.token) {
        throw new Error(data.error || 'Authentication failed.');
      }
      setAdminToken(data.token);
      if (data.mode) setAdminMode(data.mode);
      setPasscodeInput('');
      await loadAdminInquiries(data.token);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to authenticate.');
    } finally {
      setAuthLoading(false);
    }
  };

  const loadAdminInquiries = async (token: string) => {
    try {
      const res = await fetch('/api/admin/inquiries', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = (await res.json()) as { inquiries: AdminInquirySummary[] };
        setInquiries(data.inquiries || []);
      }
    } catch {
      // ignore
    }
  };

  const resetEditor = () => {
    setEditingId(null);
    setTitleEn('');
    setTitleBn('');
    setSummaryEn('');
    setSummaryBn('');
    setTag('Health-Tech AI');
    setKeywordsText('');
    setFeatured(false);
  };

  const handleSaveNews = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setEditorStatus('');

    const payload = {
      titleEn,
      titleBn: titleBn || titleEn,
      summaryEn,
      summaryBn: summaryBn || summaryEn,
      tag,
      keywords: keywordsText
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean),
      featured,
      publishedAt: new Date().toISOString().slice(0, 10),
    };

    try {
      const url = editingId ? `/api/news/${editingId}` : '/api/news';
      const method = editingId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error || 'Failed to save briefing.');
      }
      setEditorStatus(editingId ? 'Briefing updated.' : 'New briefing published.');
      resetEditor();
      await fetchNews();
    } catch (err) {
      setEditorStatus(err instanceof Error ? err.message : 'Save error.');
    }
  };

  const handleDeleteNews = async (id: string) => {
    if (!adminToken) return;
    try {
      const res = await fetch(`/api/news/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (res.ok) {
        await fetchNews();
      }
    } catch {
      // ignore
    }
  };

  const startEdit = (item: NewsItem) => {
    setEditingId(item.id);
    setTitleEn(item.titleEn);
    setTitleBn(item.titleBn);
    setSummaryEn(item.summaryEn);
    setSummaryBn(item.summaryBn);
    setTag(item.tag);
    setKeywordsText(item.keywords.join(', '));
    setFeatured(item.featured);
    setAdminTab('news');
  };

  return (
    <section id="current-news" className="border-b border-[#E4DDD1] bg-[#FBF8F3] py-14 md:py-16">
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold text-[#C76524]">
              {lang === 'bn' ? 'সাম্প্রতিক সংবাদ ও ইন্ডাস্ট্রি ব্রিফিং' : 'Current News & Strategic Briefings'}
            </p>
            <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-[#11241C]">
              {lang === 'bn'
                ? 'কীওয়ার্ড ও ট্যাগ অনুযায়ী সর্বশেষ আপডেট'
                : 'Latest Updates, Keywords & Market Signals'}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setAdminOpen((prev) => !prev)}
            className="inline-flex items-center gap-2 self-start rounded-xl border border-[#D8CFC0] bg-white px-4 py-2 text-xs font-semibold text-[#11241C] transition-colors hover:border-[#0F3D2E] whitespace-nowrap shrink-0"
          >
            <Lock className="h-3.5 w-3.5 text-[#0F3D2E]" />
            {adminOpen
              ? lang === 'bn'
                ? 'অ্যাডমিন প্যানেল বন্ধ করুন'
                : 'Close News Admin'
              : lang === 'bn'
              ? 'সংবাদ আপডেট (অ্যাডমিন)'
              : 'Manage News (Admin)'}
          </button>
        </div>

        {/* Search & Tag Filter Bar */}
        <div className="mt-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between border-y border-[#E4DDD1] py-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {allTags.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setActiveTag(t)}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  activeTag === t
                    ? 'bg-[#0F3D2E] text-white'
                    : 'bg-white border border-[#E4DDD1] text-[#465A50] hover:border-[#0F3D2E] hover:text-[#11241C]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7C73]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={lang === 'bn' ? 'কীওয়ার্ড বা ট্যাগ খুঁজুন...' : 'Filter by keyword or tag...'}
              className="w-full rounded-xl border border-[#D8CFC0] bg-white py-2 pl-9 pr-3 text-xs text-[#11241C] placeholder:text-[#6B7C73] focus:border-[#0F3D2E] focus:outline-none"
            />
          </div>
        </div>

        {/* Admin Management Drawer */}
        {adminOpen && (
          <div className="mt-6 rounded-2xl border border-[#D8CFC0] bg-white p-6">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4 mb-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#0B1220]">
                <Shield className="h-4 w-4 text-[#0D6E5B]" />
                <span>
                  {adminToken
                    ? 'Authenticated News & Confidentiality Console'
                    : adminMode === 'unclaimed'
                    ? 'First-Run Admin Setup — Claim Passcode'
                    : 'Admin Sign-In Required'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setAdminOpen(false)}
                aria-label="Close admin panel"
                className="text-slate-500 hover:text-[#0B1220]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {!adminToken ? (
              <form onSubmit={handleClaimOrLogin} className="max-w-md space-y-3">
                <p className="text-xs leading-relaxed text-slate-600">
                  {adminMode === 'unclaimed'
                    ? 'Set a strong admin passcode (minimum 8 characters) to lock this news editor. You can also set ADMIN_PASSCODE in server secrets.'
                    : 'Enter your server-verified admin passcode to publish, edit, or remove news briefings.'}
                </p>
                <div className="flex gap-2">
                  <input
                    type="password"
                    required
                    minLength={adminMode === 'unclaimed' ? 8 : 1}
                    value={passcodeInput}
                    onChange={(e) => setPasscodeInput(e.target.value)}
                    placeholder={adminMode === 'unclaimed' ? 'Create admin passcode (8+ chars)' : 'Enter admin passcode'}
                    className="flex-1 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1220] focus:border-[#0D6E5B] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={authLoading}
                    className="rounded-lg bg-[#0D6E5B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0A5748] disabled:opacity-60 whitespace-nowrap shrink-0"
                  >
                    {authLoading ? 'Verifying...' : adminMode === 'unclaimed' ? 'Claim Admin' : 'Sign In'}
                  </button>
                </div>
                {authError && <p className="text-xs font-medium text-red-700">{authError}</p>}
              </form>
            ) : (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-1.5 rounded-lg bg-slate-200/70 p-1">
                    <button
                      type="button"
                      onClick={() => setAdminTab('news')}
                      className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        adminTab === 'news' ? 'bg-white text-[#0B1220] shadow-sm' : 'text-slate-600'
                      }`}
                    >
                      Publish & Edit News
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAdminTab('inquiries');
                        void loadAdminInquiries(adminToken);
                      }}
                      className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        adminTab === 'inquiries' ? 'bg-white text-[#0B1220] shadow-sm' : 'text-slate-600'
                      }`}
                    >
                      Confidential Inquiries ({inquiries.length})
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAdminToken(null)}
                    className="text-xs font-medium text-slate-600 hover:text-red-700 whitespace-nowrap shrink-0"
                  >
                    Lock Session
                  </button>
                </div>

                {adminTab === 'news' ? (
                  <form onSubmit={handleSaveNews} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input
                      type="text"
                      required
                      value={titleEn}
                      onChange={(e) => setTitleEn(e.target.value)}
                      placeholder="Headline (English) *"
                      className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1220]"
                    />
                    <input
                      type="text"
                      value={titleBn}
                      onChange={(e) => setTitleBn(e.target.value)}
                      placeholder="Headline (Bangla — optional)"
                      className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1220]"
                    />
                    <textarea
                      required
                      rows={2}
                      value={summaryEn}
                      onChange={(e) => setSummaryEn(e.target.value)}
                      placeholder="Summary (English) *"
                      className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1220]"
                    />
                    <textarea
                      rows={2}
                      value={summaryBn}
                      onChange={(e) => setSummaryBn(e.target.value)}
                      placeholder="Summary (Bangla — optional)"
                      className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1220]"
                    />
                    <input
                      type="text"
                      required
                      value={tag}
                      onChange={(e) => setTag(e.target.value)}
                      placeholder="Primary Tag (e.g., Health-Tech AI)"
                      className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1220]"
                    />
                    <input
                      type="text"
                      value={keywordsText}
                      onChange={(e) => setKeywordsText(e.target.value)}
                      placeholder="Keywords (comma-separated: RLHF, n8n, Pirojpur)"
                      className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1220]"
                    />
                    <div className="md:col-span-2 flex flex-wrap items-center justify-between gap-3">
                      <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
                        <input
                          type="checkbox"
                          checked={featured}
                          onChange={(e) => setFeatured(e.target.checked)}
                          className="h-4 w-4 rounded border-slate-300 text-[#0D6E5B]"
                        />
                        Pin as Featured Headline
                      </label>
                      <div className="flex items-center gap-2">
                        {editingId && (
                          <button
                            type="button"
                            onClick={resetEditor}
                            className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700"
                          >
                            Cancel Edit
                          </button>
                        )}
                        <button
                          type="submit"
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#0D6E5B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0A5748] whitespace-nowrap shrink-0"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          {editingId ? 'Update Briefing' : 'Publish Briefing'}
                        </button>
                      </div>
                    </div>
                    {editorStatus && (
                      <p className="md:col-span-2 text-xs font-medium text-[#0D6E5B]">{editorStatus}</p>
                    )}
                  </form>
                ) : (
                  <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                    {inquiries.length === 0 ? (
                      <p className="text-xs text-slate-500">No active inquiries stored within the 6-month retention window.</p>
                    ) : (
                      inquiries.map((inq) => (
                        <div
                          key={inq.id}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white p-3 text-xs"
                        >
                          <div>
                            <p className="font-semibold text-[#0B1220]">
                              {inq.name} · {inq.service}
                            </p>
                            <p className="text-slate-500">
                              {inq.email} {inq.organization ? `· ${inq.organization}` : ''}
                              {inq.attachmentName ? ` · File: ${inq.attachmentName}` : ''}
                            </p>
                          </div>
                          <div className="font-mono text-slate-500 tabular-nums">
                            Auto-purge: {inq.expiresAt.slice(0, 10)}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* News Grid */}
        {loading ? (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-44 animate-pulse rounded-2xl border border-[#E4DDD1] bg-white" />
            ))}
          </div>
        ) : filteredNews.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-[#E4DDD1] bg-white p-8 text-center text-sm text-[#465A50]">
            {lang === 'bn' ? 'এই কীওয়ার্ডে কোনো সংবাদ পাওয়া যায়নি।' : 'No news briefings matched that keyword or tag.'}
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            {filteredNews.map((item) => (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-2xl border border-[#E4DDD1] bg-white p-6 transition-all hover:border-[#0F3D2E]/40 hover:shadow-sm"
              >
                <div className="space-y-3">
                  {/* Unboxed metadata per Zero-Pill rule */}
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B7C73]">
                    <span className="font-semibold text-[#0F3D2E]">{item.tag}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{item.publishedAt}</span>
                    {item.featured && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-[#C76524]">Featured</span>
                      </>
                    )}
                  </div>

                  <h3 className="text-lg font-semibold leading-snug text-[#11241C]">
                    {lang === 'bn' ? item.titleBn : item.titleEn}
                  </h3>

                  <p className="text-sm leading-relaxed text-[#465A50]">
                    {lang === 'bn' ? item.summaryBn : item.summaryEn}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-[#F0EAE0] space-y-3">
                  {item.keywords.length > 0 && (
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#6B7C73]">
                      {item.keywords.map((kw, idx) => (
                        <React.Fragment key={kw}>
                          {idx > 0 && <span aria-hidden="true">·</span>}
                          <button
                            type="button"
                            onClick={() => setSearchQuery(kw)}
                            className="hover:text-[#0F3D2E] hover:underline"
                          >
                            {kw}
                          </button>
                        </React.Fragment>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectTagInquiry(item.tag)}
                      className="text-xs font-semibold text-[#0F3D2E] hover:text-[#C76524] transition-colors whitespace-nowrap"
                    >
                      {lang === 'bn' ? 'এই বিষয়ে আলোচনা করুন →' : 'Inquire on this briefing →'}
                    </button>

                    {adminToken && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => startEdit(item)}
                          aria-label="Edit briefing"
                          className="p-1 text-slate-500 hover:text-[#11241C]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteNews(item.id)}
                          aria-label="Delete briefing"
                          className="p-1 text-slate-500 hover:text-red-700"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
