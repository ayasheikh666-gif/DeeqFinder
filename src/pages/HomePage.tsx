import React, { useMemo, useState } from 'react';
import { ArrowRight, Search, ShieldCheck, FolderKanban, BellRing, Compass } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ScholarshipCard } from '../components/ScholarshipCard';
import { IMG_ASIA, IMG_EUROPE, IMG_GUIDES, IMG_HERO, IMG_NORTH_AMERICA } from '../data/seedData';
import { DegreeLevel } from '../types';

export const HomePage: React.FC = () => {
  const {
    publishedScholarships,
    countries,
    studyFields,
    universities,
    guides,
    navigate,
    subscribeNewsletter,
  } = useStore();

  const [heroQuery, setHeroQuery] = useState('');
  const [heroLevel, setHeroLevel] = useState<DegreeLevel | ''>('');
  const [heroCountry, setHeroCountry] = useState('');
  const [nlEmail, setNlEmail] = useState('');
  const [nlStatus, setNlStatus] = useState<{ ok?: boolean; text?: string }>({});

  const featured = useMemo(
    () => publishedScholarships.filter((s) => s.featured).slice(0, 6),
    [publishedScholarships]
  );

  const studyLevels: { level: DegreeLevel; desc: string }[] = [
    { level: 'Undergraduate', desc: 'Bachelor’s degree funding and merit-need awards' },
    { level: "Master's", desc: 'Taught and research postgraduate programs worldwide' },
    { level: 'PhD', desc: 'Doctoral stipends, lab fellowships, and tuition waivers' },
    { level: 'Fellowship', desc: 'Short-term policy, leadership, and visiting research' },
  ];

  const destinationCards = [
    {
      title: 'Europe',
      countryId: 'c-uk',
      regionFilter: 'United Kingdom, Germany, Sweden, Switzerland & EU',
      image: IMG_EUROPE,
      count: publishedScholarships.filter((s) =>
        ['c-uk', 'c-de', 'c-se', 'c-ch', 'c-eu'].includes(s.countryId)
      ).length,
    },
    {
      title: 'North America',
      countryId: 'c-us',
      regionFilter: 'United States & Canada graduate pathways',
      image: IMG_NORTH_AMERICA,
      count: publishedScholarships.filter((s) => ['c-us', 'c-ca'].includes(s.countryId)).length,
    },
    {
      title: 'Asia & Oceania',
      countryId: 'c-jp',
      regionFilter: 'Japan, South Korea & Australia government awards',
      image: IMG_ASIA,
      count: publishedScholarships.filter((s) =>
        ['c-jp', 'c-kr', 'c-au'].includes(s.countryId)
      ).length,
    },
  ];

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate('directory', {
      filters: {
        search: heroQuery,
        degreeLevel: heroLevel,
        countryId: heroCountry,
      },
    });
  };

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    const res = subscribeNewsletter(nlEmail);
    if (!res.ok) {
      setNlStatus({ ok: false, text: res.error });
    } else {
      setNlStatus({ ok: true, text: 'Subscribed. You will receive periodic cycle reminders.' });
      setNlEmail('');
    }
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-white dark:bg-[#0F172A] border-b border-[#E5E7EB] dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-sm font-medium text-[#7657E8] mb-3">
                Discover Opportunities. Apply with Confidence.
              </p>
              <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#111827] dark:text-white leading-[1.1] mb-5">
                Your Future Starts With the Right Scholarship.
              </h1>
              <p className="text-base sm:text-lg text-[#64748B] dark:text-slate-300 leading-relaxed max-w-xl mb-8">
                Discover international scholarship opportunities, explore fully funded programs, organize your documents, and manage every application step in one structured workspace.
              </p>

              <div className="flex flex-wrap items-center gap-3 mb-8">
                <button
                  type="button"
                  onClick={() => navigate('directory')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#7657E8] hover:bg-[#6343D9] text-white text-sm font-semibold transition-colors focus-ring whitespace-nowrap"
                >
                  Explore Scholarships
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('auth')}
                  className="inline-flex items-center px-6 py-3 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-[#1E293B] hover:bg-[#F7F8FC] dark:hover:bg-slate-800 text-[#111827] dark:text-white text-sm font-semibold transition-colors focus-ring whitespace-nowrap"
                >
                  Create Free Account
                </button>
              </div>

              <p className="text-xs text-[#64748B] dark:text-slate-400">
                Sample catalog loaded for preview. Every listing links directly to the institution’s official portal.
              </p>
            </div>

            <div className="lg:col-span-6 relative min-h-[280px] sm:min-h-[340px] lg:min-h-full rounded-2xl overflow-hidden bg-slate-900">
              <img
                src={IMG_HERO}
                alt="International university library atrium with students studying"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#111827]/70 via-[#111827]/15 to-transparent"
              />
              <div className="absolute bottom-0 inset-x-0 p-6 text-white">
                <p className="text-sm font-semibold">Direct institutional links</p>
                <p className="text-xs text-slate-200 mt-1">
                  Compare degree eligibility, funding coverage, and documents before applying officially.
                </p>
              </div>
            </div>
          </div>

          {/* Integrated Search Component */}
          <form
            onSubmit={handleHeroSearch}
            className="mt-10 lg:mt-12 p-4 sm:p-5 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 bg-[#F7F8FC] dark:bg-[#111827] grid grid-cols-1 md:grid-cols-12 gap-3"
          >
            <div className="md:col-span-5 relative">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={heroQuery}
                onChange={(e) => setHeroQuery(e.target.value)}
                placeholder="Search scholarship name, university, or keyword..."
                aria-label="Search scholarships"
                className="w-full pl-10 pr-4 py-3 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-[#0F172A] text-sm text-[#111827] dark:text-slate-100 placeholder:text-[#64748B] focus-ring"
              />
            </div>

            <div className="md:col-span-3">
              <select
                value={heroCountry}
                onChange={(e) => setHeroCountry(e.target.value)}
                aria-label="Filter by country"
                className="w-full px-3.5 py-3 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-[#0F172A] text-sm text-[#111827] dark:text-slate-100 focus-ring"
              >
                <option value="">All countries</option>
                {countries.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                value={heroLevel}
                onChange={(e) => setHeroLevel(e.target.value as DegreeLevel | '')}
                aria-label="Filter by degree level"
                className="w-full px-3.5 py-3 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-[#0F172A] text-sm text-[#111827] dark:text-slate-100 focus-ring"
              >
                <option value="">All levels</option>
                <option value="Undergraduate">Undergraduate</option>
                <option value="Master's">Master’s</option>
                <option value="PhD">PhD</option>
                <option value="Fellowship">Fellowship</option>
                <option value="Postdoctoral">Postdoctoral</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <button
                type="submit"
                className="w-full py-3 rounded-lg bg-[#111827] dark:bg-[#7657E8] hover:bg-[#1E293B] dark:hover:bg-[#6343D9] text-white text-sm font-semibold transition-colors focus-ring whitespace-nowrap"
              >
                Search
              </button>
            </div>
          </form>

          {/* Real Database Statistics Row */}
          <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-6 pt-8 border-t border-[#E5E7EB] dark:border-slate-800">
            <div>
              <p className="font-display text-3xl font-bold tabular-nums text-[#111827] dark:text-white">
                {publishedScholarships.length}
              </p>
              <p className="text-sm text-[#64748B] dark:text-slate-400 mt-1">
                Published demo listings
              </p>
            </div>
            <div>
              <p className="font-display text-3xl font-bold tabular-nums text-[#111827] dark:text-white">
                {countries.length}
              </p>
              <p className="text-sm text-[#64748B] dark:text-slate-400 mt-1">
                Study destinations
              </p>
            </div>
            <div>
              <p className="font-display text-3xl font-bold tabular-nums text-[#111827] dark:text-white">
                {universities.length}
              </p>
              <p className="text-sm text-[#64748B] dark:text-slate-400 mt-1">
                Partner institutions & networks
              </p>
            </div>
            <div>
              <p className="font-display text-3xl font-bold tabular-nums text-[#111827] dark:text-white">
                {guides.filter((g) => g.published).length}
              </p>
              <p className="text-sm text-[#64748B] dark:text-slate-400 mt-1">
                Application preparation guides
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Scholarships */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111827] dark:text-white">
              Featured Scholarships
            </h2>
            <p className="text-sm sm:text-base text-[#64748B] dark:text-slate-400 mt-2">
              Well-known international funding programs structured clearly with eligibility and official links.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('directory')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#7657E8] hover:text-[#6343D9] whitespace-nowrap shrink-0 focus-ring rounded"
          >
            View all listings
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featured.map((scholarship) => (
            <ScholarshipCard key={scholarship.id} scholarship={scholarship} />
          ))}
        </div>
      </section>

      {/* Browse by Study Level & Country */}
      <section className="bg-white dark:bg-[#0F172A] border-y border-[#E5E7EB] dark:border-slate-800 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          {/* Study Level */}
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111827] dark:text-white mb-2">
              Browse by Study Level
            </h2>
            <p className="text-sm sm:text-base text-[#64748B] dark:text-slate-400 mb-8">
              Jump directly to opportunities aligned with your academic stage.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {studyLevels.map(({ level, desc }) => {
                const count = publishedScholarships.filter((s) =>
                  s.degreeLevels.includes(level)
                ).length;
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => navigate('directory', { filters: { degreeLevel: level } })}
                    className="text-left p-5 rounded-xl border border-[#E5E7EB] dark:border-slate-800 bg-[#F7F8FC] dark:bg-[#111827] hover:border-[#7657E8] transition-colors group focus-ring"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-display font-semibold text-[#111827] dark:text-white group-hover:text-[#7657E8] transition-colors">
                        {level}
                      </span>
                      <span className="font-mono text-xs tabular-nums text-[#64748B] dark:text-slate-400">
                        {count}
                      </span>
                    </div>
                    <p className="text-sm text-[#64748B] dark:text-slate-400 leading-relaxed">
                      {desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Regions / Countries */}
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111827] dark:text-white mb-2">
              Browse by Study Destination
            </h2>
            <p className="text-sm sm:text-base text-[#64748B] dark:text-slate-400 mb-8">
              Explore flagship scholarships across major international study regions.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {destinationCards.map((dest) => (
                <button
                  key={dest.title}
                  type="button"
                  onClick={() => navigate('directory', { filters: { countryId: dest.countryId } })}
                  className="text-left rounded-xl border border-[#E5E7EB] dark:border-slate-800 overflow-hidden bg-[#F7F8FC] dark:bg-[#111827] hover:border-[#7657E8] transition-colors group focus-ring"
                >
                  <div className="h-44 overflow-hidden bg-slate-800">
                    <img
                      src={dest.image}
                      alt={`${dest.title} university campus`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  </div>
                  <div className="p-5">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="font-display text-lg font-semibold text-[#111827] dark:text-white">
                        {dest.title}
                      </span>
                      <span className="text-xs font-mono tabular-nums text-[#7657E8]">
                        {dest.count} listings
                      </span>
                    </div>
                    <p className="text-sm text-[#64748B] dark:text-slate-400">
                      {dest.regionFilter}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Categories / Fields */}
          <div>
            <h2 className="font-display text-xl font-bold tracking-tight text-[#111827] dark:text-white mb-5">
              Scholarship Categories by Field
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {studyFields.map((field) => (
                <button
                  key={field.id}
                  type="button"
                  onClick={() => navigate('directory', { filters: { studyFieldId: field.id } })}
                  className="text-left px-4 py-3.5 rounded-lg border border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-[#111827] hover:border-[#7657E8] text-sm font-medium text-[#111827] dark:text-slate-100 transition-colors focus-ring"
                >
                  {field.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* How DeeqFinder Works & Why Students Choose Us */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111827] dark:text-white mb-4">
              How DeeqFinder Works
            </h2>
            <p className="text-sm sm:text-base text-[#64748B] dark:text-slate-400 leading-relaxed mb-8">
              A focused workflow built to replace scattered spreadsheets, expired forum posts, and missed institutional deadlines.
            </p>
            <div className="space-y-6">
              {[
                {
                  num: '01',
                  title: 'Build your academic profile',
                  text: 'Specify nationality, current degree level, study fields, and target countries for transparent rule-based matching.',
                },
                {
                  num: '02',
                  title: 'Compare eligibility and funding',
                  text: 'Review tuition coverage, living allowances, travel grants, and exact required documents side by side.',
                },
                {
                  num: '03',
                  title: 'Track progress and apply officially',
                  text: 'Organize documents privately, monitor deadlines, and submit directly on each institution’s official portal.',
                },
              ].map((step) => (
                <div key={step.num} className="flex gap-4">
                  <span className="font-mono text-sm font-semibold text-[#7657E8] pt-0.5 tabular-nums">
                    {step.num}.
                  </span>
                  <div>
                    <h3 className="font-display text-base font-semibold text-[#111827] dark:text-white mb-1">
                      {step.title}
                    </h3>
                    <p className="text-sm text-[#64748B] dark:text-slate-400 leading-relaxed">
                      {step.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-[#111827] p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#111827] dark:text-white mb-6">
                Why Students Choose DeeqFinder
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6">
                {[
                  {
                    icon: ShieldCheck,
                    title: 'Clear verification labels',
                    body: 'We separate reviewed records from illustrative demo listings and never invent admission guarantees.',
                  },
                  {
                    icon: FolderKanban,
                    title: 'Private document organization',
                    body: 'Keep CVs, transcripts, language scores, and reference letters grouped securely under your account.',
                  },
                  {
                    icon: BellRing,
                    title: 'Deduplicated deadline reminders',
                    body: 'Automatic alerts highlight upcoming closings for saved scholarships right inside your dashboard.',
                  },
                  {
                    icon: Compass,
                    title: 'Rule-based eligibility matching',
                    body: 'See exactly which criteria match your profile and which requirements need extra attention.',
                  },
                ].map((item) => (
                  <div key={item.title} className="space-y-2">
                    <item.icon className="w-5 h-5 text-[#16B89A]" />
                    <h3 className="font-display text-sm font-semibold text-[#111827] dark:text-white">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#64748B] dark:text-slate-400 leading-relaxed">
                      {item.body}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-[#E5E7EB] dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
              <p className="text-xs text-[#64748B] dark:text-slate-400 max-w-md">
                Genuine student testimonials will be published here once verified cohorts submit permissioned feedback.
              </p>
              <button
                type="button"
                onClick={() => navigate('about')}
                className="text-sm font-semibold text-[#7657E8] hover:text-[#6343D9] whitespace-nowrap"
              >
                Read our mission
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Application Guidance Spotlight */}
      <section className="bg-white dark:bg-[#0F172A] border-y border-[#E5E7EB] dark:border-slate-800 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-5 rounded-2xl overflow-hidden bg-slate-200 dark:bg-slate-800 min-h-[260px]">
              <img
                src={IMG_GUIDES}
                alt="Student organizing scholarship application documents on a study desk"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="lg:col-span-7 flex flex-col justify-center">
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111827] dark:text-white mb-3">
                Practical Application Guidance
              </h2>
              <p className="text-sm sm:text-base text-[#64748B] dark:text-slate-400 mb-6 max-w-2xl">
                Prepare stronger CVs, tailored motivation letters, credible reference letters, and spot scholarship scams before you apply.
              </p>

              <div className="divide-y divide-[#E5E7EB] dark:divide-slate-800 border-y border-[#E5E7EB] dark:border-slate-800 mb-6">
                {guides.filter((g) => g.published).slice(0, 4).map((guide) => (
                  <button
                    key={guide.id}
                    type="button"
                    onClick={() => navigate('guides', { guideId: guide.id })}
                    className="w-full py-3.5 flex items-center justify-between gap-4 text-left hover:text-[#7657E8] transition-colors group"
                  >
                    <div>
                      <span className="text-sm font-medium text-[#111827] dark:text-white group-hover:text-[#7657E8]">
                        {guide.title}
                      </span>
                      <span className="block sm:inline sm:ml-2 text-xs text-[#64748B] dark:text-slate-400">
                        {guide.category} · {guide.readTime}
                      </span>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#64748B] group-hover:text-[#7657E8] shrink-0" />
                  </button>
                ))}
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => navigate('guides')}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#7657E8] hover:text-[#6343D9]"
                >
                  Browse all {guides.filter((g) => g.published).length} guides
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16">
        <div className="rounded-2xl bg-[#111827] dark:bg-[#1E293B] px-6 sm:px-10 py-10 sm:py-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight mb-2">
              Stay Ahead of Closing Dates
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Get practical reminders when major international scholarship cycles open and when new guides are added to DeeqFinder.
            </p>
          </div>

          <form onSubmit={handleNewsletter} className="w-full lg:w-auto lg:min-w-[380px] space-y-2">
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="email"
                value={nlEmail}
                onChange={(e) => setNlEmail(e.target.value)}
                placeholder="Enter your email address"
                aria-label="Email address for scholarship alerts"
                className="flex-1 px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#16B89A]"
              />
              <button
                type="submit"
                className="px-6 py-3 rounded-lg bg-[#7657E8] hover:bg-[#6343D9] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                Subscribe
              </button>
            </div>
            {nlStatus.text && (
              <p
                className={`text-xs ${
                  nlStatus.ok ? 'text-[#16B89A]' : 'text-rose-300'
                }`}
              >
                {nlStatus.text}
              </p>
            )}
          </form>
        </div>
      </section>
    </div>
  );
};
