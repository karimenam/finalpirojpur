import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Ban,
  Check,
  CheckCircle2,
  Copy,
  FileText,
  Lock,
  RefreshCw,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-react';
import { ALL_SERVICE_OPTIONS } from '../data/catalog';
import type {
  ChallengePayload,
  Language,
  PirojpurBoardType,
  PirojpurCommunityPost,
} from '../types/app';

interface HumanShieldFormProps {
  lang: Language;
  formId: string;
  formType: string;
  titleEn: string;
  titleBn: string;
  subtitleEn: string;
  subtitleBn: string;
  selectedService?: string;
  serviceOptions?: string[];
  compact?: boolean;
  requireCommunityRules?: boolean;
  pirojpurBoardType?: PirojpurBoardType;
  categoryOptions?: string[];
  titlePlaceholderEn?: string;
  titlePlaceholderBn?: string;
  metaPlaceholderEn?: string;
  metaPlaceholderBn?: string;
  dropdownLabelEn?: string;
  dropdownLabelBn?: string;
  onSubmitted?: () => void;
  onBoardPostCreated?: (post: PirojpurCommunityPost) => void;
}

const ACCEPTED_EXTENSIONS = ['.doc', '.docx', '.jpeg', '.jpg', '.png', '.pdf'];
const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
const POLITICAL_REGEX =
  /\b(politic|politics|political|election|vote|voter|ballot|parliament|minister|mp\s+candidate|party\s+rally|campaign\s+speech|hartal|protest\s+march|regime|opposition\s+party)\b|রাজনীতি|রাজনৈতিক|নির্বাচন|ভোট|সংসদ|দলীয়|হরতাল|মিছিল|প্রার্থী/i;

