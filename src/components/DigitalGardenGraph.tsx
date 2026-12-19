import React, { useState } from 'react';
import { ArrowUpRight, Sprout } from 'lucide-react';
import type { Language } from '../types/app';

interface DigitalGardenGraphProps {
  lang: Language;
  onSelectService: (serviceLabel: string) => void;
}

type GardenNodeId = 'seeds' | 'roots' | 'trunk' | 'leaves';

interface GardenNode {
  id: GardenNodeId;
  stageEn: string;
  stageBn: string;
  titleEn: string;
  titleBn: string;
  metricEn: string;
  metricBn: string;
  detailEn: string;
  detailBn: string;
  serviceTarget: string;
}

const GARDEN_NODES: GardenNode[] = [
  {
    id: 'seeds',
    stageEn: 'Glowing Seeds · Strategy',
    stageBn: 'উজ্জ্বল বীজ · স্ট্র্যাটেজি',
    titleEn: 'Business Planning & Brand Architecture',
    titleBn: 'বিজনেস প্ল্যানিং ও ব্র্যান্ড আর্কিটেকচার',
    metricEn: '6-Month Fixed Blueprints',
    metricBn: '৬ মাসের ফিক্সড ব্লুপ্রিন্ট',
    detailEn:
      'Every sustainable digital presence starts as a focused seed: positioning, brand identity, and clear 6-month commercial milestones.',
    detailBn:
      'টেকসই প্রবৃদ্ধি শুরু হয় সুনির্দিষ্ট পরিকল্পনা থেকে—ব্র্যান্ড পজিশনিং, মার্কেট রিসার্চ ও ৬ মাসের স্পষ্ট রোডম্যাপ।',
    serviceTarget: 'Business Planning & Brand Building Strategy',
  },
  {
    id: 'leaves',
    stageEn: 'Canopy Leaves · Keywords & AEO',
    stageBn: 'সবুজ পাতা · কীওয়ার্ড ও AEO',
    titleEn: 'Medical SEO, Answer Engine Optimization & Content',
    titleBn: 'মেডিকেল SEO, AEO ও কনটেন্ট দৃশ্যমানতা',
    metricEn: 'Search + AI Answer Visibility',
    metricBn: 'সার্চ ও এআই অ্যান্সার দৃশ্যমানতা',
    detailEn:
      'Canopy leaves capture organic light—keyword specialization, Ahrefs-certified AEO, and Google Analytics 4 attribution across search & AI engines.',
    detailBn:
      'গাছের পাতার মতোই সঠিক কীওয়ার্ড ও AEO আপনার ব্র্যান্ডকে Google ও আধুনিক AI সার্চে প্রাকৃতিকভাবে তুলে ধরে।',
    serviceTarget: 'Data Analytics, Medical SEO, AEO & Graphic Design',
  },
  {
    id: 'trunk',
    stageEn: 'Living Trunk · Workflows & VA',
    stageBn: 'সুদৃঢ় কাণ্ড · অটোমেশন ও VA',
    titleEn: 'Custom n8n Pipelines, Auto-Reply & Virtual Assistants',
    titleBn: 'কাস্টম n8n পাইপলাইন, অটো-রিপ্লাই ও VA টিম',
    metricEn: '24/7 Lead & Order Flow',
    metricBn: '২৪/৭ লিড ও অর্ডার প্রবাহ',
    detailEn:
      'Resilient systems carrying daily operations: WhatsApp/Messenger order bots, appointment reminders, and dedicated human VA teams.',
    detailBn:
      'প্রতিদিনের অর্ডার, বুকিং ও কাস্টমার সাপোর্টকে নির্বিঘ্ন রাখতে কাজ করে আমাদের n8n অটোমেশন ও VA সিস্টেম।',
    serviceTarget: 'Custom n8n Workflows, OpenAI/Claude & GA4/GTM Pipeline',
  },
  {
    id: 'roots',
    stageEn: 'Deep Roots · Backlinks & Private AI',
    stageBn: 'গভীর শিকড় · ব্যাকলিংক ও প্রাইভেট AI',
    titleEn: 'Backlink Authority, Clinical RLHF & Local LLM Infrastructure',
    titleBn: 'ব্যাকলিংক অথরিটি, ক্লিনিকাল RLHF ও লোকাল LLM',
    metricEn: '180-Day Zero-Leak Security',
    metricBn: '১৮০ দিনের কঠোর তথ্য সুরক্ষা',
    detailEn:
      'Strong unseen roots anchor sustainable trust: authoritative backlinks, GTM server tracking, and private local LLMs with zero third-party leaks.',
    detailBn:
      'শক্তিশালী ব্যাকলিংক, GTM ডেটা পাইপলাইন এবং প্রাইভেট লোকাল LLM আপনার ডিজিটাল ইকোসিস্টেমের ভিত্তি মজবুত করে।',
    serviceTarget: 'Health-Tech: Local LLM & Private AI Infrastructure',
  },
];

