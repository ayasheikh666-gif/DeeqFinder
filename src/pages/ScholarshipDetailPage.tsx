import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  ExternalLink,
  Flag,
  CheckCircle2,
  ClipboardList,
  AlertTriangle,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ScholarshipCard } from '../components/ScholarshipCard';
import { formatDeadlineRelative } from '../utils/matching';

export const ScholarshipDetailPage: React.FC = () => {
  const {
    selectedScholarshipId,
    scholarships,
    publishedScholarships,
    countries,
    studyFields,
    navigate,
    isScholarshipSaved,
    toggleSaveScholarship,
    myApplications,
    createApplication,
    reportScholarship,
  } = useStore();

  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('Outdated deadline or cycle date');
  const [reportDetails, setReportDetails] = useState('');
  const [reportError, setReportError] = useState('');

  const scholarship = scholarships.find((s) => s.id === selectedScholarshipId);

  const related = useMemo(() => {
    if (!scholarship) return [];
    return publishedScholarships
      .filter(
        (s) =>
          s.id !== scholarship.id &&
          (s.countryId === scholarship.countryId ||
            s.degreeLevels.some((lvl) => scholarship.degreeLevels.includes(lvl)))
      )
      .slice(0, 3);
  }, [scholarship, publishedScholarships]);

  if (!scholarship) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-[#111827] dark:text-white mb-3">
          Scholarship not found
        </h1>
        <p className="text-sm text-[#64748B] dark:text-slate-400 mb-6">
          The listing you requested may have been removed or unpublished.
        </p>
        <button
          type="button"
          onClick={() => navigate('directory')}
          className="px-5 py-2.5 rounded-lg bg-[#7657E8] text-white text-sm font-semibold"
        >
          Back to Directory
        </button>
      </div>
    );
  }

  const countryName = countries.find((c) => c.id === scholarship.countryId)?.name ?? 'International';
  const fieldNames = scholarship.studyFieldIds
    .map((id) => studyFields.find((f) => f.id === id)?.name)
    .filter(Boolean) as string[];
  const saved = isScholarshipSaved(scholarship.id);
  const existingApp = myApplications.find((a) => a.scholarshipId === scholarship.id);
  const dl = formatDeadlineRelative(scholarship.deadline);

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = reportScholarship(scholarship.id, reportReason, reportDetails);
    if (!res.ok) {
      setReportError(res.error ?? 'Could not submit report.');
      return;
    }
    setReportError('');
    setReportDetails('');
    setReportOpen(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
      <button
        type="button"
        onClick={() => navigate('directory')}
        className="inline-flex items-center gap-2 text-sm font-medium text-[#64748B] dark:text-slate-400 hover:text-[#111827] dark:hover:text-white mb-6 focus-ring rounded"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Scholarship Directory
      </button>

      {/* Distinction / Verification Notice */}
      <div className="mb-6 p-4 rounded-xl border border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-[#111827] flex items-start gap-3 text-sm text-[#64748B] dark:text-slate-300">
        <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <span className="font-semibold text-[#111827] dark:text-white">
            {scholarship.isDemo ? 'Demo listing notice:' : 'Official application notice:'}
          </span>{' '}
          DeeqFinder provides structured summaries only and never collects scholarship applications directly.
          {scholarship.verificationStatus === 'pending_review'
            ? ' This record is currently marked Pending Live Verification — confirm exact dates and criteria on the official website before applying.'
            : ` Last verified on ${scholarship.lastVerifiedDate}. Always re-check official guidelines before submitting.`}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Main Content */}
        <div className="lg:col-span-8 space-y-8">
          <div className="rounded-2xl border border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-[#111827] overflow-hidden">
            <div className="h-56 sm:h-64 bg-slate-900 overflow-hidden">
              <img
                src={scholarship.imageUrl}
                alt={scholarship.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 sm:p-8">
              <p className="text-xs text-[#64748B] dark:text-slate-400 mb-2">
                {countryName}
                <span className="mx-1.5">·</span>
                {scholarship.fundingType}
                <span className="mx-1.5">·</span>
                {scholarship.degreeLevels.join(' / ')}
                {scholarship.verificationStatus === 'verified' ? (
                  <>
                    <span className="mx-1.5">·</span>
                    <span className="text-[#16B89A] font-medium">Verified</span>
                  </>
                ) : (
                  <>
                    <span className="mx-1.5">·</span>
                    <span>Pending review</span>
                  </>
                )}
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111827] dark:text-white mb-2">
                {scholarship.title}
              </h1>
              <p className="text-base text-[#64748B] dark:text-slate-300 mb-5">
                {scholarship.institutionName}
              </p>
              <p className="text-sm sm:text-base text-[#111827] dark:text-slate-200 leading-relaxed">
                {scholarship.summary}
              </p>
            </div>
          </div>

          {/* Funding Coverage */}
          <section className="rounded-2xl border border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-[#111827] p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-[#111827] dark:text-white mb-5">
              Funding Coverage
            </h2>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <dt className="text-xs font-medium text-[#64748B] dark:text-slate-400 mb-1">
                  Tuition coverage
                </dt>
                <dd className="text-sm text-[#111827] dark:text-slate-100 leading-relaxed">
                  {scholarship.tuitionCoverage}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-[#64748B] dark:text-slate-400 mb-1">
                  Living allowance
                </dt>
                <dd className="text-sm text-[#111827] dark:text-slate-100 leading-relaxed">
                  {scholarship.livingAllowance}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-[#64748B] dark:text-slate-400 mb-1">
                  Accommodation
                </dt>
                <dd className="text-sm text-[#111827] dark:text-slate-100 leading-relaxed">
                  {scholarship.accommodationInfo}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-[#64748B] dark:text-slate-400 mb-1">
                  Travel support
                </dt>
                <dd className="text-sm text-[#111827] dark:text-slate-100 leading-relaxed">
                  {scholarship.travelSupport}
                </dd>
              </div>
            </dl>
          </section>

          {/* Eligibility & Academic Requirements */}
          <section className="rounded-2xl border border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-[#111827] p-6 sm:p-8 space-y-6">
            <div>
              <h2 className="font-display text-xl font-bold text-[#111827] dark:text-white mb-4">
                Eligibility Criteria
              </h2>
              <p className="text-xs text-[#64748B] dark:text-slate-400 mb-3">
                Eligible nationalities: {scholarship.eligibleNationalities.join(', ')}
              </p>
              <p className="text-xs text-[#64748B] dark:text-slate-400 mb-4">
                Eligible fields: {fieldNames.join(', ')}
              </p>
              <ul className="space-y-2.5">
                {scholarship.eligibilityCriteria.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-[#111827] dark:text-slate-200">
                    <CheckCircle2 className="w-4 h-4 text-[#16B89A] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-6 border-t border-[#E5E7EB] dark:border-slate-800">
              <h3 className="font-display text-lg font-semibold text-[#111827] dark:text-white mb-3">
                Academic Requirements
              </h3>
              <ul className="space-y-2 list-disc list-inside text-sm text-[#111827] dark:text-slate-200">
                {scholarship.academicRequirements.map((req) => (
                  <li key={req}>{req}</li>
                ))}
              </ul>
            </div>
          </section>

          {/* Required Documents & Procedure */}
          <section className="rounded-2xl border border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-[#111827] p-6 sm:p-8 space-y-6">
            <div>
              <h2 className="font-display text-xl font-bold text-[#111827] dark:text-white mb-4">
                Required Documents
              </h2>
              <ul className="space-y-2 list-disc list-inside text-sm text-[#111827] dark:text-slate-200">
                {scholarship.requiredDocuments.map((doc) => (
                  <li key={doc}>{doc}</li>
                ))}
              </ul>
            </div>

            <div className="pt-6 border-t border-[#E5E7EB] dark:border-slate-800">
              <h3 className="font-display text-lg font-semibold text-[#111827] dark:text-white mb-4">
                Application Procedure
              </h3>
              <ol className="space-y-3">
                {scholarship.applicationProcedure.map((step, idx) => (
                  <li key={step} className="flex items-start gap-3 text-sm text-[#111827] dark:text-slate-200">
                    <span className="font-mono text-xs font-semibold text-[#7657E8] pt-0.5 tabular-nums">
                      0{idx + 1}.
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        </div>

        {/* Sticky Sidebar Actions */}
        <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
          <div className="rounded-2xl border border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-5">
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E5E7EB] dark:border-slate-800">
                <span className="text-[#64748B] dark:text-slate-400">Closing date</span>
                <span className="font-mono font-semibold tabular-nums text-[#111827] dark:text-white">
                  {scholarship.deadline}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E5E7EB] dark:border-slate-800">
                <span className="text-[#64748B] dark:text-slate-400">Status</span>
                <span
                  className={`font-medium tabular-nums ${
                    dl.urgent
                      ? 'text-amber-700 dark:text-amber-400'
                      : 'text-[#111827] dark:text-white'
                  }`}
                >
                  {dl.label}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E5E7EB] dark:border-slate-800">
                <span className="text-[#64748B] dark:text-slate-400">Opening date</span>
                <span className="font-mono tabular-nums text-[#111827] dark:text-slate-200">
                  {scholarship.openingDate}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#64748B] dark:text-slate-400">Last reviewed</span>
                <span className="font-mono tabular-nums text-[#111827] dark:text-slate-200">
                  {scholarship.lastVerifiedDate}
                </span>
              </div>
            </div>

            <div className="space-y-2.5 pt-2">
              <a
                href={scholarship.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-[#7657E8] hover:bg-[#6343D9] text-white text-sm font-semibold transition-colors focus-ring"
              >
                Apply Officially
                <ExternalLink className="w-4 h-4" />
              </a>

              <button
                type="button"
                onClick={() => {
                  if (existingApp) {
                    navigate('dashboard', { dashboardTab: 'applications' });
                  } else {
                    const res = createApplication(scholarship.id, 'Interested');
                    if (res.ok) {
                      navigate('dashboard', { dashboardTab: 'applications' });
                    }
                  }
                }}
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-[#F7F8FC] dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-[#111827] dark:text-white text-sm font-semibold transition-colors focus-ring"
              >
                <ClipboardList className="w-4 h-4" />
                {existingApp ? `Tracked (${existingApp.status})` : 'Track Application'}
              </button>

              <button
                type="button"
                onClick={() => toggleSaveScholarship(scholarship.id)}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg border border-[#E5E7EB] dark:border-slate-700 text-sm font-medium text-[#111827] dark:text-slate-200 hover:bg-[#F7F8FC] dark:hover:bg-slate-800 transition-colors focus-ring"
              >
                <Bookmark className={`w-4 h-4 ${saved ? 'fill-[#7657E8] text-[#7657E8]' : ''}`} />
                {saved ? 'Saved in Workspace' : 'Save Scholarship'}
              </button>
            </div>

            <div className="pt-4 border-t border-[#E5E7EB] dark:border-slate-800 flex items-center justify-between text-xs text-[#64748B] dark:text-slate-400">
              <a
                href={scholarship.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#7657E8] underline underline-offset-2"
              >
                Source website
              </a>
              <button
                type="button"
                onClick={() => setReportOpen(true)}
                className="inline-flex items-center gap-1 hover:text-rose-600 dark:hover:text-rose-400"
              >
                <Flag className="w-3.5 h-3.5" />
                Report outdated info
              </button>
            </div>
          </div>
        </aside>
      </div>

      {/* Related Scholarships */}
      {related.length > 0 && (
        <section className="mt-16 pt-12 border-t border-[#E5E7EB] dark:border-slate-800">
          <h2 className="font-display text-2xl font-bold text-[#111827] dark:text-white mb-6">
            Related Scholarships
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {related.map((item) => (
              <ScholarshipCard key={item.id} scholarship={item} />
            ))}
          </div>
        </section>
      )}

      {/* Report Modal */}
      {reportOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-slate-700 p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-bold text-[#111827] dark:text-white">
                Report Listing Issue
              </h3>
              <button
                type="button"
                onClick={() => setReportOpen(false)}
                className="text-[#64748B] hover:text-[#111827] dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleReportSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#64748B] dark:text-slate-400 mb-1.5">
                  Reason
                </label>
                <select
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-[#0F172A] text-sm text-[#111827] dark:text-slate-100"
                >
                  <option>Outdated deadline or cycle date</option>
                  <option>Broken official link</option>
                  <option>Incorrect eligibility details</option>
                  <option>Suspected duplicate listing</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#64748B] dark:text-slate-400 mb-1.5">
                  Additional details
                </label>
                <textarea
                  rows={3}
                  value={reportDetails}
                  onChange={(e) => setReportDetails(e.target.value)}
                  placeholder="Share a correction or link to the official notice..."
                  className="w-full px-3 py-2.5 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-[#0F172A] text-sm text-[#111827] dark:text-slate-100"
                />
              </div>
              {reportError && <p className="text-xs text-rose-600">{reportError}</p>}
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setReportOpen(false)}
                  className="px-4 py-2 rounded-lg text-sm font-medium text-[#64748B] hover:text-[#111827] dark:hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#7657E8] hover:bg-[#6343D9] text-white text-sm font-semibold"
                >
                  Submit Report
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