export const HumanShieldForm: React.FC<HumanShieldFormProps> = ({
  lang,
  formId,
  formType,
  titleEn,
  titleBn,
  subtitleEn,
  subtitleBn,
  selectedService,
  serviceOptions = ALL_SERVICE_OPTIONS,
  compact = false,
  requireCommunityRules = false,
  pirojpurBoardType,
  categoryOptions,
  titlePlaceholderEn,
  titlePlaceholderBn,
  metaPlaceholderEn,
  metaPlaceholderBn,
  dropdownLabelEn,
  dropdownLabelBn,
  onSubmitted,
  onBoardPostCreated,
}) => {
  const [service, setService] = useState<string>(selectedService || serviceOptions[0] || '');
  const [category, setCategory] = useState<string>(categoryOptions?.[0] || '');
  const [postTitle, setPostTitle] = useState('');
  const [area, setArea] = useState('Pirojpur Sadar 8500');
  const [priceOrReward, setPriceOrReward] = useState('');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [organization, setOrganization] = useState('');
  const [message, setMessage] = useState('');
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [communityRulesAccepted, setCommunityRulesAccepted] = useState(false);

  // Honeypot trap for bots & automated AI agents
  const [companyWebsiteTrap, setCompanyWebsiteTrap] = useState('');

  // Attachment state
  const [attachment, setAttachment] = useState<{
    name: string;
    mimeType: string;
    base64: string;
    size: number;
  } | null>(null);
  const [fileError, setFileError] = useState('');

  // Anti-bot challenge state
  const [challengeData, setChallengeData] = useState<ChallengePayload | null>(null);
  const [humanAnswer, setHumanAnswer] = useState('');
  const [sliderProgress, setSliderProgress] = useState(0);
  const [pointerSamples, setPointerSamples] = useState(0);
  const [isDraggingSlider, setIsDraggingSlider] = useState(false);
  const [staticFallbackMode, setStaticFallbackMode] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  // Submission state
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [copiedShare, setCopiedShare] = useState(false);
  const [confirmation, setConfirmation] = useState<{
    referenceId: string;
    expiresAt: string;
    createdPost?: PirojpurCommunityPost;
  } | null>(null);

  useEffect(() => {
    if (selectedService) {
      setService(selectedService);
    }
  }, [selectedService]);

  useEffect(() => {
    if (categoryOptions && categoryOptions.length > 0 && !category) {
      setCategory(categoryOptions[0]);
    }
  }, [categoryOptions, category]);

  const effectiveServiceOptions =
    selectedService && !serviceOptions.includes(selectedService)
      ? [selectedService, ...serviceOptions]
      : serviceOptions;

  const drawChallengeCanvas = useCallback((left: number, right: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    ctx.fillStyle = '#F1F5F9';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(13, 110, 91, 0.18)';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(0, (i * 9 + 7) % h);
      ctx.bezierCurveTo(w * 0.35, (i * 19) % h, w * 0.65, h - ((i * 13) % h), w, (i * 11 + 5) % h);
      ctx.stroke();
    }

    ctx.fillStyle = '#0B1220';
    ctx.font = '600 19px "JetBrains Mono", monospace';
    ctx.textBaseline = 'middle';

    const expr = `${left} + ${right} = ?`;
    let x = 16;
    for (let i = 0; i < expr.length; i++) {
      const ch = expr[i];
      ctx.save();
      const angle = (i % 2 === 0 ? 1 : -1) * 0.05;
      ctx.translate(x, h / 2 + (i % 3 === 0 ? -1 : 1));
      ctx.rotate(angle);
      ctx.fillText(ch, 0, 0);
      ctx.restore();
      x += ch === ' ' ? 8 : 13;
    }
  }, []);

  const loadChallenge = useCallback(async () => {
    setHumanAnswer('');
    setSliderProgress(0);
    setPointerSamples(0);
    try {
      const res = await fetch('/api/challenge', { cache: 'no-store' });
      const contentType = res.headers.get('content-type') || '';
      if (!res.ok || !contentType.includes('application/json')) {
        throw new Error('Static environment');
      }
      const data = (await res.json()) as ChallengePayload;
      setChallengeData(data);
      setStaticFallbackMode(false);
      drawChallengeCanvas(data.challenge.leftNum, data.challenge.rightNum);
    } catch {
      const leftNum = Math.floor(Math.random() * 30) + 12;
      const rightNum = Math.floor(Math.random() * 14) + 4;
      setStaticFallbackMode(true);
      setChallengeData({
        token: 'static',
        challenge: { leftNum, rightNum, issuedAt: Date.now() },
      });
      drawChallengeCanvas(leftNum, rightNum);
    }
  }, [drawChallengeCanvas]);

  useEffect(() => {
    void loadChallenge();
  }, [loadChallenge]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFileError('');
    const file = e.target.files?.[0];
    if (!file) {
      setAttachment(null);
      return;
    }
    const lower = file.name.toLowerCase();
    const hasValidExt = ACCEPTED_EXTENSIONS.some((ext) => lower.endsWith(ext));
    if (!hasValidExt) {
      setFileError(
        lang === 'bn'
          ? 'শুধুমাত্র DOC, DOCX, JPEG, PNG এবং PDF ফাইল অনুমোদিত।'
          : 'Only DOC, DOCX, JPEG, PNG, and PDF files are permitted.'
      );
      e.target.value = '';
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setFileError(
        lang === 'bn' ? 'ফাইলের আকার সর্বোচ্চ ৪ MB হতে পারবে।' : 'Attachment size must be 4 MB or smaller.'
      );
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      setAttachment({
        name: file.name,
        mimeType: file.type || 'application/octet-stream',
        base64: result,
        size: file.size,
      });
    };
    reader.readAsDataURL(file);
  };

  const updateSliderFromClientX = (clientX: number) => {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const rawPct = ((clientX - rect.left) / Math.max(rect.width - 40, 1)) * 100;
    const clamped = Math.max(0, Math.min(100, Math.round(rawPct)));
    setSliderProgress(clamped);
    setPointerSamples((prev) => prev + 1);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsDraggingSlider(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    updateSliderFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingSlider) return;
    updateSliderFromClientX(e.clientX);
  };

  const handlePointerUp = () => {
    setIsDraggingSlider(false);
    if (sliderProgress < 96) {
      setSliderProgress(0);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    if (staticFallbackMode) {
      setSubmitError(
        lang === 'bn'
          ? 'সার্ভারের সাথে সংযোগ নেই। আপনার তথ্য জমা হয়নি; পরে আবার চেষ্টা করুন।'
          : 'The submission service is unavailable. Your information was not sent; please try again later.'
      );
      return;
    }

    if (!privacyAccepted) {
      setSubmitError(
        lang === 'bn'
          ? '৬ মাসের গোপনীয়তা ও ডেটা সুরক্ষা নীতিতে সম্মতি দেওয়া আবশ্যক।'
          : 'Please confirm acceptance of the strict 6-month privacy and confidentiality rules.'
      );
      return;
    }

    if (requireCommunityRules && !communityRulesAccepted) {
      setSubmitError(
        lang === 'bn'
          ? 'রাজনৈতিক আলোচনা বর্জন (আজীবন নিষেধাজ্ঞা) এবং আসল ব্যবহারকারীর শর্তে সম্মতি দিন।'
          : 'You must accept the Strictly Non-Political (Lifetime Ban) and Original User conduct rules.'
      );
      return;
    }

    if (
      POLITICAL_REGEX.test(postTitle) ||
      POLITICAL_REGEX.test(message) ||
      POLITICAL_REGEX.test(organization) ||
      POLITICAL_REGEX.test(area) ||
      POLITICAL_REGEX.test(priceOrReward)
    ) {
      setSubmitError(
        lang === 'bn'
          ? 'সতর্কতা: এখানে যেকোনো রাজনৈতিক আলোচনা কঠোরভাবে নিষিদ্ধ এবং আজীবন নিষেধাজ্ঞার কারণ হয়।'
          : 'Blocked: Political conversation is strictly forbidden and results in an immediate lifetime ban.'
      );
      return;
    }

    if (sliderProgress < 96 || pointerSamples < 5) {
      setSubmitError(
        lang === 'bn'
          ? 'মানুষ যাচাই করতে স্লাইডারটি সম্পূর্ণ ডানে টেনে নিন।'
          : 'Please slide the human verification bar completely across.'
      );
      return;
    }

    if (!challengeData) {
      setSubmitError('Verification challenge not ready. Please refresh.');
      return;
    }

    const numericAns = Number(humanAnswer.trim());
    if (!Number.isFinite(numericAns)) {
      setSubmitError(
        lang === 'bn' ? 'দয়া করে ক্যানভাস গণিতের সঠিক উত্তর লিখুন।' : 'Please enter the verification sum.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = pirojpurBoardType ? '/api/pirojpur-posts' : '/api/inquiries';
      const payloadBody = pirojpurBoardType
        ? {
            boardType: pirojpurBoardType,
            category: category || service,
            title: postTitle,
            area,
            priceOrReward,
            service,
            name,
            email,
            phone,
            message,
            privacyAccepted,
            communityRulesAccepted,
            companyWebsiteTrap,
            challengeToken: challengeData.token,
            humanAnswer: numericAns,
            sliderProgress,
            pointerSamples,
            attachment: attachment
              ? {
                  name: attachment.name,
                  mimeType: attachment.mimeType,
                  base64: attachment.base64,
                }
              : null,
          }
        : {
            formType,
            service,
            name,
            email,
            phone,
            organization,
            message,
            privacyAccepted,
            companyWebsiteTrap,
            challengeToken: challengeData.token,
            humanAnswer: numericAns,
            sliderProgress,
            pointerSamples,
            attachment: attachment
              ? {
                  name: attachment.name,
                  mimeType: attachment.mimeType,
                  base64: attachment.base64,
                }
              : null,
          };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payloadBody),
      });

      const payload = (await res.json()) as {
        ok?: boolean;
        referenceId?: string;
        expiresAt?: string;
        post?: PirojpurCommunityPost;
        error?: string;
      };
      if (!res.ok || !payload.ok) {
        throw new Error(payload.error || 'Unable to submit request.');
      }

      if (payload.post && onBoardPostCreated) {
        onBoardPostCreated(payload.post);
      }

      setConfirmation({
        referenceId: payload.referenceId || 'VERIFIED',
        expiresAt: payload.expiresAt || '',
        createdPost: payload.post,
      });
      setPostTitle('');
      setPriceOrReward('');
      setName('');
      setEmail('');
      setPhone('');
      setOrganization('');
      setMessage('');
      setAttachment(null);
      setPrivacyAccepted(false);
      setCommunityRulesAccepted(false);
      if (onSubmitted) onSubmitted();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Submission blocked or failed.');
      await loadChallenge();
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmation) {
    const shareUrl = typeof window !== 'undefined' ? window.location.href : 'https://thepirojpur.com/pirojpur';
    const shareText = confirmation.createdPost
      ? `${confirmation.createdPost.title} — ${confirmation.createdPost.summary} (via Pirojurian · thepirojpur.com/pirojpur)`
      : 'Shared via Pirojurian Hub';

    return (
      <div id={formId} className="rounded-2xl border border-[#E4DDD1] bg-white p-6 md:p-8 shadow-sm">
        <div className="flex items-start gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#0F3D2E]/10 text-[#0F3D2E]">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <div className="space-y-3 flex-1">
            <p className="text-xs font-medium text-[#0F3D2E]">
              {lang === 'bn' ? 'মানুষ যাচাইকৃত ও এনক্রিপ্টেড জমা সম্পন্ন' : 'Human Verified · Confidential Submission Logged'}
            </p>
            <h3 className="text-xl font-semibold text-[#0B1220]">
              {pirojpurBoardType === 'happy-post'
                ? lang === 'bn'
                  ? 'আপনার হ্যাপি পোস্ট প্রকাশিত হয়েছে!'
                  : 'Your Happy Post Is Live!'
                : lang === 'bn'
                ? 'আপনার আবেদন সফলভাবে গৃহীত হয়েছে'
                : 'Entry Received Securely'}
            </h3>
            <p className="text-sm leading-relaxed text-slate-600">
              {lang === 'bn'
                ? 'আমাদের ৬ মাসের কঠোর গোপনীয়তা নীতি এবং অ-রাজনৈতিক কমিউনিটি নীতি অনুযায়ী আপনার তথ্য সংরক্ষিত হয়েছে।'
                : 'Under our strict 6-month privacy & non-political original-user rules, your submission has been recorded cleanly and scheduled for automatic purge.'}
            </p>

            {pirojpurBoardType === 'happy-post' && confirmation.createdPost && (
              <div className="rounded-lg border border-emerald-200 bg-[#F3F6F4] p-4 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#0F3D2E]">
                  <Share2 className="h-4 w-4" />
                  <span>
                    {lang === 'bn'
                      ? 'আপনার গর্বের গল্পটি সোশ্যাল মিডিয়ায় শেয়ার করুন'
                      : 'Share Your Proud Moment on Social Media'}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}&quote=${encodeURIComponent(shareText)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-md bg-[#0B1220] px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap"
                  >
                    Facebook
                  </a>
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-md bg-[#0F3D2E] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0A5748] whitespace-nowrap"
                  >
                    WhatsApp
                  </a>
                  <a
                    href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#0B1220] hover:bg-slate-50 whitespace-nowrap"
                  >
                    X / Twitter
                  </a>
                  <a
                    href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#0B1220] hover:bg-slate-50 whitespace-nowrap"
                  >
                    LinkedIn
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard?.writeText(`${shareText} — ${shareUrl}`);
                      setCopiedShare(true);
                      setTimeout(() => setCopiedShare(false), 2500);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#0B1220] hover:bg-slate-50 whitespace-nowrap"
                  >
                    {copiedShare ? <Check className="h-3.5 w-3.5 text-[#0F3D2E]" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedShare ? 'Copied' : 'Copy Text'}
                  </button>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs font-mono text-slate-600 tabular-nums">
              <span>Ref: {confirmation.referenceId}</span>
              <span aria-hidden="true">·</span>
              <span>Auto-Purge Date: {confirmation.expiresAt}</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setConfirmation(null);
                void loadChallenge();
              }}
              className="mt-2 inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-[#0B1220] transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              {lang === 'bn' ? 'নতুন আবেদন করুন' : 'Submit Another Entry'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div id={formId} className="rounded-2xl border border-[#E4DDD1] bg-white p-6 md:p-8 shadow-sm">
      <div className="mb-6 space-y-2 border-b border-slate-100 pb-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>{formType}</span>
          <span className="inline-flex items-center gap-1.5 text-[#0F3D2E] font-medium">
            <Lock className="h-3.5 w-3.5" />
            {lang === 'bn' ? 'সর্বোচ্চ ৬ মাস ডেটা সংরক্ষণ নীতি' : '6-Month Max Data Retention'}
          </span>
        </div>
        <h3 className="text-xl md:text-2xl font-semibold tracking-tight text-[#0B1220]">
          {lang === 'bn' ? titleBn : titleEn}
        </h3>
        <p className="text-sm text-slate-600 leading-relaxed">
          {lang === 'bn' ? subtitleBn : subtitleEn}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {/* Off-screen honeypot field to trap AI agents and automated bots */}
        <div className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
          <label htmlFor={`${formId}-trap`}>Leave empty</label>
          <input
            id={`${formId}-trap`}
            name="companyWebsiteTrap"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={companyWebsiteTrap}
            onChange={(e) => setCompanyWebsiteTrap(e.target.value)}
          />
        </div>

        {/* Dedicated Pirojurian Structured Fields */}
        {pirojpurBoardType && (
          <div className="space-y-4 rounded-lg border border-slate-200 bg-[#F8F9FA] p-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {categoryOptions && categoryOptions.length > 0 && (
                <div>
                  <label htmlFor={`${formId}-cat`} className="mb-1.5 block text-xs font-semibold text-[#0B1220]">
                    {lang === 'bn' ? 'ক্যাটাগরি নির্বাচন করুন *' : 'Post Category *'}
                  </label>
                  <select
                    id={`${formId}-cat`}
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1220] focus:border-[#0F3D2E] focus:outline-none"
                  >
                    {categoryOptions.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label htmlFor={`${formId}-area`} className="mb-1.5 block text-xs font-semibold text-[#0B1220]">
                  {lang === 'bn' ? 'এলাকা / অবস্থান *' : 'Area / Location *'}
                </label>
                <input
                  id={`${formId}-area`}
                  type="text"
                  required
                  maxLength={120}
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  placeholder="Pirojpur Sadar 8500"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1220] focus:border-[#0F3D2E] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor={`${formId}-title`} className="mb-1.5 block text-xs font-semibold text-[#0B1220]">
                  {lang === 'bn' ? 'শিরোনাম / পণ্যের নাম *' : 'Headline / Item / Achievement *'}
                </label>
                <input
                  id={`${formId}-title`}
                  type="text"
                  required
                  maxLength={160}
                  value={postTitle}
                  onChange={(e) => setPostTitle(e.target.value)}
                  placeholder={
                    lang === 'bn'
                      ? titlePlaceholderBn || 'সংক্ষিপ্ত শিরোনাম লিখুন'
                      : titlePlaceholderEn || 'Clear title for your post'
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1220] focus:border-[#0F3D2E] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor={`${formId}-meta`} className="mb-1.5 block text-xs font-semibold text-[#0B1220]">
                  {pirojpurBoardType === 'rent-anything'
                    ? lang === 'bn'
                      ? 'ভাড়ার হার / বাজেট (৳)'
                      : 'Rental Rate / Budget (৳)'
                    : pirojpurBoardType === 'lost-found'
                    ? lang === 'bn'
                      ? 'পুরস্কার বা শনাক্তকরণ নোট'
                      : 'Reward or Verification Note'
                    : pirojpurBoardType === 'advice-complain'
                    ? lang === 'bn'
                      ? 'বিভাগ / রেফারেন্স'
                      : 'Topic / Reference Note'
                    : lang === 'bn'
                    ? 'গর্বের অর্জন / ফলাফল'
                    : 'Highlight / Outcome'}
                </label>
                <input
                  id={`${formId}-meta`}
                  type="text"
                  maxLength={80}
                  value={priceOrReward}
                  onChange={(e) => setPriceOrReward(e.target.value)}
                  placeholder={
                    lang === 'bn'
                      ? metaPlaceholderBn || 'ঐচ্ছিক তথ্য'
                      : metaPlaceholderEn || 'Optional highlight'
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1220] focus:border-[#0F3D2E] focus:outline-none"
                />
              </div>
            </div>
          </div>
        )}

        <div>
          <label htmlFor={`${formId}-service`} className="mb-1.5 block text-xs font-semibold text-[#0B1220]">
            {lang === 'bn'
              ? dropdownLabelBn || 'সার্ভিস / প্যাকেজ নির্বাচন করুন *'
              : dropdownLabelEn || 'Select Service, Offer, or Package *'}
          </label>
          <select
            id={`${formId}-service`}
            value={service}
            onChange={(e) => setService(e.target.value)}
            required
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0B1220] transition-colors focus:border-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]/20"
          >
            {effectiveServiceOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div className={`grid gap-4 ${compact ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 sm:grid-cols-2'}`}>
          <div>
            <label htmlFor={`${formId}-name`} className="mb-1.5 block text-xs font-semibold text-[#0B1220]">
              {lang === 'bn' ? 'আসল পূর্ণ নাম *' : 'Original Full Name *'}
            </label>
            <input
              id={`${formId}-name`}
              type="text"
              required
              maxLength={120}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={lang === 'bn' ? 'যেমন: তারেক রহমান' : 'e.g., Tanvir Ahmed'}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0B1220] placeholder:text-slate-400 focus:border-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]/20"
            />
          </div>

          <div>
            <label htmlFor={`${formId}-email`} className="mb-1.5 block text-xs font-semibold text-[#0B1220]">
              {lang === 'bn' ? 'ইমেইল ঠিকানা *' : 'Email Address *'}
            </label>
            <input
              id={`${formId}-email`}
              type="email"
              required
              maxLength={160}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0B1220] placeholder:text-slate-400 focus:border-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]/20"
            />
          </div>

          <div>
            <label htmlFor={`${formId}-phone`} className="mb-1.5 block text-xs font-semibold text-[#0B1220]">
              {lang === 'bn' ? 'ফোন / হোয়াটসঅ্যাপ' : 'Phone / WhatsApp'}
            </label>
            <input
              id={`${formId}-phone`}
              type="tel"
              maxLength={40}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+880 1XXX-XXXXXX"
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0B1220] placeholder:text-slate-400 focus:border-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]/20"
            />
          </div>

          {!pirojpurBoardType && (
            <div>
              <label htmlFor={`${formId}-org`} className="mb-1.5 block text-xs font-semibold text-[#0B1220]">
                {lang === 'bn' ? 'প্রতিষ্ঠান বা এলাকা' : 'Business / Brand / Area'}
              </label>
              <input
                id={`${formId}-org`}
                type="text"
                maxLength={140}
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                placeholder={lang === 'bn' ? 'ব্র্যান্ড বা পিরোজপুর এলাকা' : 'Company, Brand, or Area'}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0B1220] placeholder:text-slate-400 focus:border-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]/20"
              />
            </div>
          )}
        </div>

        <div>
          <label htmlFor={`${formId}-msg`} className="mb-1.5 block text-xs font-semibold text-[#0B1220]">
            {lang === 'bn' ? 'বিস্তারিত বিবরণ (রাজনৈতিক বিষয় সম্পূর্ণ নিষিদ্ধ) *' : 'Detailed Description (Strictly Non-Political) *'}
          </label>
          <textarea
            id={`${formId}-msg`}
            required
            rows={compact ? 3 : 4}
            maxLength={2500}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={
              lang === 'bn'
                ? 'সঠিক ও অ-রাজনৈতিক তথ্য স্পষ্টভাবে লিখুন...'
                : 'Provide clear, original, non-political details...'
            }
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0B1220] placeholder:text-slate-400 focus:border-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]/20"
          />
        </div>

        {/* File upload for DOC, DOCX, JPEG, PNG, PDF */}
        <div className="rounded-lg border border-dashed border-slate-300 bg-[#F8F9FA] p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs text-slate-600">
              <Upload className="h-4 w-4 text-[#0F3D2E]" />
              <span>
                {lang === 'bn'
                  ? 'ছবি বা ডকুমেন্ট আপলোড (DOC, JPEG, PNG, PDF — সর্বোচ্চ ৪ MB)'
                  : 'Attach Photo or Document (DOC, DOCX, JPEG, PNG, PDF · Max 4 MB)'}
              </span>
            </div>
            <label className="cursor-pointer rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-[#0B1220] transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0">
              {lang === 'bn' ? 'ফাইল বাছাই' : 'Choose File'}
              <input
                type="file"
                accept=".doc,.docx,.jpeg,.jpg,.png,.pdf"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>
          </div>
          {attachment && (
            <div className="mt-2.5 flex items-center justify-between rounded-md border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700">
              <span className="flex items-center gap-2 truncate">
                <FileText className="h-3.5 w-3.5 shrink-0 text-[#0F3D2E]" />
                <span className="truncate font-medium">{attachment.name}</span>
                <span className="font-mono text-slate-400 tabular-nums">
                  ({Math.max(1, Math.round(attachment.size / 1024))} KB)
                </span>
              </span>
              <button
                type="button"
                onClick={() => setAttachment(null)}
                aria-label="Remove attachment"
                className="ml-2 text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}
          {fileError && <p className="mt-2 text-xs font-medium text-red-700">{fileError}</p>}
        </div>

        {/* Multi-layer Human-Only Verification against AI agents & automated bots */}
        <div className="rounded-lg border border-slate-200 bg-[#F8F9FA] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#0B1220]">
              <ShieldCheck className="h-4 w-4 text-[#0F3D2E]" />
              <span>
                {lang === 'bn'
                  ? 'হিউম্যান-অনলি নিরাপত্তা যাচাই (AI ও বট ব্লকড)'
                  : 'Human-Only Verification (AI Agents & Bots Blocked)'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => void loadChallenge()}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-[#0B1220] whitespace-nowrap shrink-0"
            >
              <RefreshCw className="h-3 w-3" />
              {lang === 'bn' ? 'নতুন কোড' : 'Refresh'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
            <div className="flex items-center gap-2.5">
              <canvas
                ref={canvasRef}
                width={150}
                height={42}
                className="rounded-md border border-slate-300 bg-slate-100 shrink-0"
                aria-label="Visual arithmetic verification"
              />
              <input
                type="number"
                inputMode="numeric"
                required
                value={humanAnswer}
                onChange={(e) => setHumanAnswer(e.target.value)}
                placeholder={lang === 'bn' ? 'উত্তর' : 'Answer'}
                aria-label="Human verification result"
                className="w-24 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-mono tabular-nums text-[#0B1220] focus:border-[#0F3D2E] focus:outline-none"
              />
            </div>

            <div>
              <div
                ref={trackRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                role="slider"
                aria-label="Slide across to verify human interaction"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={sliderProgress}
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowRight') {
                    setSliderProgress(100);
                    setPointerSamples((p) => Math.max(p, 6));
                  }
                }}
                className="relative h-10 select-none overflow-hidden rounded-md border border-slate-300 bg-white cursor-ew-resize touch-none"
              >
                <div
                  className="absolute inset-y-0 left-0 bg-[#0F3D2E]/15 transition-none"
                  style={{ width: `${sliderProgress}%` }}
                />
                <div className="relative z-10 flex h-full items-center justify-center px-10 text-xs font-medium text-slate-600 pointer-events-none">
                  {sliderProgress >= 96
                    ? lang === 'bn'
                      ? 'মানুষ যাচাই সম্পন্ন'
                      : 'Human Gesture Verified'
                    : lang === 'bn'
                    ? 'ডানে টেনে যাচাই করুন →'
                    : 'Drag right to verify human →'}
                </div>
                <div
                  className="absolute top-1 bottom-1 z-20 flex w-8 items-center justify-center rounded bg-[#0F3D2E] text-white text-xs font-semibold shadow-sm"
                  style={{ left: `calc(${sliderProgress}% - ${(sliderProgress / 100) * 32}px + 2px)` }}
                >
                  →
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Non-Political & Original User Rule Checkbox (when required on /pirojpur) */}
        {requireCommunityRules && (
          <label className="flex items-start gap-3 cursor-pointer rounded-lg border border-amber-200 bg-amber-50/70 p-3 text-xs leading-relaxed text-amber-950">
            <input
              type="checkbox"
              checked={communityRulesAccepted}
              onChange={(e) => setCommunityRulesAccepted(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-amber-400 text-[#0F3D2E] focus:ring-[#0F3D2E]"
            />
            <span className="flex items-start gap-1.5">
              <Ban className="h-3.5 w-3.5 shrink-0 text-amber-800 mt-0.5" />
              <span>
                {lang === 'bn'
                  ? 'কমিউনিটি নিয়ম: আমি নিশ্চিত করছি যে আমি একজন প্রকৃত ও আসল ব্যবহারকারী এবং সাধারণ নীতিমালা মেনে চলছি। যেকোনো রাজনৈতিক আলোচনা করলে আজীবনের জন্য নিষিদ্ধ (Lifetime Ban) করা হবে।'
                  : 'Original User & Non-Political Rule: I confirm I am an original general user following community guidelines, and I understand that any political conversation results in a permanent lifetime ban.'}
              </span>
            </span>
          </label>
        )}

        {/* Mandatory Privacy Rules Consent */}
        <label className="flex items-start gap-3 cursor-pointer rounded-lg border border-slate-200 bg-white p-3 text-xs leading-relaxed text-slate-600">
          <input
            type="checkbox"
            checked={privacyAccepted}
            onChange={(e) => setPrivacyAccepted(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#0F3D2E] focus:ring-[#0F3D2E]"
          />
          <span>
            {lang === 'bn'
              ? 'আমি সম্মত হচ্ছি যে EK’s info & Tech-এর কঠোর গোপনীয়তা নীতি প্রযোজ্য হবে: কোনো তথ্য তৃতীয় পক্ষের কাছে হস্তান্তর করা হয় না এবং সর্বোচ্চ ৬ মাস (১৮০ দিন) পর স্বয়ংক্রিয়ভাবে মুছে ফেলা হয়।'
              : 'I agree to the strict privacy & confidentiality rules: records and uploaded documents are never passed to third parties and are retained for no more than 6 months (180 days).'}
          </span>
        </label>

        {staticFallbackMode && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-900"
          >
            <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
            <span>
              {lang === 'bn'
                ? 'সার্ভার সংযোগ বিচ্ছিন্ন। এখানে আবেদন জমা দেওয়া যাচ্ছে না; আপনার তথ্য পাঠানো হয়নি।'
                : 'The submission service is offline. This form cannot submit right now; your information has not been sent.'}
            </span>
          </div>
        )}

        {submitError && (
          <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800">
            <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{submitError}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting || staticFallbackMode}
          className="w-full rounded-xl bg-[#0F3D2E] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#17513D] disabled:opacity-60 whitespace-nowrap"
        >
          {submitting
            ? lang === 'bn'
              ? 'যাচাই ও প্রেরণ হচ্ছে...'
              : 'Verifying & Sending Securely...'
            : lang === 'bn'
            ? 'নিরাপদে জমা দিন'
            : 'Submit Verified Entry'}
        </button>
      </form>
    </div>
  );
};