export const DigitalGardenGraph: React.FC<DigitalGardenGraphProps> = ({ lang, onSelectService }) => {
  const [activeId, setActiveId] = useState<GardenNodeId>('leaves');
  const activeNode = GARDEN_NODES.find((n) => n.id === activeId) || GARDEN_NODES[1];

  return (
    <div className="rounded-2xl border border-[#E4DDD1] bg-white p-6 md:p-8 shadow-sm">
      <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between border-b border-[#F0EAE0] pb-5 mb-6">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C76524]">
            <Sprout className="h-4 w-4" />
            <span>
              {lang === 'bn'
                ? 'ডিজিটাল গার্ডেন অ্যানালিটিক্স আর্কিটেকচার'
                : 'Digital Garden Analytics Architecture'}
            </span>
          </div>
          <h3 className="text-xl md:text-2xl font-semibold tracking-tight text-[#11241C]">
            {lang === 'bn'
              ? 'উজ্জ্বল বীজ থেকে বৃক্ষ-সদৃশ অ্যানালিটিক্স প্রবৃদ্ধি'
              : 'From Glowing Seeds to Tree-Shaped Organic Growth'}
          </h3>
        </div>
        <p className="text-xs text-[#465A50]">
          {lang === 'bn'
            ? 'বিস্তারিত দেখতে গাছের যেকোনো অংশে ক্লিক করুন'
            : 'Select any layer of the growth tree to inspect its role'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Interactive Nature + Analytics SVG Tree */}
        <div className="lg:col-span-6 rounded-2xl bg-gradient-to-br from-[#0F3D2E] via-[#1B533E] to-[#C76524] p-5 text-white">
          <svg
            viewBox="0 0 460 320"
            className="w-full h-auto select-none"
            role="img"
            aria-label="Interactive tree-shaped analytics diagram showing seeds, roots as backlinks, trunk workflows, and leaves as keywords"
          >
            <defs>
              <linearGradient id="sunriseTrunk" x1="0%" y1="100%" x2="0%" y2="0%">
                <stop offset="0%" stopColor="#F59E0B" />
                <stop offset="100%" stopColor="#A7F3D0" />
              </linearGradient>
            </defs>

            {/* Subtle Organic Graph Grid */}
            <g stroke="rgba(255,255,255,0.10)" strokeWidth="1" strokeDasharray="3 4">
              <line x1="36" y1="60" x2="424" y2="60" />
              <line x1="36" y1="120" x2="424" y2="120" />
              <line x1="36" y1="180" x2="424" y2="180" />
              <line x1="36" y1="226" x2="424" y2="226" />
            </g>

            {/* Soil Horizon Line */}
            <path d="M 32 226 Q 230 218 428 226" stroke="rgba(253, 230, 210, 0.55)" strokeWidth="1.5" fill="none" />

            {/* ROOTS = Backlinks & Private AI */}
            <g
              onClick={() => setActiveId('roots')}
              className="cursor-pointer transition-opacity"
              opacity={activeId === 'roots' ? 1 : 0.65}
            >
              <path d="M 230 225 C 210 250 175 268 125 288" stroke="#93C5FD" strokeWidth="2.5" fill="none" />
              <path d="M 230 225 C 215 260 205 285 182 302" stroke="#93C5FD" strokeWidth="2" fill="none" />
              <path d="M 230 225 C 245 255 262 282 284 300" stroke="#93C5FD" strokeWidth="2" fill="none" />
              <path d="M 230 225 C 258 250 296 268 344 286" stroke="#93C5FD" strokeWidth="2.5" fill="none" />
              <circle cx="125" cy="288" r="4" fill="#BAE6FD" />
              <circle cx="182" cy="302" r="3.5" fill="#BAE6FD" />
              <circle cx="284" cy="300" r="3.5" fill="#BAE6FD" />
              <circle cx="344" cy="286" r="4" fill="#BAE6FD" />
              <text x="230" y="313" textAnchor="middle" fill="#E0F2FE" fontSize="10" fontWeight="600">
                ROOTS · Backlinks & Private AI
              </text>
            </g>

            {/* TRUNK + ANALYTICS GROWTH CURVE */}
            <g
              onClick={() => setActiveId('trunk')}
              className="cursor-pointer transition-opacity"
              opacity={activeId === 'trunk' ? 1 : 0.78}
            >
              <path d="M 230 224 C 228 175 230 140 230 92" stroke="url(#sunriseTrunk)" strokeWidth="7" strokeLinecap="round" fill="none" />
              {/* Organic ascending analytics line woven across branches */}
              <polyline
                points="68,195 135,168 195,142 260,104 335,68 398,38"
                fill="none"
                stroke="#FBBF24"
                strokeWidth="2.2"
              />
              <polygon points="402,36 390,36 396,47" fill="#FBBF24" />
              <circle cx="135" cy="168" r="3.5" fill="#FDE68A" />
              <circle cx="195" cy="142" r="3.5" fill="#FDE68A" />
              <circle cx="260" cy="104" r="3.5" fill="#FDE68A" />
              <circle cx="335" cy="68" r="4" fill="#FDE68A" />
            </g>

            {/* GLOWING SEEDS AT BASE */}
            <g
              onClick={() => setActiveId('seeds')}
              className="cursor-pointer transition-opacity"
              opacity={activeId === 'seeds' ? 1 : 0.75}
            >
              <ellipse cx="165" cy="216" rx="6" ry="9" fill="#FBBF24" />
              <ellipse cx="192" cy="213" rx="6.5" ry="10" fill="#FCD34D" />
              <ellipse cx="268" cy="213" rx="6.5" ry="10" fill="#FCD34D" />
              <ellipse cx="295" cy="216" rx="6" ry="9" fill="#FBBF24" />
              <text x="118" y="217" textAnchor="end" fill="#FDE68A" fontSize="10" fontWeight="600">
                SEEDS · Strategy
              </text>
            </g>

            {/* CANOPY BRANCHES & LEAVES = Keywords & AEO */}
            <g
              onClick={() => setActiveId('leaves')}
              className="cursor-pointer transition-opacity"
              opacity={activeId === 'leaves' ? 1 : 0.72}
            >
              <path d="M 230 148 C 195 128 160 118 122 96" stroke="#A7F3D0" strokeWidth="3" fill="none" />
              <path d="M 230 132 C 272 114 312 100 348 80" stroke="#A7F3D0" strokeWidth="3" fill="none" />
              <path d="M 230 108 C 208 82 184 62 158 44" stroke="#A7F3D0" strokeWidth="2.5" fill="none" />
              <path d="M 230 100 C 254 74 280 54 304 38" stroke="#A7F3D0" strokeWidth="2.5" fill="none" />

              {[
                [120, 94],
                [148, 72],
                [158, 42],
                [202, 54],
                [230, 32],
                [264, 52],
                [304, 38],
                [348, 80],
                [318, 108],
                [162, 118],
              ].map(([cx, cy], idx) => (
                <g key={idx}>
                  <circle cx={cx} cy={cy} r="10" fill={activeId === 'leaves' ? '#34D399' : '#10B981'} opacity="0.9" />
                  <circle cx={cx} cy={cy} r="4" fill="#ECFDF5" />
                </g>
              ))}
              <text x="230" y="18" textAnchor="middle" fill="#D1FAE5" fontSize="10" fontWeight="600">
                LEAVES · Keywords, Medical SEO & AEO
              </text>
            </g>
          </svg>
        </div>

        {/* Interactive Node Cards & Active Detail */}
        <div className="lg:col-span-6 space-y-4">
          <div className="grid grid-cols-2 gap-2.5">
            {GARDEN_NODES.map((node) => {
              const selected = node.id === activeId;
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setActiveId(node.id)}
                  className={`rounded-xl border p-3.5 text-left transition-all ${
                    selected
                      ? 'border-[#0F3D2E] bg-[#0F3D2E] text-white'
                      : 'border-[#E4DDD1] bg-[#FBF8F3] text-[#11241C] hover:border-[#0F3D2E]/50'
                  }`}
                >
                  <p className={`text-xs font-medium ${selected ? 'text-[#FCD34D]' : 'text-[#C76524]'}`}>
                    {lang === 'bn' ? node.stageBn : node.stageEn}
                  </p>
                  <p className="mt-1 text-xs font-semibold leading-snug">
                    {lang === 'bn' ? node.metricBn : node.metricEn}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="rounded-2xl border border-[#E4DDD1] bg-[#FBF8F3] p-5 space-y-3">
            <p className="text-xs font-semibold text-[#C76524]">
              {lang === 'bn' ? activeNode.stageBn : activeNode.stageEn}
            </p>
            <h4 className="text-lg font-semibold text-[#11241C]">
              {lang === 'bn' ? activeNode.titleBn : activeNode.titleEn}
            </h4>
            <p className="text-sm leading-relaxed text-[#465A50]">
              {lang === 'bn' ? activeNode.detailBn : activeNode.detailEn}
            </p>
            <div className="pt-1">
              <button
                type="button"
                onClick={() => onSelectService(activeNode.serviceTarget)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F3D2E] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#17513D] whitespace-nowrap"
              >
                {lang === 'bn' ? 'এই স্তরের সেবা নিন' : 'Explore This Growth Layer'}
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
