import React, { useState } from 'react';
import { Bookmark, ArrowUpRight, GraduationCap, Clock } from 'lucide-react';
import { Scholarship } from '../types';
import { useStore } from '../context/StoreContext';
import { formatDeadlineRelative } from '../utils/matching';

export const ScholarshipCard: React.FC<{
  scholarship: Scholarship;
  compact?: boolean;
}> = ({ scholarship, compact = false }) => {
  const { countries, navigate, isScholarshipSaved, toggleSaveScholarship } = useStore();
  const [imgFailed, setImgFailed] = useState(false);

  const countryName = countries.find((c) => c.id === scholarship.countryId)?.name ?? 'International';
  const saved = isScholarshipSaved(scholarship.id);
  const deadline = formatDeadlineRelative(scholarship.deadline);

  return (
    <article className="group flex flex-col h-full rounded-xl border border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-[#111827] hover:border-[#7657E8]/50 dark:hover:border-[#7657E8]/60 transition-colors overflow-hidden">
      {!compact && (
        <div
          onClick={() => navigate('detail', { scholarshipId: scholarship.id })}
          className="relative h-40 w-full bg-slate-100 dark:bg-slate-800 overflow-hidden cursor-pointer"
        >
          {!imgFailed && scholarship.imageUrl ? (
            <img
              src={scholarship.imageUrl}
              alt={`${scholarship.title} campus view`}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#1E293B] to-[#111827] text-slate-300 px-4 text-center">
              <GraduationCap className="w-7 h-7 mb-2 text-[#16B89A]" />
              <span className="text-xs font-medium line-clamp-1">{scholarship.institutionName}</span>
            </div>
          )}
        </div>
      )}

      <div className="flex flex-col flex-1 p-5">
        {/* Quiet unboxed metadata line — zero pills */}
        <div className="flex items-center justify-between gap-3 mb-2">
          <p className="text-xs text-[#64748B] dark:text-slate-400 truncate">
            <span>{countryName}</span>
            <span aria-hidden="true" className="mx-1.5">·</span>
            <span>{scholarship.fundingType}</span>
            {scholarship.verificationStatus === 'verified' ? (
              <>
                <span aria-hidden="true" className="mx-1.5">·</span>
                <span className="text-[#16B89A] font-medium">Verified</span>
              </>
            ) : scholarship.isDemo ? (
              <>
                <span aria-hidden="true" className="mx-1.5">·</span>
                <span>Demo record</span>
              </>
            ) : null}
          </p>

          <button
            type="button"
            onClick={() => toggleSaveScholarship(scholarship.id)}
            aria-label={saved ? 'Remove from saved scholarships' : 'Save scholarship'}
            className={`w-8 h-8 flex items-center justify-center rounded-lg transition-colors shrink-0 focus-ring ${
              saved
                ? 'text-[#7657E8] bg-[#F0ECFD] dark:bg-[#7657E8]/20'
                : 'text-[#64748B] hover:text-[#111827] dark:hover:text-white hover:bg-[#F7F8FC] dark:hover:bg-slate-800'
            }`}
          >
            <Bookmark className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
          </button>
        </div>

        <h3
          onClick={() => navigate('detail', { scholarshipId: scholarship.id })}
          className="font-display text-base font-semibold text-[#111827] dark:text-white leading-snug mb-1.5 cursor-pointer hover:text-[#7657E8] transition-colors line-clamp-2"
        >
          {scholarship.title}
        </h3>

        <p className="text-sm text-[#64748B] dark:text-slate-400 line-clamp-1 mb-3">
          {scholarship.institutionName}
        </p>

        <p className="text-xs text-[#64748B] dark:text-slate-400 mb-4">
          {scholarship.degreeLevels.join(' / ')}
        </p>

        <div className="mt-auto pt-4 border-t border-[#E5E7EB] dark:border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 text-xs tabular-nums">
            <Clock
              className={`w-3.5 h-3.5 shrink-0 ${
                deadline.closed
                  ? 'text-slate-400'
                  : deadline.urgent
                    ? 'text-amber-600 dark:text-amber-400'
                    : 'text-[#64748B] dark:text-slate-400'
              }`}
            />
            <span
              className={
                deadline.closed
                  ? 'text-[#64748B] dark:text-slate-500'
                  : deadline.urgent
                    ? 'text-amber-700 dark:text-amber-400 font-medium'
                    : 'text-[#111827] dark:text-slate-200 font-medium'
              }
            >
              {deadline.label}
            </span>
          </div>

          <button
            type="button"
            onClick={() => navigate('detail', { scholarshipId: scholarship.id })}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#7657E8] hover:text-[#6343D9] whitespace-nowrap shrink-0 focus-ring rounded"
          >
            View details
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
};
