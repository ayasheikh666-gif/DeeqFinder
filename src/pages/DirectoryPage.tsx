import React, { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ScholarshipCard } from '../components/ScholarshipCard';
import { DegreeLevel } from '../types';
import { formatDeadlineRelative } from '../utils/matching';

const PAGE_SIZE = 6;

export const DirectoryPage: React.FC = () => {
  const {
    publishedScholarships,
    countries,
    universities,
    studyFields,
    filters,
    setFilters,
    resetFilters,
  } = useStore();
  const [page, setPage] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = filters.search.trim().toLowerCase();
    const eligQ = filters.eligibilityQuery.trim().toLowerCase();

    const list = publishedScholarships.filter((s) => {
      if (q) {
        const hay = `${s.title} ${s.institutionName} ${s.summary}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (filters.countryId && s.countryId !== filters.countryId) return false;
      if (filters.universityId && s.universityId !== filters.universityId) return false;
      if (filters.degreeLevel && !s.degreeLevels.includes(filters.degreeLevel)) return false;
      if (filters.studyFieldId && !s.studyFieldIds.includes(filters.studyFieldId)) return false;
      if (filters.fundingType && s.fundingType !== filters.fundingType) return false;
      if (filters.deadlineWindow) {
        const maxDays = Number(filters.deadlineWindow);
        const dl = formatDeadlineRelative(s.deadline);
        if (dl.closed || dl.daysLeft > maxDays) return false;
      }
      if (eligQ) {
        const joined = `${s.eligibleNationalities.join(' ')} ${s.eligibilityCriteria.join(' ')}`.toLowerCase();
        if (!joined.includes(eligQ) && !joined.includes('all countries')) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (filters.sortBy === 'newest') {
        return b.createdAt.localeCompare(a.createdAt);
      }
      if (filters.sortBy === 'title') {
        return a.title.localeCompare(b.title);
      }
      return a.deadline.localeCompare(b.deadline);
    });
  }, [publishedScholarships, filters]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const activeFilterCount = [
    filters.countryId,
    filters.universityId,
    filters.degreeLevel,
    filters.studyFieldId,
    filters.fundingType,
    filters.deadlineWindow,
    filters.eligibilityQuery,
  ].filter(Boolean).length;

  const updateFilter = (patch: Parameters<typeof setFilters>[0]) => {
    setPage(1);
    setFilters(patch);
  };

  const handleReset = () => {
    setPage(1);
    resetFilters();
  };

  const filterControls = (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-sm font-semibold text-[#111827] dark:text-white">
          Filters {activeFilterCount > 0 && `(${activeFilterCount})`}
        </h2>
        {activeFilterCount > 0 || filters.search ? (
          <button
            type="button"
            onClick={handleReset}
            className="text-xs font-medium text-[#7657E8] hover:text-[#6343D9]"
          >
            Clear all
          </button>
        ) : null}
      </div>

      <div>
        <label className="block text-xs font-medium text-[#64748B] dark:text-slate-400 mb-1.5">
          Country
        </label>
        <select
          value={filters.countryId}
          onChange={(e) => updateFilter({ countryId: e.target.value })}
          className="w-full px-3 py-2.5 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-[#0F172A] text-sm text-[#111827] dark:text-slate-100 focus-ring"
        >
          <option value="">All countries</option>
          {countries.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-medium text-[#64748B] dark:text-slate-400 mb-1.5">
          University / Network
        </label>
        <select
          value={filters.universityId}
          onChange={(e) => updateFilter({ universityId: e.target.value })}
          className="w-full px-3 py-2.5 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-[#0F172A] text-sm text-[#111827] dark:text-slate-100 focus-ring"
        >
          <option value="">All universities</option>
          {universities.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-medium text-[#64748B] dark:text-slate-400 mb-1.5">
          Degree level
        </label>
        <select
          value={filters.degreeLevel}
          onChange={(e) => updateFilter({ degreeLevel: e.target.value as DegreeLevel | '' })}
          className="w-full px-3 py-2.5 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-[#0F172A] text-sm text-[#111827] dark:text-slate-100 focus-ring"
        >
          <option value="">All levels</option>
          <option value="Undergraduate">Undergraduate</option>
          <option value="Master's">Master’s</option>
          <option value="PhD">PhD</option>
          <option value="Fellowship">Fellowship</option>
          <option value="Postdoctoral">Postdoctoral</option>
        </select>
      </div>

      <div>
        <label className="block text-xs font-medium text-[#64748B] dark:text-slate-400 mb-1.5">
          Subject / Study field
        </label>
        <select
          value={filters.studyFieldId}
          onChange={(e) => updateFilter({ studyFieldId: e.target.value })}
          className="w-full px-3 py-2.5 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-[#0F172A] text-sm text-[#111827] dark:text-slate-100 focus-ring"
        >
          <option value="">All subjects</option>
          {studyFields.map((f) => (
            <option key={f.id} value={f.id}>
              {f.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-medium text-[#64748B] dark:text-slate-400 mb-1.5">
          Funding type
        </label>
        <select
          value={filters.fundingType}
          onChange={(e) => updateFilter({ fundingType: e.target.value })}
          className="w-full px-3 py-2.5 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-[#0F172A] text-sm text-[#111827] dark:text-slate-100 focus-ring"
        >
          <option value="">Any funding</option>
          <option value="Fully Funded">Fully Funded</option>
          <option value="Partial Funding">Partial Funding</option>
          <option value="Tuition Waiver">Tuition Waiver</option>
          <option value="Stipend Only">Stipend Only</option>
        </select>
      </div>

      <div>
        <label className="block text-xs font-medium text-[#64748B] dark:text-slate-400 mb-1.5">
          Application deadline
        </label>
        <select
          value={filters.deadlineWindow}
          onChange={(e) =>
            updateFilter({ deadlineWindow: e.target.value as '' | '30' | '60' | '90' })
          }
          className="w-full px-3 py-2.5 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-[#0F172A] text-sm text-[#111827] dark:text-slate-100 focus-ring"
        >
          <option value="">Any deadline</option>
          <option value="30">Closing within 30 days</option>
          <option value="60">Closing within 60 days</option>
          <option value="90">Closing within 90 days</option>
        </select>
      </div>

      <div>
        <label className="block text-xs font-medium text-[#64748B] dark:text-slate-400 mb-1.5">
          Eligibility / nationality keyword
        </label>
        <input
          type="text"
          value={filters.eligibilityQuery}
          onChange={(e) => updateFilter({ eligibilityQuery: e.target.value })}
          placeholder="e.g. Somalia, Africa, developing"
          className="w-full px-3 py-2.5 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-[#0F172A] text-sm text-[#111827] dark:text-slate-100 placeholder:text-[#64748B] focus-ring"
        />
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111827] dark:text-white">
          Scholarship Directory
        </h1>
        <p className="text-sm sm:text-base text-[#64748B] dark:text-slate-400 mt-2">
          Search and filter legitimate international scholarship programs. Demo records are clearly marked — verify cycle details on official portals.
        </p>
      </div>

      {/* Top Search + Sort bar */}
      <div className="flex flex-col md:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => updateFilter({ search: e.target.value })}
            placeholder="Search by scholarship title, institution, or keyword..."
            aria-label="Search scholarship directory"
            className="w-full pl-10 pr-4 py-3 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-[#111827] text-sm text-[#111827] dark:text-slate-100 placeholder:text-[#64748B] focus-ring"
          />
        </div>

        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden inline-flex items-center gap-2 px-4 py-3 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-[#111827] text-sm font-medium text-[#111827] dark:text-white whitespace-nowrap"
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filters {activeFilterCount > 0 && `(${activeFilterCount})`}
          </button>

          <select
            value={filters.sortBy}
            onChange={(e) =>
              updateFilter({ sortBy: e.target.value as 'newest' | 'closing' | 'title' })
            }
            aria-label="Sort scholarships"
            className="px-4 py-3 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-[#111827] text-sm text-[#111827] dark:text-slate-100 focus-ring"
          >
            <option value="closing">Sort: Closing soon</option>
            <option value="newest">Sort: Newest added</option>
            <option value="title">Sort: Alphabetical</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Desktop Sidebar Filters */}
        <aside className="hidden lg:block lg:col-span-3 p-5 rounded-xl border border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-[#111827] sticky top-24">
          {filterControls}
        </aside>

        {/* Mobile Filters Modal */}
        {mobileFiltersOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-black/50"
              onClick={() => setMobileFiltersOpen(false)}
            />
            <div className="relative z-10 w-full max-w-xs ml-auto h-full bg-white dark:bg-[#111827] p-6 overflow-y-auto shadow-xl">
              <div className="flex items-center justify-between mb-6">
                <span className="font-display font-bold text-[#111827] dark:text-white">
                  Filter Scholarships
                </span>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  aria-label="Close filters"
                  className="p-2 text-[#64748B] hover:text-[#111827] dark:hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              {filterControls}
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="w-full mt-6 py-3 rounded-lg bg-[#7657E8] text-white text-sm font-semibold"
              >
                Show {filtered.length} Results
              </button>
            </div>
          </div>
        )}

        {/* Results Grid */}
        <div className="lg:col-span-9">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-[#64748B] dark:text-slate-400 tabular-nums">
              Showing <span className="font-semibold text-[#111827] dark:text-white">{filtered.length}</span>{' '}
              {filtered.length === 1 ? 'scholarship' : 'scholarships'}
            </p>
          </div>

          {paginated.length === 0 ? (
            <div className="p-12 rounded-xl border border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-[#111827] text-center">
              <h3 className="font-display text-lg font-semibold text-[#111827] dark:text-white mb-2">
                No scholarships match your current filters
              </h3>
              <p className="text-sm text-[#64748B] dark:text-slate-400 mb-6 max-w-md mx-auto">
                Try removing one or more filters or broadening your nationality keyword to explore more programs.
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="px-5 py-2.5 rounded-lg bg-[#7657E8] hover:bg-[#6343D9] text-white text-sm font-semibold transition-colors"
              >
                Reset all filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {paginated.map((sch) => (
                  <ScholarshipCard key={sch.id} scholarship={sch} />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <nav
                  aria-label="Scholarship directory pagination"
                  className="mt-10 flex items-center justify-center gap-2"
                >
                  <button
                    type="button"
                    disabled={safePage === 1}
                    onClick={() => {
                      setPage((p) => Math.max(1, p - 1));
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="px-4 py-2 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-[#111827] text-sm font-medium text-[#111827] dark:text-slate-200 disabled:opacity-40 hover:bg-[#F7F8FC] dark:hover:bg-slate-800"
                  >
                    Previous
                  </button>
                  {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => {
                        setPage(p);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className={`w-10 h-10 rounded-lg text-sm font-medium tabular-nums transition-colors ${
                        p === safePage
                          ? 'bg-[#7657E8] text-white'
                          : 'border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-[#111827] text-[#111827] dark:text-slate-200 hover:bg-[#F7F8FC] dark:hover:bg-slate-800'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                  <button
                    type="button"
                    disabled={safePage === totalPages}
                    onClick={() => {
                      setPage((p) => Math.min(totalPages, p + 1));
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="px-4 py-2 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-[#111827] text-sm font-medium text-[#111827] dark:text-slate-200 disabled:opacity-40 hover:bg-[#F7F8FC] dark:hover:bg-slate-800"
                  >
                    Next
                  </button>
                </nav>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
