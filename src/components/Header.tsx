import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { Language } from '../types/app';

interface HeaderProps {
  lang: Language;
  route: '/' | '/pirojpur';
  onNavigate: (path: '/' | '/pirojpur', anchor?: string) => void;
  onRequestQuote: () => void;
}

export const Header: React.FC<HeaderProps> = ({ lang, route, onNavigate, onRequestQuote }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: Array<{ labelEn: string; labelBn: string; path: '/' | '/pirojpur'; anchor?: string }> = [
    { labelEn: 'News', labelBn: 'সংবাদ', path: '/', anchor: '#current-news' },
    { labelEn: 'Health-Tech', labelBn: 'হেলথ-টেক', path: '/', anchor: '#toolkit' },
    { labelEn: 'Growth & VA', labelBn: 'অটোমেশন ও VA', path: '/', anchor: '#services-pricing' },
    { labelEn: 'Pirojurian', labelBn: 'পিরোজপুরিয়ান', path: '/pirojpur' },
    { labelEn: 'Trust', labelBn: 'বিশ্বাস ও নীতি', path: '/', anchor: '#trust-testimonials' },
  ];

  const handleLinkClick = (item: { path: '/' | '/pirojpur'; anchor?: string }) => {
    setMobileOpen(false);
    onNavigate(item.path, item.anchor);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E4DDD1] bg-[#FBF8F3]/92 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-6 py-3.5">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
          }}
          className="font-display text-lg font-bold tracking-tight text-[#0F3D2E] whitespace-nowrap shrink-0"
        >
          EK’s info & Tech
        </a>

        {/* Zone 2: Concise single-line navigation links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#465A50]">
          {navItems.map((item) => {
            const isActive = item.path === '/pirojpur' && route === '/pirojpur';
            return (
              <a
                key={item.labelEn}
                href={item.anchor || item.path}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item);
                }}
                className={`transition-colors whitespace-nowrap shrink-0 hover:text-[#0F3D2E] ${
                  isActive ? 'text-[#C76524] font-semibold underline underline-offset-4' : ''
                }`}
              >
                {lang === 'bn' ? item.labelBn : item.labelEn}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onRequestQuote();
            }}
            className="hidden sm:inline-flex items-center rounded-xl bg-[#0F3D2E] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#17513D] whitespace-nowrap shrink-0"
          >
            {lang === 'bn' ? 'প্রজেক্ট শুরু করুন' : 'Start Project'}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((p) => !p)}
            aria-label="Toggle navigation menu"
            className="inline-flex md:hidden items-center justify-center rounded-xl border border-[#E4DDD1] p-2 text-[#0F3D2E]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#E4DDD1] bg-[#FBF8F3] px-6 py-4 md:hidden">
          <nav className="flex flex-col gap-3 text-sm font-medium text-[#2E4239]">
            {navItems.map((item) => (
              <a
                key={item.labelEn}
                href={item.anchor || item.path}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item);
                }}
                className="py-1 hover:text-[#0F3D2E]"
              >
                {lang === 'bn' ? item.labelBn : item.labelEn}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onRequestQuote();
              }}
              className="mt-2 rounded-xl bg-[#0F3D2E] px-4 py-2.5 text-xs font-semibold text-white"
            >
              {lang === 'bn' ? 'প্রজেক্ট শুরু করুন' : 'Start Project'}
            </button>
          </nav>
        </div>
      )}
    </header>
  );
};
