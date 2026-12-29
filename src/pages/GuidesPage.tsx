import React, { useMemo, useState } from 'react';
import { ArrowLeft, Search } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Guide } from '../types';
import { IMG_GUIDES } from '../data/seedData';

const CATEGORIES: Array<Guide['category'] | 'All'> = [
  'All',
  'Discovery',
  'Documents',
  'Essays',
  'Interviews',
  'Safety',
];

export const GuidesPage: React.FC = () => {
  const { guides, selectedGuideId, navigate } = useStore();
  const [category, setCategory] = useState<Guide['category'] | 'All'>('All');
  const [search, setSearch] = useState('');
  const [activeGuideId, setActiveGuideId] = useState<string | null>(selectedGuideId);

  const publishedGuides = useMemo(() => guides.filter((g) => g.published), [guides]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return publishedGuides.filter((g) => {
      if (category !== 'All' && g.category !== category) return false;
      if (q && !`${g.title} ${g.excerpt}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [publishedGuides, category, search]);

  const activeGuide = publishedGuides.find((g) => g.id === activeGuideId) ?? null;

  if (activeGuide) {
    return (
      <article className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
        <button
          type="button"
          onClick={() => setActiveGuideId(null)}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#64748B] dark:text-slate-400 hover:text-[#111827] dark:hover:text-white mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to all guides
        </button>

        <p className="text-xs text-[#64748B] dark:text-slate-400 mb-3">
          {activeGuide.category}
          <span className="mx-1.5">·</span>
          {activeGuide.readTime}
          <span className="mx-1.5">·</span>
          Updated {activeGuide.updatedAt}
        </p>

        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111827] dark:text-white leading-tight mb-4">
          {activeGuide.title}
        </h1>
        <p className="text-lg text-[#64748B] dark:text-slate-300 leading-relaxed mb-8">
          {activeGuide.excerpt}
        </p>

        <div className="space-y-8 border-t border-[#E5E7EB] dark:border-slate-800 pt-8">
          {activeGuide.sections.map((section) => (
            <section key={section.heading} className="space-y-3">
              <h2 className="font-display text-xl font-bold text-[#111827] dark:text-white">
                {section.heading}
              </h2>
              <p className="text-base text-[#111827] dark:text-slate-200 leading-relaxed">
                {section.body}
              </p>
              {section.bullets && (
                <ul className="space-y-2 list-disc list-inside text-sm sm:text-base text-[#111827] dark:text-slate-200 pt-1">
                  {section.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        <div className="mt-12 p-6 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-[#111827] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-display font-semibold text-[#111827] dark:text-white">
              Ready to put this into practice?
            </h3>
            <p className="text-sm text-[#64748B] dark:text-slate-400">
              Explore open scholarships and organize your materials in your workspace.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('directory')}
            className="px-5 py-2.5 rounded-lg bg-[#7657E8] hover:bg-[#6343D9] text-white text-sm font-semibold whitespace-nowrap"
          >
            Explore Scholarships
          </button>
        </div>
      </article>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch mb-12">
        <div className="lg:col-span-7 flex flex-col justify-center">
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111827] dark:text-white mb-3">
            Application Guides
          </h1>
          <p className="text-base text-[#64748B] dark:text-slate-400 max-w-2xl leading-relaxed">
            Clear, practical guides written for international applicants preparing CVs, motivation letters, personal statements, references, and interviews—and avoiding scholarship scams.
          </p>
        </div>
        <div className="lg:col-span-5 rounded-2xl overflow-hidden bg-slate-200 dark:bg-slate-800 h-48 lg:h-auto">
          <img
            src={IMG_GUIDES}
            alt="Organized study desk with scholarship application folders"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Interactive Filter Tabs + Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-1 p-1 rounded-lg bg-[#E5E7EB]/60 dark:bg-slate-800 overflow-x-auto">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-2 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                category === cat
                  ? 'bg-white dark:bg-[#0F172A] text-[#111827] dark:text-white shadow-sm'
                  : 'text-[#64748B] dark:text-slate-400 hover:text-[#111827] dark:hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative md:w-72">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search guides..."
            aria-label="Search guides"
            className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-[#111827] text-sm text-[#111827] dark:text-slate-100 focus-ring"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="p-12 text-center rounded-xl border border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-[#111827]">
          <p className="text-sm text-[#64748B] dark:text-slate-400">
            No guides match your current search.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((guide) => (
            <button
              key={guide.id}
              type="button"
              onClick={() => setActiveGuideId(guide.id)}
              className="text-left flex flex-col p-6 rounded-xl border border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-[#111827] hover:border-[#7657E8] transition-colors group focus-ring"
            >
              <p className="text-xs text-[#64748B] dark:text-slate-400 mb-2">
                {guide.category}
                <span className="mx-1.5">·</span>
                {guide.readTime}
              </p>
              <h2 className="font-display text-lg font-semibold text-[#111827] dark:text-white group-hover:text-[#7657E8] transition-colors mb-2 leading-snug">
                {guide.title}
              </h2>
              <p className="text-sm text-[#64748B] dark:text-slate-400 leading-relaxed mb-4 flex-1">
                {guide.excerpt}
              </p>
              <span className="text-xs font-semibold text-[#7657E8]">Read guide →</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
