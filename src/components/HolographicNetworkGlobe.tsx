import React, { useEffect, useRef, useState } from 'react';
import { Globe, Pause, Play } from 'lucide-react';
import type { Language } from '../types/app';

interface HolographicNetworkGlobeProps {
  lang: Language;
}

interface GlobeHub {
  id: string;
  cityEn: string;
  cityBn: string;
  roleEn: string;
  roleBn: string;
  lat: number;
  lon: number;
  backlinksLabel: string;
  reachMetric: string;
}

const GLOBE_HUBS: GlobeHub[] = [
  {
    id: 'pirojpur',
    cityEn: 'Pirojpur 8500',
    cityBn: 'পিরোজপুর ৮৫০০',
    roleEn: 'Origin Hub · Strategy & Private AI',
    roleBn: 'মূল কেন্দ্র · স্ট্র্যাটেজি ও প্রাইভেট AI',
    lat: 22.58,
    lon: 89.97,
    backlinksLabel: 'Origin Seed Node',
    reachMetric: 'thepirojpur.com',
  },
  {
    id: 'dhaka',
    cityEn: 'Dhaka',
    cityBn: 'ঢাকা',
    roleEn: 'Enterprise Commerce & Automation',
    roleBn: 'এন্টারপ্রাইজ কমার্স ও অটোমেশন',
    lat: 23.81,
    lon: 90.41,
    backlinksLabel: '420+ Regional Links',
    reachMetric: '4.2M Monthly Reach',
  },
  {
    id: 'singapore',
    cityEn: 'Singapore',
    cityBn: 'সিঙ্গাপুর',
    roleEn: 'ASEAN Cloud & Edge Routing',
    roleBn: 'আসিয়ান ক্লাউড ও এজ রাউটিং',
    lat: 1.35,
    lon: 103.82,
    backlinksLabel: '185+ Tech Citations',
    reachMetric: 'Cloudflare Edge',
  },
  {
    id: 'london',
    cityEn: 'London',
    cityBn: 'লন্ডন',
    roleEn: 'Health-Tech & Clinical RLHF',
    roleBn: 'হেলথ-টেক ও ক্লিনিকাল RLHF',
    lat: 51.51,
    lon: -0.13,
    backlinksLabel: '240+ Medical Backlinks',
    reachMetric: 'Clinical AI Trust',
  },
  {
    id: 'newyork',
    cityEn: 'New York',
    cityBn: 'নিউ ইয়র্ক',
    roleEn: 'AEO Search & Brand Authority',
    roleBn: 'AEO সার্চ ও ব্র্যান্ড অথরিটি',
    lat: 40.71,
    lon: -74.01,
    backlinksLabel: '310+ Authority Links',
    reachMetric: 'Global Search Index',
  },
  {
    id: 'tokyo',
    cityEn: 'Tokyo',
    cityBn: 'টোকিও',
    roleEn: 'LLM Evaluation & Analytics',
    roleBn: 'LLM ইভ্যালুয়েশন ও অ্যানালিটিক্স',
    lat: 35.68,
    lon: 139.69,
    backlinksLabel: '160+ Research Nodes',
    reachMetric: '99.4% Benchmark',
  },
];

// Stylized landmass node coordinates (lat, lon) to trace recognizable holographic continents
const CONTINENT_POINTS: Array<[number, number]> = [
  // North America
  [60, -135], [55, -125], [48, -122], [38, -122], [32, -117], [24, -110], [20, -100],
  [26, -80], [34, -77], [41, -74], [45, -67], [52, -56], [58, -78], [62, -95],
  // South America
  [10, -74], [5, -77], [-4, -81], [-14, -76], [-24, -70], [-38, -68], [-50, -68],
  [-36, -56], [-23, -43], [-12, -38], [-3, -44], [5, -55],
  // Europe
  [37, -9], [43, -9], [48, -4], [51, 0], [56, 8], [60, 5], [64, 15], [60, 25],
  [54, 18], [46, 14], [41, 14], [38, 24], [44, 28],
  // Africa
  [35, -6], [33, 10], [31, 30], [20, 38], [11, 49], [0, 42], [-12, 40], [-26, 32],
  [-34, 19], [-22, 14], [-8, 13], [4, 9], [6, -5], [15, -17],
  // Asia
  [55, 38], [58, 60], [62, 85], [65, 115], [62, 145], [50, 140], [38, 128], [35, 139],
  [31, 121], [22, 114], [14, 108], [1, 104], [14, 100], [22, 90], [23, 88], [18, 73],
  [8, 77], [24, 67], [26, 55], [32, 45], [40, 50],
  // Australia
  [-12, 131], [-18, 122], [-31, 115], [-35, 138], [-37, 145], [-28, 153], [-18, 146],
];

