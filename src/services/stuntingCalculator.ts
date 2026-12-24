import { WHO_TABLES } from '../data/whoGrowthTables';

type Sex = 'Male' | 'Female';
type LMS = readonly [L: number, M: number, S: number];

/** Penanda pada rekam pasien: tabel acuan yang dipakai saat status pertumbuhan dihitung. */
export const GROWTH_REFERENCE = {
  underFive: 'WHO 2006',
  fiveAndOver: 'WHO 2007',
} as const;

const NOT_APPLICABLE = { zScore: null, status: 'Not Applicable' };
const NOT_AVAILABLE = { zScore: null, status: 'Data Not Available' };

// WHO Anthro membulatkan Z-score ke 2 desimal sebelum menentukan kategori
const round2 = (value: number) => Math.round(value * 100) / 100;

const lmsZScore = (measure: number, [L, M, S]: LMS): number =>
  L === 0 ? Math.log(measure / M) / S : (Math.pow(measure / M, L) - 1) / (L * S);

const lmsMeasure = ([L, M, S]: LMS, z: number): number =>
  L === 0 ? M * Math.exp(S * z) : M * Math.pow(1 + L * S * z, 1 / L);

/** Z-score untuk indikator berat badan. Di luar +-3 SD, WHO memakai jarak antara 2 SD dan 3 SD. */
const weightZScore = (weight: number, lms: LMS): number => {
  const z = lmsZScore(weight, lms);
  if (z > 3) {
    const sd3 = lmsMeasure(lms, 3);
    return 3 + (weight - sd3) / (sd3 - lmsMeasure(lms, 2));
  }
  if (z < -3) {
    const sd3 = lmsMeasure(lms, -3);
    return -3 + (weight - sd3) / (lmsMeasure(lms, -2) - sd3);
  }
  return z;
};

/** TB/U (PB/U di bawah 24 bulan). Usia dalam bulan penuh, 0-60. */
export const calculateStuntingStatus = (ageInMonths: number, heightCm: number, gender: Sex) => {
  if (ageInMonths > 60) return NOT_APPLICABLE;
  const tables = WHO_TABLES[gender];
  const row = ageInMonths < 24 ? tables.lengthForAge[ageInMonths] : tables.heightForAge[ageInMonths - 24];
  if (!row || !(heightCm > 0)) return NOT_AVAILABLE;
  const zScore = round2(lmsZScore(heightCm, [1, row[0], row[1]]));
  let status = 'Normal';
  if (zScore < -3) status = 'Sangat Pendek (Stunting Berat)';
  else if (zScore < -2) status = 'Pendek (Stunting)';
  return { zScore, status };
};

/** BB/U. Usia dalam bulan penuh, 0-60. */
export const calculateWeightStatus = (ageInMonths: number, weightKg: number, gender: Sex) => {
  if (ageInMonths > 60) return NOT_APPLICABLE;
  const lms = WHO_TABLES[gender].weightForAge[ageInMonths];
  if (!lms || !(weightKg > 0)) return NOT_AVAILABLE;
  const zScore = round2(weightZScore(weightKg, lms));
  let status = 'Berat Badan Normal';
  if (zScore < -3) status = 'Berat Badan Sangat Kurang';
  else if (zScore < -2) status = 'Berat Badan Kurang';
  return { zScore, status };
};

/** BB/PB (di bawah 24 bulan, 45-110 cm) atau BB/TB (24-60 bulan, 65-120 cm). */
export const calculateWastingStatus = (ageInMonths: number, heightCm: number, weightKg: number, gender: Sex) => {
  if (ageInMonths > 60) return NOT_APPLICABLE;
  const tables = WHO_TABLES[gender];
  const [rows, startCm] = ageInMonths < 24 ? [tables.weightForLength, 45] : [tables.weightForHeight, 65];

  // Tabel berjarak 0,5 cm; nilai di antaranya diinterpolasi
  const position = (heightCm - startCm) / 0.5;
  const lower = rows[Math.floor(position)];
  const upper = rows[Math.ceil(position)];
  if (!lower || !upper || !(weightKg > 0)) return NOT_AVAILABLE;
  const fraction = position - Math.floor(position);
  const between = (i: 0 | 1) => lower[i] + (upper[i] - lower[i]) * fraction;

  const zScore = round2(weightZScore(weightKg, [tables.weightForStatureL, between(0), between(1)]));
  let status = 'Gizi Baik';
  if (zScore < -3) status = 'Gizi Buruk (Wasting Berat)';
  else if (zScore < -2) status = 'Gizi Kurang (Wasting)';
  return { zScore, status };
};

export const calculateLilaStatus = (armCircumferenceCm: number): string => {
    if (isNaN(armCircumferenceCm) || armCircumferenceCm <= 0) return 'Data Tidak Valid';
    if (armCircumferenceCm < 11.5) return 'Gizi Buruk'; 
    if (armCircumferenceCm <= 12.4) return 'Gizi Kurang';
    return 'Gizi Baik';
};

// --- IBU HAMIL / DEWASA ---

export const calculateAdultBMIStatus = (bmi: number): string => {
    if (bmi < 18.5) return 'Gizi Kurang / KEK';
    if (bmi >= 18.5 && bmi < 25) return 'Normal';
    if (bmi >= 25 && bmi < 30) return 'Kelebihan Berat Badan';
    return 'Obesitas';
};

export const calculateAdultLilaStatus = (lila: number): { status: 'Risiko KEK' | 'Bukan Risiko KEK'; color: string } => {
    if (lila < 23.5) return { status: 'Risiko KEK', color: 'red' };
    return { status: 'Bukan Risiko KEK', color: 'green' };
};

// --- USIA 61-228 BULAN (WHO Growth Reference 2007) ---

export const calculateGrowthStatus = (ageInMonths: number, heightCm: number, gender: Sex) => {
    if (ageInMonths < 61) return { status: 'Not Applicable' };
    const p3 = WHO_TABLES[gender].heightP3From61[ageInMonths - 61];
    if (p3 === undefined) return { status: 'Data Not Available' };
    return { status: heightCm < p3 ? 'Perawakan Pendek' : 'Tinggi Badan Sesuai Usia' };
};

export const calculateBMI = (weightKg: number, heightCm: number) => {
    if (heightCm === 0) return 0;
    return weightKg / Math.pow(heightCm / 100, 2);
};

export const calculateBMIStatus = (ageInMonths: number, bmi: number, gender: Sex) => {
    if (ageInMonths < 61) return { status: 'Not Applicable' };
    const percentiles = WHO_TABLES[gender].bmiPercentilesFrom61[ageInMonths - 61];
    if (!percentiles) return { status: 'Data Not Available' };
    const [p3, p5, p85, p95] = percentiles;
    let status = 'Gizi Baik (Normal)';
    if (bmi < p3) status = 'Gizi Sangat Kurang (Sangat Kurus)';
    else if (bmi < p5) status = 'Gizi Kurang (Kurus)';
    else if (bmi > p95) status = 'Obesitas';
    else if (bmi > p85) status = 'Gizi Lebih (Gemuk)';
    return { status };
};
