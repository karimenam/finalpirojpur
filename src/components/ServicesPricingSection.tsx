import React, { useState } from 'react';
import { ArrowUpRight, Check, Clock } from 'lucide-react';
import { ADDON_ITEMS, AUTOMATION_SERVICES, PACKAGES, VA_SERVICES } from '../data/catalog';
import type { Language } from '../types/app';

interface ServicesPricingSectionProps {
  lang: Language;
  onSelectService: (serviceLabel: string) => void;
}

type CatalogTab = 'automation' | 'va' | 'packages';

export const ServicesPricingSection: React.FC<ServicesPricingSectionProps> = ({ lang, onSelectService }) => {
  const [activeTab, setActiveTab] = useState<CatalogTab>('automation');
  const [imgFailed, setImgFailed] = useState(false);

  const bioCapabilities =
    lang === 'bn'
      ? [
          'অটো-রিপ্লাই সিস্টেম',
          'লিড কালেকশন',
          'অ্যাপয়েন্টমেন্ট বুকিং',
          'অর্ডার অটোমেশন',
          'সোশ্যাল মিডিয়া সাপোর্ট',
          'কাস্টমার সাপোর্ট VA',
          'লিড জেনারেশন VA',
          'মাসিক রিপোর্টিং',
        ]
      : [
          'Auto-reply systems',
          'Lead collection',
          'Appointment booking',
          'Order automation',
          'Social media support',
          'Customer support VA',
          'Lead generation VA',
          'Monthly reporting',
        ];

  return (
    <section id="services-pricing" className="border-b border-[#E4DDD1] bg-[#FBF8F3] py-16 md:py-20">
      <div className="mx-auto max-w-[1200px] px-6 space-y-12">
        {/* Bio / Intro Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch rounded-2xl border border-[#E4DDD1] bg-white overflow-hidden shadow-sm">
          <div className="lg:col-span-7 p-8 md:p-10 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <p className="text-xs font-semibold text-[#C76524]">
                {lang === 'bn'
                  ? 'স্মল বিজনেস, ব্র্যান্ড ও ইনফ্লুয়েন্সার সলিউশন'
                  : 'Automation & VA Support for Small Business, Brands, and Influencers'}
              </p>
              <h2 className="text-2xl md:text-4xl font-semibold tracking-tight text-[#11241C]">
                {lang === 'bn'
                  ? 'ব্যবসা ও ক্রিয়েটর গ্রোথের জন্য সম্পূর্ণ অটোমেশন ও ভার্চুয়াল অ্যাসিস্ট্যান্ট কাঠামো'
                  : 'Sustainable Systems Built to Nurture Every Lead and Order'}
              </h2>
              <p className="text-sm md:text-base leading-relaxed text-[#465A50]">
                {lang === 'bn'
                  ? 'প্রতিদিন ম্যানুয়াল রিপ্লাই, অর্ডার এন্ট্রি ও ফলো-আপের সময় বাঁচিয়ে আপনার ব্র্যান্ডকে স্কেল করুন। নিচের প্রতিটি সেবার সাথে রয়েছে ৬ মাসের ফিক্সড-টার্ম কনট্রাক্ট ও কঠোর গোপনীয়তা সুরক্ষা।'
                  : 'We cultivate dependable operational engines—from instant Messenger/WhatsApp order flows to dedicated Virtual Assistants—available on fixed short-term contracts up to 6 months.'}
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-[#F0EAE0]">
              {bioCapabilities.map((item) => (
                <div key={item} className="flex items-start gap-2 text-xs font-medium text-[#11241C]">
                  <Check className="h-3.5 w-3.5 shrink-0 text-[#0F3D2E] mt-0.5" />
                  <span>{item}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <div className="flex items-center gap-2 text-xs text-[#465A50]">
                <Clock className="h-4 w-4 text-[#C76524]" />
                <span>
                  {lang === 'bn'
                    ? 'বিশেষ সুবিধা: স্বল্পমেয়াদী ফিক্সড-টার্ম চুক্তি (সর্বোচ্চ ৬ মাস)'
                    : 'Special Feature: Short-term fixed contractual service (max 6 months)'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onSelectService('Short-Term Fixed Contract (Max 6 Months)')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F3D2E] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#17513D] whitespace-nowrap shrink-0"
              >
                {lang === 'bn' ? 'চুক্তির জন্য আবেদন করুন' : 'Book Fixed-Term Contract'}
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 min-h-[260px] bg-[#0B2C21] relative">
            {!imgFailed ? (
              <img
                src="/src/assets/images/holographic_network_globe_1797337077043.jpg"
                alt="Cinematic 8K rotating holographic network globe with glowing connection lines representing global digital reach and backlinks"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#0F3D2E] to-[#C76524] p-8 text-center text-sm font-medium text-white">
                EK’s info & Tech · Global Digital Reach & Backlinks
              </div>
            )}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-4 text-white">
              <p className="text-xs text-white/90">
                {lang === 'bn'
                  ? 'হলোগ্রাফিক নেটওয়ার্ক গ্লোব · বৈশ্বিক ডিজিটাল রিচ, অটোমেশন ও ব্যাকলিংক'
                  : 'Holographic Network Globe · Global Digital Reach & Authoritative Backlinks'}
              </p>
            </div>
          </div>
        </div>

        {/* Interactive Catalog Filter Tabs */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-xl md:text-2xl font-semibold tracking-tight text-[#11241C]">
              {lang === 'bn' ? 'সার্ভিস তালিকা ও স্বচ্ছ মূল্য নির্ধারণ (৳ BDT)' : 'Services, Deliverables & Price Directory'}
            </h3>
            <p className="mt-1 text-xs text-[#6B7C73]">
              {lang === 'bn'
                ? 'যেকোনো কার্ডে ক্লিক করলে সরাসরি ইনকোয়ারি ফর্মে ওই সার্ভিসটি সিলেক্ট হয়ে যাবে।'
                : 'Select any service or package to pre-fill the verified inquiry form below.'}
            </p>
          </div>

          <div className="inline-flex items-center gap-1 rounded-xl border border-[#E4DDD1] bg-white p-1 self-start">
            <button
              type="button"
              onClick={() => setActiveTab('automation')}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'automation'
                  ? 'bg-[#0F3D2E] text-white'
                  : 'text-[#465A50] hover:text-[#11241C]'
              }`}
            >
              {lang === 'bn' ? 'অটোমেশন (১০টি)' : 'Automation (10)'}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('va')}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'va'
                  ? 'bg-[#0F3D2E] text-white'
                  : 'text-[#465A50] hover:text-[#11241C]'
              }`}
            >
              {lang === 'bn' ? 'ভার্চুয়াল অ্যাসিস্ট্যান্ট (১০টি)' : 'Virtual Assistant (10)'}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('packages')}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'packages'
                  ? 'bg-[#0F3D2E] text-white'
                  : 'text-[#465A50] hover:text-[#11241C]'
              }`}
            >
              {lang === 'bn' ? 'প্যাকেজ ও অ্যাড-অন' : 'Packages & Add-ons'}
            </button>
          </div>
        </div>

        {/* Tab 1 & Tab 2: Detailed Automation or VA Service Grid */}
        {(activeTab === 'automation' || activeTab === 'va') && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {(activeTab === 'automation' ? AUTOMATION_SERVICES : VA_SERVICES).map((item) => {
              const serviceValue = `${activeTab === 'automation' ? 'Automation' : 'Virtual Assistant'}: ${item.titleEn}`;
              return (
                <div
                  key={item.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#E4DDD1] bg-white p-6 transition-all hover:border-[#0F3D2E]/40 hover:shadow-sm"
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1">
                        <p className="text-xs font-mono text-[#C76524] tabular-nums">
                          {item.code}. {activeTab === 'automation' ? 'Automation System' : 'Virtual Assistant'}
                        </p>
                        <h4 className="text-lg font-semibold leading-snug text-[#11241C]">
                          {lang === 'bn' ? item.titleBn : item.titleEn}
                        </h4>
                        <p className="text-xs text-[#6B7C73]">
                          {lang === 'bn' ? item.titleEn : item.titleBn}
                        </p>
                      </div>
                    </div>

                    <p className="text-xs leading-relaxed text-[#465A50]">
                      <span className="font-semibold text-[#11241C]">
                        {lang === 'bn' ? 'কার জন্য: ' : 'Built for: '}
                      </span>
                      {lang === 'bn' ? item.forWhomBn : item.forWhomEn}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                      {(lang === 'bn' ? item.deliverablesBn : item.deliverablesEn).map((d) => (
                        <div key={d} className="flex items-start gap-2 text-xs text-[#2E4239]">
                          <Check className="h-3.5 w-3.5 shrink-0 text-[#0F3D2E] mt-0.5" />
                          <span>{d}</span>
                        </div>
                      ))}
                    </div>

                    <p className="text-xs italic text-[#6B7C73] border-t border-[#F0EAE0] pt-3">
                      {lang === 'bn' ? item.whyItMattersBn : item.whyItMattersEn}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-[#E4DDD1] flex flex-wrap items-center justify-between gap-4">
                    <div className="space-y-1 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="text-[#6B7C73]">
                          {lang === 'bn' ? item.tierOneLabelBn : item.tierOneLabelEn}:
                        </span>
                        <span className="font-mono font-semibold text-[#11241C] tabular-nums">
                          {item.tierOnePrice}
                        </span>
                      </div>
                      {item.tierTwoPrice && (
                        <div className="flex items-center gap-2">
                          <span className="text-[#6B7C73]">
                            {lang === 'bn' ? item.tierTwoLabelBn : item.tierTwoLabelEn}:
                          </span>
                          <span className="font-mono font-semibold text-[#0F3D2E] tabular-nums">
                            {item.tierTwoPrice}
                          </span>
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectService(serviceValue)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#D8CFC0] bg-white px-3.5 py-2 text-xs font-semibold text-[#11241C] transition-colors hover:border-[#0F3D2E] hover:bg-[#0F3D2E] hover:text-white whitespace-nowrap shrink-0"
                    >
                      {lang === 'bn' ? 'নির্বাচন করুন' : 'Select & Inquire'}
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Tab 3: Packages + Influencer Packages + Add-ons */}
        {activeTab === 'packages' && (
          <div className="space-y-10">
            <div>
              <h4 className="mb-4 text-sm font-semibold text-[#2E4239]">
                {lang === 'bn' ? 'বিজনেস গ্রোথ প্যাকেজসমূহ' : 'Business Automation & Support Packages'}
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                {PACKAGES.filter((p) => p.group === 'business').map((pkg) => (
                  <div
                    key={pkg.id}
                    className={`flex flex-col justify-between rounded-2xl border p-6 bg-white ${
                      pkg.featured ? 'border-[#0F3D2E] shadow-sm' : 'border-[#E4DDD1]'
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2 text-xs text-[#C76524] font-medium">
                        <span>{pkg.featured ? 'Recommended' : 'Package'}</span>
                      </div>
                      <h5 className="text-lg font-semibold text-[#11241C]">
                        {lang === 'bn' ? pkg.nameBn : pkg.nameEn}
                      </h5>
                      <p className="font-mono text-lg font-semibold text-[#0F3D2E] tabular-nums">{pkg.price}</p>
                      <p className="text-xs leading-relaxed text-[#465A50]">
                        {lang === 'bn' ? pkg.summaryBn : pkg.summaryEn}
                      </p>
                      <ul className="space-y-2 pt-2 border-t border-[#F0EAE0]">
                        {(lang === 'bn' ? pkg.featuresBn : pkg.featuresEn).map((feat) => (
                          <li key={feat} className="flex items-start gap-2 text-xs text-[#2E4239]">
                            <Check className="h-3.5 w-3.5 shrink-0 text-[#0F3D2E] mt-0.5" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectService(`Package: ${pkg.nameEn} (${pkg.price})`)}
                      className={`mt-6 w-full rounded-xl px-4 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                        pkg.featured
                          ? 'bg-[#0F3D2E] text-white hover:bg-[#17513D]'
                          : 'border border-[#D8CFC0] bg-white text-[#11241C] hover:border-[#0F3D2E]'
                      }`}
                    >
                      {lang === 'bn' ? 'প্যাকেজ বুক করুন' : 'Select Package'}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="mb-4 text-sm font-semibold text-[#2E4239]">
                {lang === 'bn' ? 'ইনফ্লুয়েন্সার ও ক্রিয়েটর প্যাকেজ' : 'Influencer & Creator Packages'}
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {PACKAGES.filter((p) => p.group === 'influencer').map((pkg) => (
                  <div
                    key={pkg.id}
                    className={`flex flex-col justify-between rounded-2xl border p-6 bg-white ${
                      pkg.featured ? 'border-[#0F3D2E] shadow-sm' : 'border-[#E4DDD1]'
                    }`}
                  >
                    <div className="space-y-3">
                      <h5 className="text-lg font-semibold text-[#11241C]">
                        {lang === 'bn' ? pkg.nameBn : pkg.nameEn}
                      </h5>
                      <p className="font-mono text-lg font-semibold text-[#0F3D2E] tabular-nums">{pkg.price}</p>
                      <p className="text-xs leading-relaxed text-[#465A50]">
                        {lang === 'bn' ? pkg.summaryBn : pkg.summaryEn}
                      </p>
                      <ul className="space-y-2 pt-2 border-t border-[#F0EAE0]">
                        {(lang === 'bn' ? pkg.featuresBn : pkg.featuresEn).map((feat) => (
                          <li key={feat} className="flex items-start gap-2 text-xs text-[#2E4239]">
                            <Check className="h-3.5 w-3.5 shrink-0 text-[#0F3D2E] mt-0.5" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectService(`Package: ${pkg.nameEn} (${pkg.price})`)}
                      className="mt-6 w-full rounded-xl border border-[#D8CFC0] bg-white px-4 py-2.5 text-xs font-semibold text-[#11241C] transition-colors hover:border-[#0F3D2E] hover:bg-[#0F3D2E] hover:text-white whitespace-nowrap"
                    >
                      {lang === 'bn' ? 'ক্রিয়েটর প্যাকেজ নিন' : 'Select Creator Plan'}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Bonus Add-Ons */}
            <div className="rounded-2xl border border-[#E4DDD1] bg-white p-6 md:p-8">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-[#F0EAE0] pb-4 mb-5">
                <div>
                  <h4 className="text-lg font-semibold text-[#11241C]">
                    {lang === 'bn' ? 'বোনাস অ্যাড-অন সার্ভিস মূল্য' : 'Modular Add-On Services'}
                  </h4>
                  <p className="text-xs text-[#6B7C73]">
                    {lang === 'bn'
                      ? 'যেকোনো প্যাকেজের সাথে প্রয়োজন অনুযায়ী যুক্ত করা যাবে।'
                      : 'Attach additional workflows, dashboards, or rush turnaround to any plan.'}
                  </p>
                </div>
              </div>

              <div className="divide-y divide-[#F0EAE0]">
                {ADDON_ITEMS.map((addon) => (
                  <div
                    key={addon.id}
                    className="flex flex-wrap items-center justify-between gap-4 py-3.5"
                  >
                    <div>
                      <p className="text-sm font-medium text-[#11241C]">
                        {lang === 'bn' ? addon.nameBn : addon.nameEn}
                      </p>
                      <p className="text-xs text-[#6B7C73]">
                        {lang === 'bn' ? addon.nameEn : addon.nameBn}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="font-mono text-sm font-semibold text-[#11241C] tabular-nums">
                        {addon.price}
                      </span>
                      <button
                        type="button"
                        onClick={() => onSelectService(`Add-on: ${addon.nameEn} (${addon.price})`)}
                        className="rounded-xl border border-[#D8CFC0] px-3 py-1.5 text-xs font-medium text-[#11241C] hover:border-[#0F3D2E] hover:text-[#0F3D2E] whitespace-nowrap shrink-0"
                      >
                        {lang === 'bn' ? 'যুক্ত করুন' : 'Add to Inquiry'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