const ARC_PAIRS: Array<[string, string]> = [
  ['pirojpur', 'dhaka'],
  ['pirojpur', 'singapore'],
  ['pirojpur', 'london'],
  ['pirojpur', 'newyork'],
  ['pirojpur', 'tokyo'],
  ['london', 'newyork'],
  ['singapore', 'tokyo'],
  ['dhaka', 'london'],
];

function projectPoint(latDeg: number, lonDeg: number, rotLonDeg: number, radius: number, tiltDeg = 16) {
  const lat = (latDeg * Math.PI) / 180;
  const lon = ((lonDeg - rotLonDeg) * Math.PI) / 180;
  const tilt = (tiltDeg * Math.PI) / 180;

  const x0 = Math.cos(lat) * Math.sin(lon);
  const y0 = Math.sin(lat);
  const z0 = Math.cos(lat) * Math.cos(lon);

  const y1 = y0 * Math.cos(tilt) - z0 * Math.sin(tilt);
  const z1 = y0 * Math.sin(tilt) + z0 * Math.cos(tilt);

  return {
    x: x0 * radius,
    y: -y1 * radius,
    z: z1,
    visible: z1 > -0.12,
  };
}

export const HolographicNetworkGlobe: React.FC<HolographicNetworkGlobeProps> = ({ lang }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [selectedHubId, setSelectedHubId] = useState<string>('pirojpur');
  const [isRotating, setIsRotating] = useState<boolean>(true);
  const [viewMode, setViewMode] = useState<'interactive' | 'artwork'>('interactive');
  const [imgFailed, setImgFailed] = useState<boolean>(false);

  const selectedHub = GLOBE_HUBS.find((h) => h.id === selectedHubId) ?? GLOBE_HUBS[0];
  const rotationRef = useRef<number>(82);
  const selectedIdRef = useRef<string>(selectedHubId);
  const rotatingRef = useRef<boolean>(isRotating);

  useEffect(() => {
    selectedIdRef.current = selectedHubId;
    const target = GLOBE_HUBS.find((h) => h.id === selectedHubId);
    if (target) {
      rotationRef.current = target.lon - 10;
    }
  }, [selectedHubId]);

  useEffect(() => {
    rotatingRef.current = isRotating;
  }, [isRotating]);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setIsRotating(false);
      rotatingRef.current = false;
    }
  }, []);

  useEffect(() => {
    if (viewMode !== 'interactive') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let pulsePhase = 0;

    const renderFrame = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = canvas.clientWidth || 440;
      const height = canvas.clientHeight || 360;
      if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;
      const radius = Math.min(width, height) * 0.36;

      // Deep holographic aura gradient
      const bgGlow = ctx.createRadialGradient(cx, cy, radius * 0.18, cx, cy, radius * 1.45);
      bgGlow.addColorStop(0, 'rgba(34, 197, 94, 0.20)');
      bgGlow.addColorStop(0.55, 'rgba(15, 61, 46, 0.45)');
      bgGlow.addColorStop(1, 'rgba(7, 26, 20, 0)');
      ctx.fillStyle = bgGlow;
      ctx.fillRect(0, 0, width, height);

      // Outer orbital holographic rings
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.24);
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.24)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(0, 0, radius * 1.24, radius * 0.42, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.rotate(0.46);
      ctx.strokeStyle = 'rgba(74, 222, 128, 0.22)';
      ctx.beginPath();
      ctx.ellipse(0, 0, radius * 1.18, radius * 0.34, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Globe body sphere fill
      const sphereGrad = ctx.createRadialGradient(
        cx - radius * 0.28,
        cy - radius * 0.28,
        radius * 0.1,
        cx,
        cy,
        radius
      );
      sphereGrad.addColorStop(0, 'rgba(26, 95, 70, 0.92)');
      sphereGrad.addColorStop(0.65, 'rgba(12, 49, 36, 0.95)');
      sphereGrad.addColorStop(1, 'rgba(6, 25, 18, 0.98)');
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fillStyle = sphereGrad;
      ctx.fill();
      ctx.strokeStyle = 'rgba(110, 231, 183, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      const rot = rotationRef.current;

      // Latitude grid rings
      ctx.lineWidth = 0.7;
      for (let lat = -60; lat <= 60; lat += 30) {
        ctx.beginPath();
        let started = false;
        for (let lon = -180; lon <= 180; lon += 8) {
          const p = projectPoint(lat, lon, rot, radius);
          if (p.z > 0) {
            if (!started) {
              ctx.moveTo(cx + p.x, cy + p.y);
              started = true;
            } else {
              ctx.lineTo(cx + p.x, cy + p.y);
            }
          } else {
            started = false;
          }
        }
        ctx.strokeStyle = lat === 0 ? 'rgba(251, 191, 36, 0.30)' : 'rgba(110, 231, 183, 0.18)';
        ctx.stroke();
      }

      // Longitude meridian arcs
      for (let lon = -180; lon < 180; lon += 30) {
        ctx.beginPath();
        let started = false;
        for (let lat = -85; lat <= 85; lat += 6) {
          const p = projectPoint(lat, lon, rot, radius);
          if (p.z > 0) {
            if (!started) {
              ctx.moveTo(cx + p.x, cy + p.y);
              started = true;
            } else {
              ctx.lineTo(cx + p.x, cy + p.y);
            }
          } else {
            started = false;
          }
        }
        ctx.strokeStyle = 'rgba(110, 231, 183, 0.16)';
        ctx.stroke();
      }

      // Holographic continent dot matrix
      for (const [lat, lon] of CONTINENT_POINTS) {
        const p = projectPoint(lat, lon, rot, radius);
        if (p.z > 0) {
          const alpha = 0.25 + p.z * 0.55;
          ctx.fillStyle = `rgba(134, 239, 172, ${alpha.toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(cx + p.x, cy + p.y, 1.9, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Glowing backlink connection arcs between global hubs
      for (const [fromId, toId] of ARC_PAIRS) {
        const fromHub = GLOBE_HUBS.find((h) => h.id === fromId);
        const toHub = GLOBE_HUBS.find((h) => h.id === toId);
        if (!fromHub || !toHub) continue;

        const p1 = projectPoint(fromHub.lat, fromHub.lon, rot, radius);
        const p2 = projectPoint(toHub.lat, toHub.lon, rot, radius);
        const isHighlighted =
          selectedIdRef.current === fromId || selectedIdRef.current === toId;

        if (!p1.visible && !p2.visible) continue;

        const mx = (p1.x + p2.x) / 2;
        const my = (p1.y + p2.y) / 2;
        const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
        const lift = Math.max(24, dist * 0.42);
        const norm = Math.hypot(mx, my) || 1;
        const ctrlX = cx + mx + (mx / norm) * lift;
        const ctrlY = cy + my + (my / norm) * lift - lift * 0.2;

        ctx.beginPath();
        ctx.moveTo(cx + p1.x, cy + p1.y);
        ctx.quadraticCurveTo(ctrlX, ctrlY, cx + p2.x, cy + p2.y);
        ctx.strokeStyle = isHighlighted
          ? 'rgba(251, 191, 36, 0.92)'
          : 'rgba(110, 231, 183, 0.42)';
        ctx.lineWidth = isHighlighted ? 2 : 1.1;
        ctx.stroke();

        // Traveling holographic data packet along active arc
        const t = (pulsePhase + (fromId.length + toId.length) * 0.13) % 1;
        const omt = 1 - t;
        const px = omt * omt * (cx + p1.x) + 2 * omt * t * ctrlX + t * t * (cx + p2.x);
        const py = omt * omt * (cy + p1.y) + 2 * omt * t * ctrlY + t * t * (cy + p2.y);

        ctx.beginPath();
        ctx.arc(px, py, isHighlighted ? 3.2 : 2.1, 0, Math.PI * 2);
        ctx.fillStyle = isHighlighted ? '#FDE047' : '#86EFAC';
        ctx.fill();
      }

      // Draw interactive hub nodes
      for (const hub of GLOBE_HUBS) {
        const p = projectPoint(hub.lat, hub.lon, rot, radius);
        if (p.z < -0.05) continue;

        const isSelected = hub.id === selectedIdRef.current;
        const nodeX = cx + p.x;
        const nodeY = cy + p.y;

        ctx.beginPath();
        ctx.arc(nodeX, nodeY, isSelected ? 7.5 : 5, 0, Math.PI * 2);
        ctx.fillStyle = isSelected ? 'rgba(251, 191, 36, 0.28)' : 'rgba(110, 231, 183, 0.22)';
        ctx.fill();

        ctx.beginPath();
        ctx.arc(nodeX, nodeY, isSelected ? 3.8 : 2.6, 0, Math.PI * 2);
        ctx.fillStyle = isSelected ? '#FDE047' : '#6EE7B7';
        ctx.fill();

        if (p.z > 0.12 || isSelected) {
          ctx.font = '600 10.5px ui-sans-serif, system-ui, sans-serif';
          ctx.fillStyle = isSelected ? '#FEF08A' : 'rgba(236, 253, 245, 0.9)';
          ctx.fillText(hub.cityEn, nodeX + 8, nodeY + 3);
        }
      }

      ctx.restore();

      if (rotatingRef.current) {
        rotationRef.current = (rotationRef.current + 0.18) % 360;
        pulsePhase = (pulsePhase + 0.008) % 1;
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);
    return () => window.cancelAnimationFrame(rafId);
  }, [viewMode]);

  return (
    <div className="flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-[#1E4B3B] bg-gradient-to-br from-[#071F17] via-[#0F3D2E] to-[#1B4332] text-white shadow-sm">
      {/* Header Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-3.5">
        <div className="flex items-center gap-2">
          <Globe className="h-4 w-4 text-[#FDE047]" />
          <p className="text-xs font-semibold text-white">
            {lang === 'bn'
              ? 'হলোগ্রাফিক নেটওয়ার্ক গ্লোব · বৈশ্বিক ডিজিটাল রিচ ও ব্যাকলিংক'
              : 'Holographic Network Globe · Global Reach & Backlinks'}
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setViewMode(viewMode === 'interactive' ? 'artwork' : 'interactive')}
            className="rounded-lg border border-white/20 bg-white/10 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-white/20 transition-colors whitespace-nowrap"
          >
            {viewMode === 'interactive'
              ? lang === 'bn'
                ? '8K ভিজ্যুয়াল'
                : '8K Visual'
              : lang === 'bn'
              ? 'লাইভ 3D গ্লোব'
              : 'Live 3D Globe'}
          </button>

          {viewMode === 'interactive' && (
            <button
              type="button"
              onClick={() => setIsRotating((prev) => !prev)}
              aria-label={isRotating ? 'Pause globe rotation' : 'Play globe rotation'}
              className="inline-flex items-center gap-1 rounded-lg border border-white/20 bg-white/10 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-white/20 transition-colors"
            >
              {isRotating ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
              <span>{isRotating ? 'Pause' : 'Rotate'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Holographic Viewport */}
      <div className="relative flex-1 min-h-[290px] w-full overflow-hidden">
        {viewMode === 'interactive' ? (
          <>
            {!imgFailed && (
              <img
                src="/src/assets/images/holographic_earth_nodes_1797337076911.jpg"
                alt="Holographic Earth backdrop with glowing network lines"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20 mix-blend-screen"
              />
            )}
            <canvas
              ref={canvasRef}
              aria-label="Rotating holographic Earth made of glowing connection lines representing global digital reach and backlinks"
              className="relative z-10 h-full min-h-[290px] w-full"
            />
          </>
        ) : !imgFailed ? (
          <img
            src="/src/assets/images/holographic_earth_nodes_1797337076911.jpg"
            alt="Cinematic 8K rotating holographic Earth made of glowing connection lines representing global digital reach and backlinks"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full min-h-[290px] w-full object-cover"
          />
        ) : (
          <div className="flex h-full min-h-[290px] items-center justify-center p-6 text-xs text-white/80">
            Holographic Network Globe · Global Reach & Backlink Matrix
          </div>
        )}
      </div>

      {/* Interactive Hub Selector & Reach Readout */}
      <div className="space-y-3 border-t border-white/10 bg-black/25 px-5 py-4">
        <div className="flex flex-wrap gap-1.5">
          {GLOBE_HUBS.map((hub) => {
            const active = hub.id === selectedHub.id;
            return (
              <button
                key={hub.id}
                type="button"
                onClick={() => setSelectedHubId(hub.id)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#F59E0B] text-[#071F17] font-semibold'
                    : 'border border-white/15 bg-white/5 text-white/80 hover:bg-white/15 hover:text-white'
                }`}
              >
                {lang === 'bn' ? hub.cityBn : hub.cityEn}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div>
            <p className="font-semibold text-[#FDE68A]">
              {lang === 'bn' ? selectedHub.cityBn : selectedHub.cityEn} ·{' '}
              <span className="font-normal text-white/90">
                {lang === 'bn' ? selectedHub.roleBn : selectedHub.roleEn}
              </span>
            </p>
          </div>
          <p className="font-mono text-[11px] text-emerald-300 tabular-nums">
            {selectedHub.backlinksLabel} · {selectedHub.reachMetric}
          </p>
        </div>
      </div>
    </div>
  );
};
