import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Check,
  Compass,
  Lock,
  Mail,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import { CurrentNewsSection } from './components/CurrentNewsSection';
import { DigitalGardenGraph } from './components/DigitalGardenGraph';
import { Header } from './components/Header';
import { HolographicNetworkGlobe } from './components/HolographicNetworkGlobe';
import { HumanShieldForm } from './components/HumanShieldForm';
import { PirojpurLandingPage } from './components/PirojpurLandingPage';
import { ServicesPricingSection } from './components/ServicesPricingSection';
import {
  ALL_SERVICE_OPTIONS,
  CERTIFICATES,
  CORE_TOOLKIT,
  ENGINEERING_STACK,
  VERIFIED_TESTIMONIALS,
} from './data/catalog';
import type { Language, PublicTestimonial } from './types/app';

function resolveRoute(pathname: string): '/' | '/pirojpur' {
  return pathname.toLowerCase().startsWith('/pirojpur') ? '/pirojpur' : '/';
}

export default function App() {
  const [lang, setLang] = useState<Language>('en');
  const [route, setRoute] = useState<'/' | '/pirojpur'>(() => resolveRoute(window.location.pathname));
  const [selectedService, setSelectedService] = useState<string>(ALL_SERVICE_OPTIONS[0]);
  const [testimonials, setTestimonials] = useState<PublicTestimonial[]>(VERIFIED_TESTIMONIALS);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  useEffect(() => {
    const onPopState = () => {
      setRoute(resolveRoute(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    const loadTestimonials = async () => {
      try {
        const res = await fetch('/api/testimonials', { cache: 'no-store' });
        const contentType = res.headers.get('content-type') || '';
        if (res.ok && contentType.includes('application/json')) {
          const data = (await res.json()) as { testimonials: PublicTestimonial[] };
          if (Array.isArray(data.testimonials) && data.testimonials.length > 0) {
            setTestimonials([...data.testimonials, ...VERIFIED_TESTIMONIALS]);
          }
        }
      } catch {
        // retain curated verified testimonials
      }
    };
    void loadTestimonials();
  }, []);

  const navigate = useCallback((targetPath: '/' | '/pirojpur', anchor?: string) => {
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
      setRoute(targetPath);
    }
    if (anchor) {
      setTimeout(() => {
        const el = document.querySelector(anchor);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const jumpToFormWithService = useCallback(
    (serviceLabel: string) => {
      setSelectedService(serviceLabel);
      if (route !== '/') {
        navigate('/', '#contact-form');
        return;
      }
      const el = document.getElementById('contact-form');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    },
    [route, navigate]
  );

  return (
    <div className="min-h-screen bg-[#FBF8F3] text-[#11241C]">
      <Header
        lang={lang}
        route={route}
        onNavigate={navigate}
        onRequestQuote={() => jumpToFormWithService('Business Planning & Brand Building Strategy')}
      />

      {route === '/pirojpur' ? (
        <PirojpurLandingPage
          lang={lang}
          onToggleLang={setLang}
          onBackHome={() => navigate('/')}
        />
      ) : (
        <main>
          {/* Digital Garden Hero: Soft Forest Green to Warm Sunrise Orange Gradient */}
          <section className="relative overflow-hidden border-b border-[#E4DDD1] bg-gradient-to-br from-[#0F3D2E] via-[#1B553E] to-[#D4732A] text-white">
            <div className="mx-auto max-w-[1200px] px-6 pt-6 pb-14 md:pb-16 space-y-8">
              {/* Hero Utility Strip: Domain & Bilingual Switcher */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-4">
                <div className="flex flex-wrap items-center gap-2 text-xs text-white/85">
                  <span className="font-semibold text-white">thepirojpur.com</span>
                  <span aria-hidden="true">·</span>
                  <span>Pirojpur, Bangladesh 8500</span>
                  <span aria-hidden="true">·</span>
                  <span>info@thepirojpur.com</span>
                </div>

                <div
                  role="group"
                  aria-label="Language toggle"
                  className="inline-flex items-center gap-1 rounded-xl border border-white/25 bg-black/20 p-1 backdrop-blur-sm"
                >
                  <button
                    type="button"
                    onClick={() => setLang('en')}
                    className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      lang === 'en' ? 'bg-white text-[#0F3D2E]' : 'text-white/85 hover:text-white'
                    }`}
                  >
                    English
                  </button>
                  <button
                    type="button"
                    onClick={() => setLang('bn')}
                    className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      lang === 'bn' ? 'bg-white text-[#0F3D2E]' : 'text-white/85 hover:text-white'
                    }`}
                  >
                    বাংলা
                  </button>
                </div>
              </div>

              {/* Balanced 2-Column Hero Split */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
                <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
                  <div className="space-y-4">
                    <p className="text-xs font-semibold text-[#FDE68A]">
                      {lang === 'bn'
                        ? 'স্পেশালিস্ট · ইউনিক বিজনেস প্ল্যানার ও ব্র্যান্ড বিল্ডিং'
                        : 'Specialist — Unique Business Planner & Brand Building'}
                    </p>

                    <h1
                      className="font-display font-bold tracking-tight text-white leading-[1.08]"
                      style={{ fontSize: 'clamp(2.25rem, 4vw, 3.45rem)' }}
                    >
                      {lang === 'bn'
                        ? 'টেকসই ডিজিটাল প্রবৃদ্ধি: প্রকৃতি, ডেটা ও নিরাপদ AI'
                        : 'Cultivating Sustainable Growth Where Data Meets Nature'}
                    </h1>

                    <p className="text-sm sm:text-base leading-relaxed text-white/90 max-w-xl">
                      {lang === 'bn'
                        ? 'উজ্জ্বল বীজ থেকে বৃক্ষ-সদৃশ অ্যানালিটিক্স—সঠিক কীওয়ার্ড, ব্যাকলিংক, হেলথ-টেক AI ও অটোমেশনের মাধ্যমে আপনার ব্র্যান্ডকে প্রাকৃতিকভাবে বড় করে তুলুন।'
                        : 'Like glowing seeds growing into living analytics canopies—we nurture your brand with clinical Health-Tech AI, AEO keywords, authoritative backlinks, and human-backed automation.'}
                    </p>
                  </div>

                  {/* Reserved Main Hero Highlight: Pirojurian – Click for Exciting Adventure */}
                  <div className="space-y-4">
                    <a
                      href="/pirojpur"
                      onClick={(e) => {
                        e.preventDefault();
                        navigate('/pirojpur');
                      }}
                      className="group block rounded-2xl border border-white/25 bg-black/25 p-5 text-white backdrop-blur-md transition-colors hover:bg-black/40"
                    >
                      <div className="flex items-center justify-between gap-4">
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-2 text-xs font-medium text-[#FDE68A]">
                            <Compass className="h-4 w-4" />
                            <span>pirojpur.com/pirojpur</span>
                          </div>
                          <p className="font-display text-lg sm:text-xl font-semibold tracking-tight">
                            {lang === 'bn'
                              ? 'Pirojurian – রোমাঞ্চকর ডিজিটাল অ্যাডভেঞ্চারের জন্য ক্লিক করুন'
                              : 'Pirojurian – Click for Exciting Adventure'}
                          </p>
                          <p className="text-xs text-white/80">
                            {lang === 'bn'
                              ? 'Lost n Found, Rent Anything, Happy Post ও Advice/Complain — ৪টি ফর্ম ও ৪টি লাইভ উইন্ডো'
                              : 'Lost n Found · Rent Anything · Happy Post (Social Share) · Advice & Complain — Non-Political Zone'}
                          </p>
                        </div>
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F59E0B] text-[#0F3D2E] transition-transform group-hover:translate-x-0.5">
                          <ArrowRight className="h-5 w-5" />
                        </span>
                      </div>
                    </a>

                    <div className="flex flex-wrap items-center gap-4">
                      <button
                        type="button"
                        onClick={() => jumpToFormWithService('Business Planning & Brand Building Strategy')}
                        className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-[#0F3D2E] transition-colors hover:bg-[#FBF8F3] whitespace-nowrap shrink-0"
                      >
                        {lang === 'bn' ? 'প্রজেক্ট শুরু করুন' : 'Plant Your Strategy'}
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                      <a
                        href="#services-pricing"
                        onClick={(e) => {
                          e.preventDefault();
                          navigate('/', '#services-pricing');
                        }}
                        className="text-xs font-semibold text-white/90 hover:text-white underline-offset-4 hover:underline whitespace-nowrap"
                      >
                        {lang === 'bn' ? 'সকল প্যাকেজ ও মূল্য দেখুন' : 'Explore Services & BDT Pricing'}
                      </a>
                    </div>
                  </div>
                </div>

                {/* Right Column: 8K Digital Garden Concept Artwork */}
                <div className="lg:col-span-6">
                  <div className="relative h-full min-h-[320px] overflow-hidden rounded-2xl border border-white/25 bg-[#0F3D2E] shadow-lg">
                    {!heroImgFailed ? (
                      <img
                        src="/src/assets/images/digital_garden_analytics_hero_1797336552829.jpg"
                        alt="Digital garden where glowing seeds grow into tree-shaped analytics graphs with leaves as keywords and roots as backlinks"
                        referrerPolicy="no-referrer"
                        onError={() => setHeroImgFailed(true)}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full min-h-[320px] items-center justify-center bg-gradient-to-br from-[#0F3D2E] to-[#D4732A] p-8 text-center text-sm font-medium text-white">
                        EK’s info & Tech · Digital Garden Growth Engine
                      </div>
                    )}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-5 text-white">
                      <p className="text-xs text-white/90">
                        {lang === 'bn'
                          ? 'উজ্জ্বল বীজ: স্ট্র্যাটেজি · পাতা: কীওয়ার্ড ও AEO · শিকড়: ব্যাকলিংক ও প্রাইভেট ডেটা'
                          : 'Glowing Seeds: Strategy · Canopy Leaves: Keywords & AEO · Roots: Backlinks & Private AI'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Interactive Digital Garden Graph + 4-Column Trust Strip */}
          <section className="border-b border-[#E4DDD1] bg-[#F3F7F4] py-12">
            <div className="mx-auto max-w-[1200px] px-6 space-y-6">
              <DigitalGardenGraph lang={lang} onSelectService={jumpToFormWithService} />

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="rounded-2xl border border-[#E4DDD1] bg-white p-4 space-y-1">
                  <p className="font-mono text-sm font-semibold text-[#0F3D2E] tabular-nums">6 Months Max</p>
                  <p className="text-xs text-[#465A50]">
                    {lang === 'bn'
                      ? 'কঠোর গোপনীয়তা ও ফিক্সড-টার্ম চুক্তি সীমা'
                      : 'Strict data retention cap & fixed-term contract rule'}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#E4DDD1] bg-white p-4 space-y-1">
                  <p className="font-mono text-sm font-semibold text-[#0F3D2E] tabular-nums">Human-Only Gate</p>
                  <p className="text-xs text-[#465A50]">
                    {lang === 'bn'
                      ? 'AI এজেন্ট, বট ও স্ক্র্যাপার সম্পূর্ণভাবে ব্লকড'
                      : 'AI agents, scrapers & automated bots blocked on forms'}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#E4DDD1] bg-white p-4 space-y-1">
                  <p className="font-mono text-sm font-semibold text-[#C76524] tabular-nums">8 Certifications</p>
                  <p className="text-xs text-[#465A50]">
                    {lang === 'bn'
                      ? 'Google, Helsinki, DeepLearning.AI, Ahrefs, Claude'
                      : 'Verified Google, Helsinki, DeepLearning, Ahrefs & Claude'}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#E4DDD1] bg-white p-4 space-y-1">
                  <p className="font-mono text-sm font-semibold text-[#0F3D2E] tabular-nums">Cloudflare + GitHub</p>
                  <p className="text-xs text-[#465A50]">
                    {lang === 'bn'
                      ? 'অটো GitHub সিঙ্ক ও Cloudflare প্রোটেকশন রেডি'
                      : 'Automated GitHub CI/CD & Cloudflare security headers'}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Current News Section (Directly After Hero/Garden, Admin-Updatable with Keywords & Tags) */}
          <CurrentNewsSection
            lang={lang}
            onSelectTagInquiry={(tag) => {
              const lower = tag.toLowerCase();
              if (lower.includes('health') || lower.includes('ai')) {
                jumpToFormWithService('Health-Tech: Clinical AI Training & RLHF Annotation');
              } else if (lower.includes('automation') || lower.includes('seo')) {
                jumpToFormWithService('Custom n8n Workflows, OpenAI/Claude & GA4/GTM Pipeline');
              } else if (lower.includes('pirojpur')) {
                navigate('/pirojpur');
              } else {
                jumpToFormWithService('Business Planning & Brand Building Strategy');
              }
            }}
          />

          {/* Specialized Core Toolkit & Health-Tech AI + Engineering Stack + Certificates */}
          <section id="toolkit" className="border-b border-[#E4DDD1] bg-white py-16 md:py-20">
            <div className="mx-auto max-w-[1200px] px-6 space-y-14">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
                <div className="lg:col-span-7 flex flex-col justify-between space-y-5">
                  <div className="space-y-3">
                    <p className="text-xs font-semibold text-[#C76524]">
                      {lang === 'bn' ? 'স্পেশালাইজড কোর টুলকিট ও হেলথ-টেক' : 'Specialized Core Toolkit & Health-Tech'}
                    </p>
                    <h2 className="text-2xl md:text-4xl font-semibold tracking-tight text-[#11241C]">
                      {lang === 'bn'
                        ? 'হেলথ-টেক ও প্রাইভেট এন্টারপ্রাইজের জন্য সুরক্ষিত AI অবকাঠামো'
                        : 'Cultivating Secure Health-Tech & Private AI Ecosystems'}
                    </h2>
                    <p className="text-sm md:text-base leading-relaxed text-[#465A50]">
                      {lang === 'bn'
                        ? 'আমরা টেক এন্টারপ্রাইজগুলোকে আরও নিখুঁত মডেল তৈরি করতে এবং হেলথকেয়ার ব্র্যান্ডগুলোকে নিরাপদ AI গ্রহণে সহায়তা করি। চলুন হেলথ-টেকের ভবিষ্যৎ একসাথে গড়ি।'
                        : 'We help tech enterprises train better models and assist healthcare brands in adopting secure AI. Let’s connect to build the future of Health-Tech.'}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    {CORE_TOOLKIT.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-2xl border border-[#E4DDD1] bg-[#FBF8F3] p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
                      >
                        <div className="space-y-1.5">
                          <h3 className="text-base font-semibold text-[#11241C]">
                            {item.index}. {lang === 'bn' ? item.titleBn : item.titleEn}
                          </h3>
                          <p className="text-xs leading-relaxed text-[#465A50]">
                            {lang === 'bn' ? item.descriptionBn : item.descriptionEn}
                          </p>
                          <p className="text-xs text-[#6B7C73]">
                            {(lang === 'bn' ? item.highlightsBn : item.highlightsEn).join(' · ')}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            jumpToFormWithService(
                              item.id === 'ai-training-annotation'
                                ? 'Health-Tech: Clinical AI Training & RLHF Annotation'
                                : item.id === 'ai-infrastructure'
                                ? 'Health-Tech: Local LLM & Private AI Infrastructure'
                                : 'Data Analytics, Medical SEO, AEO & Graphic Design'
                            )
                          }
                          className="self-start sm:self-center rounded-xl border border-[#D8CFC0] bg-white px-3.5 py-2 text-xs font-semibold text-[#11241C] hover:border-[#0F3D2E] hover:text-[#0F3D2E] whitespace-nowrap shrink-0"
                        >
                          {lang === 'bn' ? 'আবেদন করুন' : 'Inquire'}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-5">
                  <HolographicNetworkGlobe lang={lang} />
                </div>
              </div>

              {/* Technical Engineering Stack */}
              <div className="space-y-6 pt-6 border-t border-[#E4DDD1]">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <p className="text-xs font-semibold text-[#C76524]">
                      {lang === 'bn' ? 'ইঞ্জিনিয়ারিং ও গ্রোথ স্ট্যাক' : 'Technical Automation & Growth Stack'}
                    </p>
                    <h3 className="text-xl md:text-2xl font-semibold text-[#11241C]">
                      {lang === 'bn'
                        ? 'n8n, OpenAI/Claude, AEO, GA4+GTM, অ্যাডস ও শর্ট-ফর্ম ভিডিও'
                        : 'Custom n8n, LLM Logic, AEO, GA4 + GTM & Performance Media'}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => jumpToFormWithService('Custom n8n Workflows, OpenAI/Claude & GA4/GTM Pipeline')}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F3D2E] hover:text-[#C76524] transition-colors whitespace-nowrap shrink-0"
                  >
                    {lang === 'bn' ? 'কাস্টম পাইপলাইন বুক করুন →' : 'Request Custom Engineering →'}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {ENGINEERING_STACK.map((stack) => (
                    <div key={stack.index} className="rounded-2xl border border-[#E4DDD1] bg-[#FBF8F3] p-5 space-y-2.5">
                      <p className="font-mono text-xs text-[#C76524] tabular-nums">{stack.index}.</p>
                      <h4 className="text-base font-semibold text-[#11241C]">
                        {lang === 'bn' ? stack.titleBn : stack.titleEn}
                      </h4>
                      <p className="text-xs leading-relaxed text-[#465A50]">
                        {lang === 'bn' ? stack.detailBn : stack.detailEn}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Verified Certifications */}
              <div className="space-y-5 pt-6 border-t border-[#E4DDD1]">
                <div className="flex items-center gap-2">
                  <Award className="h-5 w-5 text-[#0F3D2E]" />
                  <h3 className="text-xl font-semibold text-[#11241C]">
                    {lang === 'bn' ? 'স্বীকৃত সার্টিফিকেট ও যোগ্যতা' : 'Verified Credentials & Certifications'}
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {CERTIFICATES.map((cert) => (
                    <div key={cert.name} className="rounded-2xl border border-[#E4DDD1] bg-[#FBF8F3] p-4 space-y-1">
                      <p className="text-sm font-semibold text-[#11241C]">{cert.name}</p>
                      <p className="text-xs text-[#6B7C73]">
                        {cert.issuer} <span aria-hidden="true">·</span> {cert.area}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Automation, VA & Package Pricing Catalog */}
          <ServicesPricingSection lang={lang} onSelectService={jumpToFormWithService} />

          {/* Trust, 6-Month Strict Confidentiality & Attributable Testimonials */}
          <section id="trust-testimonials" className="border-b border-[#E4DDD1] bg-white py-16 md:py-20">
            <div className="mx-auto max-w-[1200px] px-6 space-y-12">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-5 space-y-4">
                  <p className="text-xs font-semibold text-[#C76524]">
                    {lang === 'bn' ? 'গোপনীয়তা, বিশ্বাসযোগ্যতা ও টেস্টিমোনিয়াল' : 'Privacy Rules & Client Trust'}
                  </p>
                  <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-[#11241C]">
                    {lang === 'bn'
                      ? 'সর্বোচ্চ ৬ মাস ডেটা সংরক্ষণ ও জিরো-শেয়ারিং নীতি'
                      : 'Strict 6-Month Retention & Zero Third-Party Disclosure'}
                  </h2>
                  <p className="text-sm leading-relaxed text-[#465A50]">
                    {lang === 'bn'
                      ? 'আমাদের কঠোর প্রাইভেসি ও গোপনীয়তা নীতি অনুযায়ী ক্লায়েন্টের কোনো তথ্য বা ডকুমেন্ট ৬ মাসের বেশি সংরক্ষণ করা হয় না এবং কোনো তৃতীয় পক্ষের কাছে হস্তান্তর করা হয় না। আপনার যদি কোনো বিশ্বাসযোগ্যতা সংক্রান্ত প্রশ্ন বা টেস্টিমোনিয়াল থাকে, নিচের ফর্মটি পূরণ করুন।'
                      : 'We operate under strict privacy and confidentiality rules: client files and records are retained for a maximum of 6 months and never passed to external parties. If you have any trust questions or wish to submit a testimonial, please fill the form below with your requirement.'}
                  </p>

                  <div className="space-y-2.5 pt-2 text-xs text-[#2E4239]">
                    <div className="flex items-start gap-2">
                      <Lock className="h-4 w-4 shrink-0 text-[#0F3D2E] mt-0.5" />
                      <span>Automated 180-day purge schedule on stored inquiry records and uploads</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <ShieldCheck className="h-4 w-4 shrink-0 text-[#0F3D2E] mt-0.5" />
                      <span>Short-term fixed contractual engagements (max 6 months)</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <Check className="h-4 w-4 shrink-0 text-[#0F3D2E] mt-0.5" />
                      <span>Human-only encrypted submission gate blocking AI agents and bots</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => jumpToFormWithService('Testimonial / Trust & Confidentiality Verification')}
                    className="mt-2 inline-flex items-center gap-2 rounded-xl bg-[#0F3D2E] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#17513D] whitespace-nowrap"
                  >
                    {lang === 'bn' ? 'ট্রাস্ট বা টেস্টিমোনিয়াল ফর্ম পূরণ করুন' : 'Submit Trust Query or Testimonial'}
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="lg:col-span-7 grid grid-cols-1 gap-5">
                  {testimonials.map((t) => (
                    <article key={t.id} className="rounded-2xl border border-[#E4DDD1] bg-[#FBF8F3] p-6 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B7C73]">
                        <span className="font-semibold text-[#0F3D2E]">{t.service}</span>
                        <span className="font-mono tabular-nums">{t.createdAt}</span>
                      </div>
                      <p className="text-sm leading-relaxed text-[#11241C]">“{t.message}”</p>
                      <div className="pt-2 border-t border-[#E4DDD1] text-xs text-[#465A50]">
                        <span className="font-semibold text-[#11241C]">{t.name}</span>
                        <span aria-hidden="true"> · </span>
                        <span>
                          {t.roleTitle}, {t.organization}
                        </span>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Main Contact & All-Services Intake Form */}
          <section className="bg-[#F3F7F4] py-16 md:py-20">
            <div className="mx-auto max-w-[1200px] px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <div className="lg:col-span-5 space-y-6">
                <div className="space-y-3">
                  <p className="text-xs font-semibold text-[#C76524]">
                    {lang === 'bn' ? 'সরাসরি যোগাযোগ ও ইনকোয়ারি' : 'Direct Consultation & Service Intake'}
                  </p>
                  <h2 className="text-2xl md:text-4xl font-semibold tracking-tight text-[#11241C]">
                    {lang === 'bn'
                      ? 'আপনার ব্র্যান্ড, AI বা অটোমেশন প্রজেক্ট শুরু করুন'
                      : 'Connect with EK’s info & Tech'}
                  </h2>
                  <p className="text-sm leading-relaxed text-[#465A50]">
                    {lang === 'bn'
                      ? 'যেকোনো সার্ভিস, প্যাকেজ, ৬ মাসের ফিক্সড চুক্তি বা টেস্টিমোনিয়ালের জন্য ডানপাশের ফর্মটি পূরণ করুন। শুধুমাত্র প্রকৃত মানুষ যাচাইয়ের মাধ্যমেই আবেদন জমা দেওয়া যায়।'
                      : 'Every service, offer, package, and trust inquiry routes directly here. Attach project briefs in DOC, JPEG, PNG, or PDF format with human-only protection.'}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#E4DDD1] bg-white p-6 space-y-4 text-sm">
                  <div className="flex items-start gap-3">
                    <Mail className="h-4 w-4 text-[#0F3D2E] mt-1 shrink-0" />
                    <div>
                      <p className="text-xs text-[#6B7C73]">Official Email</p>
                      <a href="mailto:info@thepirojpur.com" className="font-semibold text-[#11241C] hover:text-[#0F3D2E]">
                        info@thepirojpur.com
                      </a>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MapPin className="h-4 w-4 text-[#0F3D2E] mt-1 shrink-0" />
                    <div>
                      <p className="text-xs text-[#6B7C73]">Regional Headquarters</p>
                      <p className="font-semibold text-[#11241C]">Pirojpur, Bangladesh 8500</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Compass className="h-4 w-4 text-[#C76524] mt-1 shrink-0" />
                    <div>
                      <p className="text-xs text-[#6B7C73]">Regional Sub-Portal</p>
                      <a
                        href="/pirojpur"
                        onClick={(e) => {
                          e.preventDefault();
                          navigate('/pirojpur');
                        }}
                        className="font-semibold text-[#0F3D2E] hover:text-[#C76524] transition-colors"
                      >
                        pirojpur.com/pirojpur (4 Forms & 4 Windows) →
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7">
                <HumanShieldForm
                  lang={lang}
                  formId="contact-form"
                  formType="Primary Services & Confidentiality Intake"
                  titleEn="Request Service, Package, or Trust Review"
                  titleBn="সার্ভিস, প্যাকেজ বা ট্রাস্ট রিভিউ আবেদন"
                  subtitleEn="Select any capability from the dropdown, optionally attach DOC/JPEG/PNG/PDF files, and complete the human-only verification."
                  subtitleBn="ড্রপডাউন থেকে সার্ভিস নির্বাচন করুন, প্রয়োজনে DOC/JPEG/PNG/PDF যুক্ত করুন এবং মানুষ যাচাই সম্পন্ন করুন।"
                  selectedService={selectedService}
                />
              </div>
            </div>
          </section>
        </main>
      )}

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-[#E4DDD1] bg-[#FBF8F3] py-10">
        <div className="mx-auto max-w-[1200px] px-6 flex flex-col gap-6 md:flex-row md:items-center md:justify-between text-xs text-[#6B7C73]">
          <div className="space-y-1">
            <p className="font-display text-sm font-bold text-[#0F3D2E]">EK’s info & Tech</p>
            <p>
              Specialist – Unique Business Planner & Brand Building <span aria-hidden="true">·</span> Pirojpur, Bangladesh 8500 <span aria-hidden="true">·</span> info@thepirojpur.com
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                navigate('/');
              }}
              className="hover:text-[#0F3D2E]"
            >
              thepirojpur.com
            </a>
            <span aria-hidden="true">·</span>
            <a
              href="/pirojpur"
              onClick={(e) => {
                e.preventDefault();
                navigate('/pirojpur');
              }}
              className="text-[#0F3D2E] font-medium hover:text-[#C76524]"
            >
              pirojpur.com/pirojpur
            </a>
            <span aria-hidden="true">·</span>
            <span>Strict 6-Month Data Retention Policy</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
