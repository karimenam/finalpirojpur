import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Ban,
  Check,
  Compass,
  Copy,
  Lock,
  MapPin,
  Share2,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import type { Language, PirojpurBoardType, PirojpurCommunityPost } from '../types/app';
import { HumanShieldForm } from './HumanShieldForm';

interface PirojpurLandingPageProps {
  lang: Language;
  onToggleLang: (next: Language) => void;
  onBackHome: () => void;
}

const LOST_FOUND_OPTIONS = [
  'Lost Item (হারানো জিনিস)',
  'Found Item (খুঁজে পাওয়া জিনিস)',
  'Lost / Found Document or ID (কাগজপত্র / আইডি)',
  'Lost / Found Mobile or Electronics (মোবাইল / ইলেকট্রনিক্স)',
  'Lost / Found Bag or Personal Belonging (ব্যাগ / ব্যক্তিগত সামগ্রী)',
  'Lost / Found Pet (পোষা প্রাণী)',
];

const RENT_ANYTHING_OPTIONS = [
  'Offer to Rent: Space / Room / Shop (জায়গা / রুম / দোকান ভাড়া)',
  'Offer to Rent: Camera / Studio / Event Gear (ক্যামেরা / ইভেন্ট সামগ্রী)',
  'Offer to Rent: Vehicle / Boat / Transport (গাড়ি / নৌযান / পরিবহন)',
  'Offer to Rent: Tools / Machinery / Electronics (যন্ত্রপাতি / টুলস)',
  'Need to Rent: Looking for Item or Space (ভাড়া নিতে আগ্রহী)',
];

const HAPPY_POST_OPTIONS = [
  'Community Help & Kindness (সামাজিক সাহায্য ও ভালো কাজ)',
  'Academic / Student Achievement (শিক্ষাগত সাফল্য)',
  'Personal / Career Milestone (ব্যক্তিগত বা পেশাগত অর্জন)',
  'Creative / Craft / Local Initiative (সৃজনশীল বা স্থানীয় উদ্যোগ)',
  'Sports / Cultural Win (ক্রীড়া বা সাংস্কৃতিক সাফল্য)',
];

const ADVICE_COMPLAIN_OPTIONS = [
  'Constructive Community Advice (গঠনমূলক পরামর্শ)',
  'Public Service / Utility Feedback (জনসেবা বিষয়ক মতামত)',
  'Local Market / Hygiene Complaint (বাজার বা পরিবেশ সংক্রান্ত অভিযোগ)',
  'Digital Safety / Scam Alert (ডিজিটাল নিরাপত্তা বা প্রতারণা সতর্কতা)',
  'General Non-Political Suggestion (সাধারণ অ-রাজনৈতিক প্রস্তাব)',
];

const FALLBACK_BOARD_POSTS: PirojpurCommunityPost[] = [
  {
    id: 'prj-happy-01',
    boardType: 'happy-post',
    category: 'Community Help & Kindness',
    title: 'Organized Free Eye Checkup & Reading Glasses Distribution for 120 Seniors in Pirojpur Sadar',
    authorName: 'Rashedul Karim',
    area: 'Pirojpur Sadar 8500',
    priceOrReward: '120 Families Helped',
    summary:
      'Together with local youth volunteers, we completed a full-day non-profit eye screening camp and distributed 120 prescription glasses.',
    imageUrl: null,
    createdAt: '2026-12-08',
  },
  {
    id: 'prj-lost-01',
    boardType: 'lost-found',
    category: 'Found Item',
    title: 'Found Black Leather Document Folder Near Pirojpur Launch Ghat',
    authorName: 'Tariqul Islam',
    area: 'Launch Ghat Road, Pirojpur',
    priceOrReward: 'Verify ID to Collect',
    summary:
      'Found a sealed document folder containing university certificates near the riverside terminal at 4:30 PM. Reach out via the desk with your ID details.',
    imageUrl: null,
    createdAt: '2026-12-11',
  },
  {
    id: 'prj-rent-01',
    boardType: 'rent-anything',
    category: 'Offer to Rent: Camera / Studio / Event Gear',
    title: '4K Mirrorless Camera + Wireless Mic Kit Available for Daily Event Rental',
    authorName: 'Mahfuz Studio',
    area: 'Post Office Moor, Pirojpur 8500',
    priceOrReward: '৳1,500 / day',
    summary:
      'Clean creator kit with tripod, 2 batteries, and dual wireless lapel microphones for weddings, documentaries, or YouTube shoots.',
    imageUrl: null,
    createdAt: '2026-12-12',
  },
  {
    id: 'prj-advice-01',
    boardType: 'advice-complain',
    category: 'Constructive Community Advice',
    title: 'Install Solar Street Lights Along Hospital Road Pedestrian Crossing',
    authorName: 'Kamrul Hasan',
    area: 'Sadar Hospital Road, Pirojpur',
    priceOrReward: 'Community Advice',
    summary:
      'Evening visibility near the main clinic turn drops sharply after 7 PM. Adding two solar LED poles would improve pedestrian safety.',
    imageUrl: null,
    createdAt: '2026-12-13',
  },
];

