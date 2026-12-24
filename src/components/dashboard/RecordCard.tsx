import { motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import type { ScreeningRecord } from '../../types';
import { formatAge, formatScreeningTime, initials, needsGrowthRecheck, statusLabel } from './ui';

interface RecordCardProps {
  record: ScreeningRecord;
  onOpen: () => void;
  /** Tampilkan NIK dan status gizi (tab Riwayat). */
  detailed?: boolean;
}

export const RecordCard = ({ record, onOpen, detailed = false }: RecordCardProps) => {
  const { patientData } = record;
  const category =
    record.patientCategory || (patientData.pregnancyStatus === 'Pregnant' ? 'Ibu Hamil' : 'Anak');
  const isPending = record.validationStatus === 'pending';
  const issuesCount = record.oralAnalyses.flatMap((a) => a.analysisResult?.issues || []).length;

  return (
    <motion.button
      type="button"
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.99 }}
      transition={{ type: 'spring', stiffness: 450, damping: 28 }}
      onClick={onOpen}
      className="w-full text-left bg-white rounded-[20px] p-4 sm:p-5 flex items-center justify-between gap-3 shadow-[0_4px_16px_rgba(15,23,42,0.03)] hover:shadow-[0_10px_24px_rgba(15,23,42,0.07)] border border-slate-200/60 hover:border-slate-300 transition-shadow cursor-pointer group"
    >
      <span className="flex items-center gap-3 sm:gap-4 min-w-0">
        <span className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#486581] text-white font-bold flex items-center justify-center text-[15px] shadow-xs flex-shrink-0">
          {initials(patientData.name)}
        </span>
        <span className="flex flex-col min-w-0">
          <span className="font-bold text-[15px] sm:text-[16px] text-[#0F172A] group-hover:text-[#2F4156] transition-colors">
            {patientData.name}{' '}
            <span className="font-medium text-[13px] text-[#64748B] whitespace-nowrap">
              {formatAge(patientData.dob, 'short', new Date(record.date))}
            </span>
          </span>
          <span className="text-[13px] text-[#64748B]">
            {category} · {formatScreeningTime(record.date)}
          </span>
          {detailed && (
            <span className="text-[13px] text-[#64748B] mt-0.5">
              <span className="font-mono text-[12px]">NIK {patientData.nik}</span>
              <span className="block sm:inline">
                <span className="hidden sm:inline"> · </span>
                Status gizi:{' '}
                {needsGrowthRecheck(record) ? 'perlu dihitung ulang' : statusLabel(record.healthReport.nutritionResult)}
              </span>
            </span>
          )}
        </span>
      </span>

      <span className="flex items-center gap-3 flex-shrink-0">
        <span
          className={`${
            isPending ? 'bg-[#4A2020]' : 'bg-[#3C6E71]'
          } text-white text-[12px] font-semibold px-3 sm:px-4 py-1.5 rounded-full whitespace-nowrap shadow-xs`}
        >
          {!isPending ? 'Tervalidasi' : issuesCount > 0 ? `${issuesCount} temuan` : 'Perlu validasi'}
        </span>
        <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform hidden sm:block" />
      </span>
    </motion.button>
  );
};
