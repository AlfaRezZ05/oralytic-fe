import { useEffect, useRef, useState } from 'react';
import { animate, useInView, useReducedMotion } from 'framer-motion';
import type { ScreeningRecord } from '../../types';

export const EASE_OUT = [0.16, 1, 0.3, 1] as const;

export type Tone = 'ok' | 'warn' | 'risk' | 'neutral';

export const TONE_STYLES: Record<Tone, { dot: string; text: string; soft: string; bar: string }> = {
  ok: { dot: 'bg-[#3F8F6B]', text: 'text-[#2F6F52]', soft: 'bg-[#3F8F6B]/10', bar: '#3F8F6B' },
  warn: { dot: 'bg-[#C08A2E]', text: 'text-[#8C6420]', soft: 'bg-[#C08A2E]/12', bar: '#C08A2E' },
  risk: { dot: 'bg-[#B5524A]', text: 'text-[#933F38]', soft: 'bg-[#B5524A]/10', bar: '#B5524A' },
  neutral: { dot: 'bg-[#8A96A3]', text: 'text-[#556170]', soft: 'bg-black/5', bar: '#8A96A3' },
};

/** Maps any nutrition / oral / WHO status string onto a visual tone. */
export const toneOf = (status: string | undefined | null): Tone => {
  if (!status) return 'neutral';
  const s = status.toLowerCase();
  if (s.includes('not applicable') || s.includes('not available') || s.includes('tidak diukur')) return 'neutral';
  if (s.includes('bukan')) return 'ok';
  if (
    s.includes('referral') || s.includes('rujukan') || s.includes('stunt') || s.includes('pendek') ||
    s.includes('buruk') || s.includes('kurang') || s.includes('kek') && !s.includes('bukan')
  ) return 'risk';
  if (s.includes('monitoring') || s.includes('risk') || s.includes('risiko') || s.includes('pemantauan')) return 'warn';
  return 'ok';
};

const LABELS: Record<string, string> = {
  Normal: 'Normal',
  Healthy: 'Sehat',
  'Needs Monitoring': 'Perlu pemantauan',
  'Needs Referral': 'Perlu rujukan',
  'At Risk of Caries': 'Berisiko karies',
  'Not Applicable': 'Tidak berlaku untuk usia ini',
  'Data Not Available': 'Data tidak tersedia',
  'Pendek (Stunted)': 'Pendek (Stunting)',
  'Gizi Kurang (Underweight)': 'Berat Badan Kurang',
  'Perbaikan Pertumbuhan (Borderline)': 'Membaik, mendekati batas',
};

/** Istilah temuan berbahasa Inggris dari data contoh dan AI -> istilah untuk layar. */
const FINDING_LABELS: Record<string, string> = {
  'Pregnancy gingivitis': 'Gingivitis kehamilan',
  'Dental caries on molar surface': 'Karies gigi geraham',
  'Plaque accumulation': 'Akumulasi plak',
  'Dental caries on pit and fissure surface penetrating into dentin': 'Karies mencapai dentin',
  'Dental caries on pit and fissure surface, limited to enamel': 'Karies terbatas pada email',
  'Acute gingivitis': 'Gingivitis akut',
  'TriPlaque: Old Plaque (>48h)': 'Plak lama (lebih dari 48 jam)',
};

export const findingLabel = (name: string) => FINDING_LABELS[name] ?? name;

export const statusLabel = (status: string) => LABELS[status] ?? status;

export const StatusTag = ({ status, size = 'sm' }: { status: string; size?: 'sm' | 'md' }) => {
  const tone = TONE_STYLES[toneOf(status)];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full ${tone.soft} ${tone.text} font-semibold whitespace-nowrap ${
        size === 'sm' ? 'px-2.5 py-1 text-[12px]' : 'px-3 py-1.5 text-[13px]'
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${tone.dot}`} />
      {statusLabel(status)}
    </span>
  );
};

/** Number that counts up once it scrolls into view. */
export const CountUp = ({ value, decimals = 0, className }: { value: number; decimals?: number; className?: string }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const [display, setDisplay] = useState(0);
  const from = useRef(0);

  useEffect(() => {
    if (!inView) return;
    if (reduce) {
      setDisplay(value);
      from.current = value;
      return;
    }
    const controls = animate(from.current, value, {
      duration: 1.1,
      ease: EASE_OUT,
      onUpdate: (v) => setDisplay(v),
    });
    from.current = value;
    return () => controls.stop();
  }, [inView, value, reduce]);

  return (
    <span ref={ref} className={`tabular-nums ${className ?? ''}`}>
      {display.toFixed(decimals)}
    </span>
  );
};

export const formatDate = (iso: string, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' }) =>
  new Date(iso).toLocaleDateString('id-ID', opts);

/** Usia dalam bulan penuh pada tanggal `at`, atau null jika tanggal lahir kosong / tidak valid. */
export const ageInMonths = (dob: string, at: Date = new Date()): number | null => {
  const birth = new Date(dob);
  if (!dob || Number.isNaN(birth.getTime())) return null;
  let months = (at.getFullYear() - birth.getFullYear()) * 12 + at.getMonth() - birth.getMonth();
  if (at.getDate() < birth.getDate()) months--;
  return Math.max(0, months);
};

/** Usia untuk layar: bulan untuk bayi di bawah 1 tahun, selebihnya tahun. */
export const formatAge = (dob: string, style: 'short' | 'long' = 'short', at?: Date): string => {
  const months = ageInMonths(dob, at);
  if (months === null) return '—';
  const [monthUnit, yearUnit] = style === 'short' ? ['bln', 'th'] : ['bulan', 'tahun'];
  if (months < 1) return `< 1 ${monthUnit}`;
  return months < 12 ? `${months} ${monthUnit}` : `${Math.floor(months / 12)} ${yearUnit}`;
};

/** Status pertumbuhan anak dari versi lama aplikasi, sebelum memakai tabel WHO. */
export const needsGrowthRecheck = (record: ScreeningRecord): boolean =>
  record.patientCategory !== 'Ibu Hamil' &&
  record.patientData.pregnancyStatus !== 'Pregnant' &&
  !record.healthReport.growthReference;

export const isToday = (iso: string) => new Date(iso).toDateString() === new Date().toDateString();

/** "Hari ini, 16.04" atau "31 Jan 2027, 16.04". */
export const formatScreeningTime = (iso: string): string => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Waktu tidak tercatat';
  const time = date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  return `${isToday(iso) ? 'Hari ini' : formatDate(iso)}, ${time}`;
};

export const initials = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');