interface SmallWindowProps {
  lang: Language;
  boardType: PirojpurBoardType;
  windowTitleEn: string;
  windowTitleBn: string;
  emptyTextEn: string;
  emptyTextBn: string;
  posts: PirojpurCommunityPost[];
  shareUrl: string;
  copiedPostId: string | null;
  onCopy: (id: string, text: string) => void;
}

const SubmittedFeedWindow: React.FC<SmallWindowProps> = ({
  lang,
  boardType,
  windowTitleEn,
  windowTitleBn,
  emptyTextEn,
  emptyTextBn,
  posts,
  shareUrl,
  copiedPostId,
  onCopy,
}) => {
  const scoped = posts.filter((p) => p.boardType === boardType);

  return (
    <aside className="flex flex-col rounded-xl border border-slate-200 bg-white overflow-hidden h-full max-h-[680px]">
      <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-[#F8F9FA] px-5 py-3.5">
        <div>
          <p className="text-xs font-semibold text-[#0D6E5B]">
            {lang === 'bn' ? 'লাইভ সাবমিশন উইন্ডো' : 'Live Submitted Window'}
          </p>
          <h4 className="text-sm font-semibold text-[#0B1220]">
            {lang === 'bn' ? windowTitleBn : windowTitleEn}
          </h4>
        </div>
        <span className="font-mono text-xs font-semibold text-slate-600 tabular-nums">
          {scoped.length} {scoped.length === 1 ? 'post' : 'posts'}
        </span>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F8F9FA]/50">
        {scoped.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-200 bg-white p-6 text-center text-xs text-slate-500">
            {lang === 'bn' ? emptyTextBn : emptyTextEn}
          </div>
        ) : (
          scoped.map((post) => {
            const shareText = `${post.title} — ${post.summary} (${post.authorName}, ${post.area})`;
            return (
              <article
                key={post.id}
                className="rounded-lg border border-slate-200 bg-white p-4 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <span className="font-medium text-[#0D6E5B] truncate max-w-[70%]">{post.category}</span>
                  <span className="font-mono tabular-nums">{post.createdAt}</span>
                </div>

                {post.imageUrl && (
                  <div className="overflow-hidden rounded-md border border-slate-200 bg-slate-100 h-32">
                    <img
                      src={post.imageUrl}
                      alt={post.title}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}

                <h5 className="text-sm font-semibold leading-snug text-[#0B1220]">{post.title}</h5>
                <p className="text-xs leading-relaxed text-slate-600">{post.summary}</p>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs text-slate-500">
                  <span>
                    <strong className="text-[#0B1220]">{post.authorName}</strong> · {post.area}
                  </span>
                  <span className="font-mono font-semibold text-[#0D6E5B] tabular-nums">
                    {post.priceOrReward}
                  </span>
                </div>

                {boardType === 'happy-post' && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-100">
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 mr-1">
                      <Share2 className="h-3 w-3 text-[#0D6E5B]" />
                      {lang === 'bn' ? 'শেয়ার:' : 'Share:'}
                    </span>
                    <a
                      href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}&quote=${encodeURIComponent(shareText)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded border border-slate-200 bg-[#F8F9FA] px-2 py-1 text-xs font-medium text-[#0B1220] hover:border-[#0D6E5B]"
                    >
                      Facebook
                    </a>
                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded border border-slate-200 bg-[#F8F9FA] px-2 py-1 text-xs font-medium text-[#0B1220] hover:border-[#0D6E5B]"
                    >
                      WhatsApp
                    </a>
                    <a
                      href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded border border-slate-200 bg-[#F8F9FA] px-2 py-1 text-xs font-medium text-[#0B1220] hover:border-[#0D6E5B]"
                    >
                      X
                    </a>
                    <button
                      type="button"
                      onClick={() => onCopy(post.id, `${shareText} — ${shareUrl}`)}
                      className="inline-flex items-center gap-1 rounded border border-slate-200 bg-[#F8F9FA] px-2 py-1 text-xs font-medium text-[#0B1220] hover:border-[#0D6E5B]"
                    >
                      {copiedPostId === post.id ? (
                        <>
                          <Check className="h-3 w-3 text-[#0D6E5B]" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          Copy
                        </>
                      )}
                    </button>
                  </div>
                )}
              </article>
            );
          })
        )}
      </div>
    </aside>
  );
};

export const PirojpurLandingPage: React.FC<PirojpurLandingPageProps> = ({
  lang,
  onToggleLang,
  onBackHome,
}) => {
  const [bannerFailed, setBannerFailed] = useState(false);
  const [boardPosts, setBoardPosts] = useState<PirojpurCommunityPost[]>(FALLBACK_BOARD_POSTS);
  const [copiedPostId, setCopiedPostId] = useState<string | null>(null);

  useEffect(() => {
    const loadBoard = async () => {
      try {
        const res = await fetch('/api/pirojpur-posts', { cache: 'no-store' });
        const contentType = res.headers.get('content-type') || '';
        if (res.ok && contentType.includes('application/json')) {
          const data = (await res.json()) as { posts: PirojpurCommunityPost[] };
          if (Array.isArray(data.posts) && data.posts.length > 0) {
            setBoardPosts(data.posts);
          }
        }
      } catch {
        // retain fallback posts in static hosting
      }
    };
    void loadBoard();
  }, []);

  const handlePostCreated = (post: PirojpurCommunityPost) => {
    setBoardPosts((prev) => [post, ...prev]);
  };

  const handleCopyShare = (id: string, text: string) => {
    void navigator.clipboard?.writeText(text);
    setCopiedPostId(id);
    setTimeout(() => setCopiedPostId(null), 2000);
  };

  const shareUrl = typeof window !== 'undefined' ? window.location.href : 'https://thepirojpur.com/pirojpur';

  return (
    <div className="min-h-screen bg-[#F3F6F4] text-[#0B1220]">
      {/* Distinct Editorial Hero for pirojpur.com/pirojpur */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-[#0B1220] text-white">
        {!bannerFailed ? (
          <img
            src="/src/assets/images/pirojpur_river_sunrise_pure_1797337077115.jpg"
            alt="Emerald river channels and coconut palm groves of Pirojpur at golden sunrise"
            referrerPolicy="no-referrer"
            onError={() => setBannerFailed(true)}
            className="absolute inset-0 h-full w-full object-cover opacity-55"
          />
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B1220]/90 via-[#0B1220]/65 to-[#0B1220]/45" />

        <div className="relative z-10 mx-auto max-w-[1200px] px-6 py-12 md:py-16 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-black/35 px-3.5 py-2 text-xs font-medium text-white backdrop-blur-sm transition-colors hover:bg-black/55 whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {lang === 'bn' ? 'মূল সাইটে ফিরুন (thepirojpur.com)' : 'Back to Main Hub (thepirojpur.com)'}
            </button>

            <div className="inline-flex items-center gap-1 rounded-lg border border-white/20 bg-black/35 p-1 backdrop-blur-sm">
              <button
                type="button"
                onClick={() => onToggleLang('en')}
                className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  lang === 'en' ? 'bg-white text-[#0B1220]' : 'text-white/80 hover:text-white'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => onToggleLang('bn')}
                className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  lang === 'bn' ? 'bg-white text-[#0B1220]' : 'text-white/80 hover:text-white'
                }`}
              >
                বাংলা
              </button>
            </div>
          </div>

          <div className="max-w-3xl space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs text-emerald-300 font-medium">
              <Compass className="h-4 w-4" />
              <span>pirojpur.com/pirojpur</span>
              <span aria-hidden="true">·</span>
              <span>Pirojpur, Bangladesh 8500</span>
            </div>

            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight leading-[1.08]">
              {lang === 'bn'
                ? 'পিরোজপুরিয়ান কমিউনিটি — ৪টি ফর্ম ও ৪টি লাইভ উইন্ডো'
                : 'Pirojurian Adventure — 4 Forms & 4 Live Windows'}
            </h1>

            <p className="text-sm sm:text-base leading-relaxed text-slate-200 max-w-2xl">
              {lang === 'bn'
                ? 'হারানো ও প্রাপ্তি (Lost n Found), যেকোনো কিছু ভাড়া (Rent Anything), আপনার গর্বের অর্জন (Happy Post — সোশ্যাল শেয়ারসহ) এবং পরামর্শ ও অভিযোগ (Advice & Complain) — প্রতিটি ফর্মের পাশেই লাইভ পোস্ট দেখার উইন্ডো রয়েছে।'
                : 'Submit Lost n Found notices, Rent Anything offers, social-shareable Happy Posts, or Advice & Complaints—each paired side by side with its own live submission window.'}
            </p>

            <div className="flex flex-wrap items-center gap-6 pt-1 text-xs text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <Ban className="h-4 w-4 text-amber-300" />
                {lang === 'bn' ? 'রাজনৈতিক আলোচনা সম্পূর্ণ নিষিদ্ধ (আজীবন ব্যান)' : 'Zero Politics · Lifetime Ban for Violations'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                {lang === 'bn' ? 'শুধুমাত্র আসল ও সাধারণ মানুষ' : 'Original Human Users Only'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Lock className="h-4 w-4 text-emerald-400" />
                {lang === 'bn' ? 'সর্বোচ্চ ৬ মাস ডেটা সংরক্ষণ' : '6-Month Data Retention'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-emerald-400" />
                info@thepirojpur.com
              </span>
            </div>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-[1200px] px-6 py-10 space-y-10">
        {/* Strict Non-Political & Original User Rules Charter */}
        <section className="rounded-xl border border-amber-300 bg-amber-50 p-5 md:p-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-3.5 max-w-3xl">
              <ShieldAlert className="h-5 w-5 shrink-0 text-amber-800 mt-0.5" />
              <div className="space-y-1">
                <h2 className="text-sm font-semibold text-amber-950">
                  {lang === 'bn'
                    ? 'কঠোর কমিউনিটি নীতিমালা: অ-রাজনৈতিক পরিবেশ ও আসল ব্যবহারকারী শর্ত'
                    : 'Strict Community Charter: Non-Political Zone & Original General User Rules'}
                </h2>
                <p className="text-xs leading-relaxed text-amber-900">
                  {lang === 'bn'
                    ? 'এই প্ল্যাটফর্মে যেকোনো রাজনৈতিক আলোচনা, দলীয় প্রচারণা বা উসকানিমূলক পোস্ট করলে সাথে সাথে আজীবনের জন্য ব্যান (Lifetime Ban) করা হবে। প্রতিটি ব্যবহারকারীকে অবশ্যই আসল মানুষ ও সাধারণ নীতিমালার অনুসারী হতে হবে।'
                    : 'Political conversation, campaigning, or partisan commentary of any kind is strictly prohibited and results in an immediate lifetime ban. Every participant must be an original human user adhering to general community rules and 6-month privacy standards.'}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 text-xs font-semibold text-amber-950 shrink-0">
              <a href="#pirojpur-form-1" className="rounded-md border border-amber-300 bg-white px-3 py-1.5 hover:bg-amber-100">
                01. Lost n Found
              </a>
              <a href="#pirojpur-form-2" className="rounded-md border border-amber-300 bg-white px-3 py-1.5 hover:bg-amber-100">
                02. Rent Anything
              </a>
              <a href="#pirojpur-form-3" className="rounded-md border border-amber-300 bg-white px-3 py-1.5 hover:bg-amber-100">
                03. Happy Post
              </a>
              <a href="#pirojpur-form-4" className="rounded-md border border-amber-300 bg-white px-3 py-1.5 hover:bg-amber-100">
                04. Advice & Complain
              </a>
            </div>
          </div>
        </section>

        {/* 4 Paired Sections: Form + Small Submitted Window Side-by-Side */}
        <div className="space-y-10">
          {/* Pair 1: Lost n Found */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7">
              <HumanShieldForm
                lang={lang}
                formId="pirojpur-form-1"
                formType="Form 01 · Lost n Found"
                titleEn="01. Lost n Found"
                titleBn="০১. হারানো ও প্রাপ্তি (Lost n Found)"
                subtitleEn="Report a lost belonging or a found item anywhere in Pirojpur so its rightful owner can recover it safely."
                subtitleBn="পিরোজপুরের যেকোনো এলাকায় হারানো বা খুঁজে পাওয়া জিনিসের তথ্য দিন।"
                serviceOptions={LOST_FOUND_OPTIONS}
                selectedService={LOST_FOUND_OPTIONS[0]}
                dropdownLabelEn="Lost or Found Category *"
                dropdownLabelBn="হারানো বা প্রাপ্তির ধরন *"
                pirojpurBoardType="lost-found"
                titlePlaceholderEn="e.g., Lost Blue Backpack Near Sadar Hospital"
                titlePlaceholderBn="যেমন: সদর হাসপাতালের পাশে নীল ব্যাগ হারিয়েছে"
                metaPlaceholderEn="e.g., Reward Offered / Verify ID"
                metaPlaceholderBn="যেমন: সন্ধানদাতাকে পুরস্কার / আইডি যাচাই"
                requireCommunityRules
                compact
                onBoardPostCreated={handlePostCreated}
              />
            </div>
            <div className="lg:col-span-5">
              <SubmittedFeedWindow
                lang={lang}
                boardType="lost-found"
                windowTitleEn="Lost n Found Feed"
                windowTitleBn="হারানো ও প্রাপ্তি তালিকা"
                emptyTextEn="No Lost n Found notices posted yet."
                emptyTextBn="এখনো কোনো হারানো বা প্রাপ্তির পোস্ট নেই।"
                posts={boardPosts}
                shareUrl={shareUrl}
                copiedPostId={copiedPostId}
                onCopy={handleCopyShare}
              />
            </div>
          </section>

          {/* Pair 2: Rent Anything */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start pt-4 border-t border-slate-200">
            <div className="lg:col-span-7">
              <HumanShieldForm
                lang={lang}
                formId="pirojpur-form-2"
                formType="Form 02 · Rent Anything"
                titleEn="02. Rent Anything"
                titleBn="০২. যেকোনো কিছু ভাড়া দিন বা নিন (Rent Anything)"
                subtitleEn="Offer or request equipment, cameras, transport, workspace, tools, or event items for short-term rent."
                subtitleBn="ক্যামেরা, যন্ত্রপাতি, গাড়ি, অফিস স্পেস বা ইভেন্ট সামগ্রী ভাড়া দিন বা নিন।"
                serviceOptions={RENT_ANYTHING_OPTIONS}
                selectedService={RENT_ANYTHING_OPTIONS[0]}
                dropdownLabelEn="Rental Category *"
                dropdownLabelBn="ভাড়ার ধরন *"
                pirojpurBoardType="rent-anything"
                titlePlaceholderEn="e.g., DSLR Camera + Tripod for Weekend Event"
                titlePlaceholderBn="যেমন: অনুষ্ঠানের জন্য DSLR ক্যামেরা ভাড়া"
                metaPlaceholderEn="e.g., ৳1,500 / day or Monthly Budget"
                metaPlaceholderBn="যেমন: ৳১,৫০০ / দিন বা মাসিক বাজেট"
                requireCommunityRules
                compact
                onBoardPostCreated={handlePostCreated}
              />
            </div>
            <div className="lg:col-span-5">
              <SubmittedFeedWindow
                lang={lang}
                boardType="rent-anything"
                windowTitleEn="Rent Anything Listings"
                windowTitleBn="ভাড়া বিজ্ঞপ্তির তালিকা"
                emptyTextEn="No rental listings posted yet."
                emptyTextBn="এখনো কোনো ভাড়া বিজ্ঞপ্তি নেই।"
                posts={boardPosts}
                shareUrl={shareUrl}
                copiedPostId={copiedPostId}
                onCopy={handleCopyShare}
              />
            </div>
          </section>

          {/* Pair 3: Happy Post (Social Shareable) */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start pt-4 border-t border-slate-200">
            <div className="lg:col-span-7">
              <HumanShieldForm
                lang={lang}
                formId="pirojpur-form-3"
                formType="Form 03 · Happy Post (Social Shareable)"
                titleEn="03. Happy Post — Share What You Proudly Did"
                titleBn="০৩. হ্যাপি পোস্ট — গর্বের কাজ সবার সাথে শেয়ার করুন"
                subtitleEn="Post anything you proudly accomplished—community help, academic wins, creative launches, or acts of kindness—and share to social media."
                subtitleBn="আপনার গর্বের অর্জন, সামাজিক সাহায্য বা ভালো কাজের গল্প পোস্ট করে সোশ্যাল মিডিয়ায় শেয়ার করুন।"
                serviceOptions={HAPPY_POST_OPTIONS}
                selectedService={HAPPY_POST_OPTIONS[0]}
                dropdownLabelEn="Achievement Category *"
                dropdownLabelBn="অর্জনের ধরন *"
                pirojpurBoardType="happy-post"
                titlePlaceholderEn="e.g., Planted 50 Coconut Trees Along Our Canal Road"
                titlePlaceholderBn="যেমন: এলাকার খালপাড়ে ৫০টি নারকেল গাছ রোপণ"
                metaPlaceholderEn="e.g., 50 Trees Planted · Team Effort"
                metaPlaceholderBn="যেমন: ৫০টি গাছ রোপণ · সম্মিলিত উদ্যোগ"
                requireCommunityRules
                compact
                onBoardPostCreated={handlePostCreated}
              />
            </div>
            <div className="lg:col-span-5">
              <SubmittedFeedWindow
                lang={lang}
                boardType="happy-post"
                windowTitleEn="Happy Posts (Share to Social Media)"
                windowTitleBn="হ্যাপি পোস্টসমূহ (সোশ্যাল শেয়ার)"
                emptyTextEn="No Happy Posts shared yet. Be the first!"
                emptyTextBn="এখনো কোনো হ্যাপি পোস্ট নেই।"
                posts={boardPosts}
                shareUrl={shareUrl}
                copiedPostId={copiedPostId}
                onCopy={handleCopyShare}
              />
            </div>
          </section>

          {/* Pair 4: Advice & Complain */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start pt-4 border-t border-slate-200">
            <div className="lg:col-span-7">
              <HumanShieldForm
                lang={lang}
                formId="pirojpur-form-4"
                formType="Form 04 · Advice & Complain"
                titleEn="04. Advice & Complain"
                titleBn="০৪. পরামর্শ ও অভিযোগ (Advice & Complain)"
                subtitleEn="Submit constructive advice, local feedback, or a formal non-political complaint safely under our 6-month privacy rule."
                subtitleBn="অ-রাজনৈতিক গঠনমূলক পরামর্শ, মতামত বা আনুষ্ঠানিক অভিযোগ গোপনীয়তার সাথে পাঠান।"
                serviceOptions={ADVICE_COMPLAIN_OPTIONS}
                selectedService={ADVICE_COMPLAIN_OPTIONS[0]}
                dropdownLabelEn="Advice or Complaint Type *"
                dropdownLabelBn="পরামর্শ বা অভিযোগের ধরন *"
                pirojpurBoardType="advice-complain"
                titlePlaceholderEn="e.g., Street Light Needed Near School Crossing"
                titlePlaceholderBn="যেমন: স্কুলের মোড়ে স্ট্রিট লাইট স্থাপনের পরামর্শ"
                metaPlaceholderEn="e.g., Community Advice / Public Feedback"
                metaPlaceholderBn="যেমন: নাগরিক পরামর্শ / মতামত"
                requireCommunityRules
                compact
                onBoardPostCreated={handlePostCreated}
              />
            </div>
            <div className="lg:col-span-5">
              <SubmittedFeedWindow
                lang={lang}
                boardType="advice-complain"
                windowTitleEn="Advice & Complain Feed"
                windowTitleBn="পরামর্শ ও অভিযোগ তালিকা"
                emptyTextEn="No advice or complaints posted yet."
                emptyTextBn="এখনো কোনো পরামর্শ বা অভিযোগ জমা হয়নি।"
                posts={boardPosts}
                shareUrl={shareUrl}
                copiedPostId={copiedPostId}
                onCopy={handleCopyShare}
              />
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};
