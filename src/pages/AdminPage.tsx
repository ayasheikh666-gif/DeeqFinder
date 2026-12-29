import React, { useState } from 'react';
import {
  LayoutDashboard,
  GraduationCap,
  Globe,
  BookOpen,
  Users,
  Inbox,
  LogOut,
  Plus,
  Trash2,
  Edit3,
  X,
  RotateCcw,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  AdminTab,
  DegreeLevel,
  FundingType,
  Guide,
  Scholarship,
} from '../types';
import { IMG_EUROPE } from '../data/seedData';

export const AdminPage: React.FC = () => {
  const {
    currentUser,
    adminTab,
    setAdminTab,
    navigate,
    logout,
    scholarships,
    countries,
    universities,
    studyFields,
    guides,
    users,
    contactMessages,
    reports,
    saveScholarship,
    deleteScholarship,
    togglePublishScholarship,
    toggleVerifyScholarship,
    addCountry,
    deleteCountry,
    addUniversity,
    deleteUniversity,
    addStudyField,
    deleteStudyField,
    saveGuide,
    deleteGuide,
    toggleUserRole,
    toggleUserActive,
    updateContactStatus,
    resolveReport,
    resetDemoData,
  } = useStore();

  const [editingScholarship, setEditingScholarship] = useState<Scholarship | null | 'new'>(null);
  const [schForm, setSchForm] = useState({
    title: '',
    institutionName: '',
    countryId: countries[0]?.id ?? 'c-uk',
    fundingType: 'Fully Funded' as FundingType,
    degreeLevels: ["Master's"] as DegreeLevel[],
    deadline: '2027-06-30',
    openingDate: '2026-11-01',
    officialUrl: 'https://',
    sourceUrl: 'https://',
    summary: '',
    tuitionCoverage: 'Confirm coverage on official portal.',
    livingAllowance: 'Confirm stipend on official portal.',
    accommodationInfo: 'Confirm housing details on official portal.',
    travelSupport: 'Confirm travel grant on official portal.',
  });

  const [countryName, setCountryName] = useState('');
  const [countryCode, setCountryCode] = useState('');
  const [uniName, setUniName] = useState('');
  const [uniCity, setUniCity] = useState('');
  const [uniCountryId, setUniCountryId] = useState(countries[0]?.id ?? 'c-uk');
  const [fieldName, setFieldName] = useState('');

  const [guideTitle, setGuideTitle] = useState('');
  const [guideExcerpt, setGuideExcerpt] = useState('');
  const [guideBody, setGuideBody] = useState('');
  const [guideCategory, setGuideCategory] = useState<Guide['category']>('Discovery');

  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-[#111827] dark:text-white mb-2">
          Administrator access required
        </h1>
        <p className="text-sm text-[#64748B] dark:text-slate-400 mb-6">
          Only authorized administrators can publish, verify, or edit DeeqFinder records.
        </p>
        <button
          type="button"
          onClick={() => navigate('auth')}
          className="px-6 py-3 rounded-lg bg-[#7657E8] hover:bg-[#6343D9] text-white text-sm font-semibold"
        >
          Sign In as Administrator
        </button>
      </div>
    );
  }

  const openNewScholarship = () => {
    setSchForm({
      title: '',
      institutionName: '',
      countryId: countries[0]?.id ?? 'c-uk',
      fundingType: 'Fully Funded',
      degreeLevels: ["Master's"],
      deadline: '2027-06-30',
      openingDate: '2026-11-01',
      officialUrl: 'https://',
      sourceUrl: 'https://',
      summary: '',
      tuitionCoverage: 'Confirm coverage on official portal.',
      livingAllowance: 'Confirm stipend on official portal.',
      accommodationInfo: 'Confirm housing details on official portal.',
      travelSupport: 'Confirm travel grant on official portal.',
    });
    setEditingScholarship('new');
  };

  const openEditScholarship = (s: Scholarship) => {
    setSchForm({
      title: s.title,
      institutionName: s.institutionName,
      countryId: s.countryId,
      fundingType: s.fundingType,
      degreeLevels: s.degreeLevels,
      deadline: s.deadline,
      openingDate: s.openingDate,
      officialUrl: s.officialUrl,
      sourceUrl: s.sourceUrl,
      summary: s.summary,
      tuitionCoverage: s.tuitionCoverage,
      livingAllowance: s.livingAllowance,
      accommodationInfo: s.accommodationInfo,
      travelSupport: s.travelSupport,
    });
    setEditingScholarship(s);
  };

  const handleSaveScholarship = (e: React.FormEvent) => {
    e.preventDefault();
    const existing = editingScholarship && editingScholarship !== 'new' ? editingScholarship : null;
    saveScholarship({
      id: existing?.id,
      title: schForm.title,
      institutionName: schForm.institutionName,
      countryId: schForm.countryId,
      fundingType: schForm.fundingType,
      degreeLevels: schForm.degreeLevels,
      studyFieldIds: existing?.studyFieldIds ?? ['f-all'],
      summary: schForm.summary || 'Confirm complete details on the official institution page.',
      eligibleNationalities: existing?.eligibleNationalities ?? ['All Countries'],
      tuitionCoverage: schForm.tuitionCoverage,
      livingAllowance: schForm.livingAllowance,
      accommodationInfo: schForm.accommodationInfo,
      travelSupport: schForm.travelSupport,
      eligibilityCriteria: existing?.eligibilityCriteria ?? ['Confirm official eligibility criteria.'],
      academicRequirements: existing?.academicRequirements ?? ['Confirm institutional admission rules.'],
      requiredDocuments: existing?.requiredDocuments ?? ['Official transcripts', 'CV', 'Statement of purpose'],
      applicationProcedure: existing?.applicationProcedure ?? ['Visit the official website to review and submit directly.'],
      openingDate: schForm.openingDate,
      deadline: schForm.deadline,
      officialUrl: schForm.officialUrl,
      sourceUrl: schForm.sourceUrl || schForm.officialUrl,
      imageUrl: existing?.imageUrl ?? IMG_EUROPE,
      featured: existing?.featured ?? false,
      verificationStatus: existing?.verificationStatus ?? 'pending_review',
      publicationStatus: existing?.publicationStatus ?? 'draft',
      lastVerifiedDate: existing?.lastVerifiedDate ?? new Date().toISOString().slice(0, 10),
      isDemo: existing?.isDemo ?? false,
    });
    setEditingScholarship(null);
  };

  const navItems: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }>; badge?: number }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'scholarships', label: 'Scholarships', icon: GraduationCap, badge: scholarships.length },
    { id: 'taxonomies', label: 'Countries & Fields', icon: Globe },
    { id: 'guides', label: 'Guides', icon: BookOpen, badge: guides.length },
    { id: 'users', label: 'Users', icon: Users, badge: users.length },
    {
      id: 'inbox',
      label: 'Inbox & Reports',
      icon: Inbox,
      badge:
        contactMessages.filter((m) => m.status === 'new').length +
        reports.filter((r) => r.status === 'open').length || undefined,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <aside className="lg:col-span-3 lg:sticky lg:top-24 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-[#111827] p-4">
          <div className="px-2 pb-4 mb-3 border-b border-[#E5E7EB] dark:border-slate-800">
            <p className="font-display font-bold text-[#111827] dark:text-white">
              Admin Console
            </p>
            <p className="text-xs text-[#64748B] dark:text-slate-400 truncate mt-0.5">
              {currentUser.email}
            </p>
          </div>
          <nav className="flex lg:flex-col gap-1 overflow-x-auto pb-1 lg:pb-0">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = adminTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setAdminTab(item.id)}
                  className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors shrink-0 ${
                    active
                      ? 'bg-[#F0ECFD] dark:bg-[#7657E8]/20 text-[#7657E8]'
                      : 'text-[#64748B] dark:text-slate-400 hover:bg-[#F7F8FC] dark:hover:bg-slate-800 hover:text-[#111827] dark:hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span className="font-mono text-xs tabular-nums opacity-80">{item.badge}</span>
                  )}
                </button>
              );
            })}

            <button
              type="button"
              onClick={resetDemoData}
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-[#64748B] dark:text-slate-400 hover:bg-[#F7F8FC] dark:hover:bg-slate-800 lg:mt-3 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-4 h-4 shrink-0" />
              <span>Reset Demo Data</span>
            </button>

            <button
              type="button"
              onClick={logout}
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 whitespace-nowrap shrink-0"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              <span>Sign Out</span>
            </button>
          </nav>
        </aside>

        <section className="lg:col-span-9 space-y-6">
          {adminTab === 'overview' && (
            <>
              <div className="rounded-2xl border border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-[#111827] p-6">
                <h1 className="font-display text-2xl font-bold text-[#111827] dark:text-white">
                  Administration Overview
                </h1>
                <p className="text-sm text-[#64748B] dark:text-slate-400 mt-1">
                  Manage scholarships, verification states, taxonomies, application guides, and user messages.
                </p>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: 'Total scholarships', val: scholarships.length },
                  { label: 'Published', val: scholarships.filter((s) => s.publicationStatus === 'published').length },
                  { label: 'Verified records', val: scholarships.filter((s) => s.verificationStatus === 'verified').length },
                  { label: 'Open reports & messages', val: reports.filter((r) => r.status === 'open').length + contactMessages.filter((m) => m.status === 'new').length },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="p-5 rounded-xl border border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-[#111827]"
                  >
                    <p className="font-display text-3xl font-bold tabular-nums text-[#111827] dark:text-white">
                      {stat.val}
                    </p>
                    <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1">{stat.label}</p>
                  </div>
                ))}
              </div>
            </>
          )}

          {adminTab === 'scholarships' && (
            <div className="rounded-2xl border border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-[#111827] p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
                <h1 className="font-display text-2xl font-bold text-[#111827] dark:text-white">
                  Manage Scholarships
                </h1>
                <button
                  type="button"
                  onClick={openNewScholarship}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#7657E8] hover:bg-[#6343D9] text-white text-sm font-semibold whitespace-nowrap"
                >
                  <Plus className="w-4 h-4" />
                  Add Scholarship
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead>
                    <tr className="border-b border-[#E5E7EB] dark:border-slate-800 text-xs text-[#64748B] dark:text-slate-400">
                      <th className="py-3 pr-4 font-medium">Title</th>
                      <th className="py-3 px-3 font-medium">Status</th>
                      <th className="py-3 px-3 font-medium">Verification</th>
                      <th className="py-3 px-3 font-medium">Deadline</th>
                      <th className="py-3 pl-3 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E7EB] dark:divide-slate-800">
                    {scholarships.map((s) => (
                      <tr key={s.id}>
                        <td className="py-3.5 pr-4">
                          <p className="font-medium text-[#111827] dark:text-white">{s.title}</p>
                          <p className="text-xs text-[#64748B] dark:text-slate-400">
                            {s.institutionName}
                          </p>
                        </td>
                        <td className="py-3.5 px-3">
                          <button
                            type="button"
                            onClick={() => togglePublishScholarship(s.id)}
                            className={`text-xs font-semibold hover:underline ${
                              s.publicationStatus === 'published'
                                ? 'text-[#16B89A]'
                                : 'text-[#64748B] dark:text-slate-400'
                            }`}
                          >
                            {s.publicationStatus === 'published' ? 'Published' : 'Draft'}
                          </button>
                        </td>
                        <td className="py-3.5 px-3">
                          <button
                            type="button"
                            onClick={() => toggleVerifyScholarship(s.id)}
                            className={`text-xs font-semibold hover:underline ${
                              s.verificationStatus === 'verified'
                                ? 'text-[#7657E8]'
                                : 'text-amber-700 dark:text-amber-400'
                            }`}
                          >
                            {s.verificationStatus === 'verified' ? 'Verified' : 'Pending'}
                          </button>
                        </td>
                        <td className="py-3.5 px-3 font-mono text-xs tabular-nums text-[#64748B] dark:text-slate-400 whitespace-nowrap">
                          {s.deadline}
                        </td>
                        <td className="py-3.5 pl-3 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => openEditScholarship(s)}
                            aria-label="Edit scholarship"
                            className="p-1.5 text-[#64748B] hover:text-[#7657E8]"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteScholarship(s.id)}
                            aria-label="Delete scholarship"
                            className="p-1.5 text-[#64748B] hover:text-rose-600 ml-1"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {adminTab === 'taxonomies' && (
            <div className="space-y-6">
              {/* Countries */}
              <div className="rounded-2xl border border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-4">
                <h2 className="font-display text-lg font-bold text-[#111827] dark:text-white">
                  Countries ({countries.length})
                </h2>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!countryName.trim()) return;
                    addCountry({
                      name: countryName.trim(),
                      code: (countryCode.trim() || 'XX').toUpperCase(),
                      region: 'Europe',
                      description: 'Added via administrator console.',
                    });
                    setCountryName('');
                    setCountryCode('');
                  }}
                  className="flex flex-wrap gap-2"
                >
                  <input
                    value={countryName}
                    onChange={(e) => setCountryName(e.target.value)}
                    placeholder="Country name"
                    className="flex-1 min-w-[160px] px-3 py-2 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-[#F7F8FC] dark:bg-[#0F172A] text-sm text-[#111827] dark:text-slate-100"
                  />
                  <input
                    value={countryCode}
                    onChange={(e) => setCountryCode(e.target.value)}
                    placeholder="ISO (e.g. NL)"
                    className="w-28 px-3 py-2 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-[#F7F8FC] dark:bg-[#0F172A] text-sm text-[#111827] dark:text-slate-100"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-[#7657E8] text-white text-xs font-semibold"
                  >
                    Add
                  </button>
                </form>
                <div className="flex flex-wrap gap-2">
                  {countries.map((c) => (
                    <div
                      key={c.id}
                      className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#E5E7EB] dark:border-slate-700 text-xs text-[#111827] dark:text-slate-200"
                    >
                      <span>{c.name}</span>
                      <button
                        type="button"
                        onClick={() => deleteCountry(c.id)}
                        className="text-[#64748B] hover:text-rose-600"
                        aria-label={`Remove ${c.name}`}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Universities */}
              <div className="rounded-2xl border border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-4">
                <h2 className="font-display text-lg font-bold text-[#111827] dark:text-white">
                  Universities & Networks ({universities.length})
                </h2>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!uniName.trim()) return;
                    addUniversity({
                      name: uniName.trim(),
                      city: uniCity.trim() || 'Multiple Cities',
                      countryId: uniCountryId,
                      website: 'https://example.edu',
                    });
                    setUniName('');
                    setUniCity('');
                  }}
                  className="flex flex-wrap gap-2"
                >
                  <input
                    value={uniName}
                    onChange={(e) => setUniName(e.target.value)}
                    placeholder="Institution name"
                    className="flex-1 min-w-[180px] px-3 py-2 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-[#F7F8FC] dark:bg-[#0F172A] text-sm text-[#111827] dark:text-slate-100"
                  />
                  <input
                    value={uniCity}
                    onChange={(e) => setUniCity(e.target.value)}
                    placeholder="City"
                    className="w-32 px-3 py-2 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-[#F7F8FC] dark:bg-[#0F172A] text-sm text-[#111827] dark:text-slate-100"
                  />
                  <select
                    value={uniCountryId}
                    onChange={(e) => setUniCountryId(e.target.value)}
                    className="px-3 py-2 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-[#F7F8FC] dark:bg-[#0F172A] text-sm text-[#111827] dark:text-slate-100"
                  >
                    {countries.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-[#7657E8] text-white text-xs font-semibold"
                  >
                    Add
                  </button>
                </form>
                <div className="divide-y divide-[#E5E7EB] dark:divide-slate-800">
                  {universities.map((u) => (
                    <div key={u.id} className="py-2 flex items-center justify-between text-sm">
                      <span className="text-[#111827] dark:text-slate-200">
                        {u.name} <span className="text-xs text-[#64748B]">· {u.city}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => deleteUniversity(u.id)}
                        className="text-[#64748B] hover:text-rose-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Study Fields */}
              <div className="rounded-2xl border border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-4">
                <h2 className="font-display text-lg font-bold text-[#111827] dark:text-white">
                  Study Fields ({studyFields.length})
                </h2>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!fieldName.trim()) return;
                    addStudyField({ name: fieldName.trim(), description: 'Added via admin console.' });
                    setFieldName('');
                  }}
                  className="flex gap-2"
                >
                  <input
                    value={fieldName}
                    onChange={(e) => setFieldName(e.target.value)}
                    placeholder="Study field name"
                    className="flex-1 px-3 py-2 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-[#F7F8FC] dark:bg-[#0F172A] text-sm text-[#111827] dark:text-slate-100"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-[#7657E8] text-white text-xs font-semibold"
                  >
                    Add
                  </button>
                </form>
                <div className="flex flex-wrap gap-2">
                  {studyFields.map((f) => (
                    <div
                      key={f.id}
                      className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#E5E7EB] dark:border-slate-700 text-xs text-[#111827] dark:text-slate-200"
                    >
                      <span>{f.name}</span>
                      <button
                        type="button"
                        onClick={() => deleteStudyField(f.id)}
                        className="text-[#64748B] hover:text-rose-600"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {adminTab === 'guides' && (
            <div className="rounded-2xl border border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-6">
              <h1 className="font-display text-2xl font-bold text-[#111827] dark:text-white">
                Manage Application Guides
              </h1>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!guideTitle.trim()) return;
                  saveGuide({
                    title: guideTitle.trim(),
                    slug: guideTitle.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-'),
                    category: guideCategory,
                    readTime: '5 min read',
                    excerpt: guideExcerpt.trim() || 'Practical advice for international applicants.',
                    sections: [
                      {
                        heading: 'Key guidance',
                        body: guideBody.trim() || 'Draft content created in the admin console.',
                      },
                    ],
                    published: true,
                  });
                  setGuideTitle('');
                  setGuideExcerpt('');
                  setGuideBody('');
                }}
                className="space-y-3 p-4 rounded-xl border border-[#E5E7EB] dark:border-slate-800 bg-[#F7F8FC] dark:bg-[#0F172A]"
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    required
                    value={guideTitle}
                    onChange={(e) => setGuideTitle(e.target.value)}
                    placeholder="Guide title"
                    className="sm:col-span-2 px-3 py-2 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-[#111827] text-sm"
                  />
                  <select
                    value={guideCategory}
                    onChange={(e) => setGuideCategory(e.target.value as Guide['category'])}
                    className="px-3 py-2 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-[#111827] text-sm"
                  >
                    <option value="Discovery">Discovery</option>
                    <option value="Documents">Documents</option>
                    <option value="Essays">Essays</option>
                    <option value="Interviews">Interviews</option>
                    <option value="Safety">Safety</option>
                  </select>
                </div>
                <input
                  value={guideExcerpt}
                  onChange={(e) => setGuideExcerpt(e.target.value)}
                  placeholder="Short excerpt summary"
                  className="w-full px-3 py-2 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-[#111827] text-sm"
                />
                <textarea
                  rows={2}
                  value={guideBody}
                  onChange={(e) => setGuideBody(e.target.value)}
                  placeholder="Main guidance content..."
                  className="w-full px-3 py-2 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-[#111827] text-sm"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#7657E8] text-white text-xs font-semibold"
                >
                  Publish Guide
                </button>
              </form>

              <div className="divide-y divide-[#E5E7EB] dark:divide-slate-800">
                {guides.map((g) => (
                  <div key={g.id} className="py-3 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-medium text-[#111827] dark:text-white">{g.title}</p>
                      <p className="text-xs text-[#64748B] dark:text-slate-400">
                        {g.category} · Updated {g.updatedAt}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteGuide(g.id)}
                      className="text-[#64748B] hover:text-rose-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {adminTab === 'users' && (
            <div className="rounded-2xl border border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-[#111827] p-6">
              <h1 className="font-display text-2xl font-bold text-[#111827] dark:text-white mb-5">
                Registered Users
              </h1>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead>
                    <tr className="border-b border-[#E5E7EB] dark:border-slate-800 text-xs text-[#64748B] dark:text-slate-400">
                      <th className="py-3 pr-4">User</th>
                      <th className="py-3 px-3">Role</th>
                      <th className="py-3 px-3">Status</th>
                      <th className="py-3 pl-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E7EB] dark:divide-slate-800">
                    {users.map((u) => (
                      <tr key={u.id}>
                        <td className="py-3 pr-4">
                          <p className="font-medium text-[#111827] dark:text-white">
                            {u.profile.fullName}
                          </p>
                          <p className="text-xs text-[#64748B] dark:text-slate-400">{u.email}</p>
                        </td>
                        <td className="py-3 px-3 capitalize text-xs text-[#111827] dark:text-slate-200">
                          {u.role}
                        </td>
                        <td className="py-3 px-3 text-xs">
                          <span className={u.isActive ? 'text-[#16B89A]' : 'text-rose-500'}>
                            {u.isActive ? 'Active' : 'Disabled'}
                          </span>
                        </td>
                        <td className="py-3 pl-3 text-right whitespace-nowrap space-x-3 text-xs">
                          <button
                            type="button"
                            onClick={() => toggleUserRole(u.id)}
                            className="font-medium text-[#7657E8] hover:underline"
                          >
                            Switch role
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleUserActive(u.id)}
                            className="font-medium text-[#64748B] hover:text-[#111827] dark:hover:text-white"
                          >
                            {u.isActive ? 'Disable' : 'Enable'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {adminTab === 'inbox' && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-4">
                <h2 className="font-display text-xl font-bold text-[#111827] dark:text-white">
                  Contact Messages ({contactMessages.length})
                </h2>
                {contactMessages.length === 0 ? (
                  <p className="text-sm text-[#64748B]">No contact messages yet.</p>
                ) : (
                  <div className="divide-y divide-[#E5E7EB] dark:divide-slate-800">
                    {contactMessages.map((m) => (
                      <div key={m.id} className="py-4 space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="font-semibold text-sm text-[#111827] dark:text-white">
                            {m.subject}
                          </p>
                          <select
                            value={m.status}
                            onChange={(e) =>
                              updateContactStatus(m.id, e.target.value as typeof m.status)
                            }
                            className="px-2 py-1 rounded border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-[#0F172A] text-xs"
                          >
                            <option value="new">New</option>
                            <option value="reviewed">Reviewed</option>
                            <option value="resolved">Resolved</option>
                          </select>
                        </div>
                        <p className="text-xs text-[#64748B] dark:text-slate-400">
                          {m.name} · {m.email} · {m.createdAt}
                        </p>
                        <p className="text-sm text-[#111827] dark:text-slate-200">{m.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-4">
                <h2 className="font-display text-xl font-bold text-[#111827] dark:text-white">
                  Scholarship Reports ({reports.length})
                </h2>
                {reports.length === 0 ? (
                  <p className="text-sm text-[#64748B]">No open listing reports.</p>
                ) : (
                  <div className="divide-y divide-[#E5E7EB] dark:divide-slate-800">
                    {reports.map((r) => (
                      <div key={r.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-1">
                          <p className="text-sm font-semibold text-[#111827] dark:text-white">
                            {r.reason} —{' '}
                            {scholarships.find((s) => s.id === r.scholarshipId)?.title ?? 'Listing'}
                          </p>
                          <p className="text-xs text-[#64748B] dark:text-slate-400">
                            {r.reporterEmail} · {r.createdAt} · Status: {r.status}
                          </p>
                          {r.details && (
                            <p className="text-sm text-[#111827] dark:text-slate-200">{r.details}</p>
                          )}
                        </div>
                        {r.status === 'open' && (
                          <button
                            type="button"
                            onClick={() => resolveReport(r.id)}
                            className="px-3.5 py-2 rounded-lg bg-[#16B89A] text-white text-xs font-semibold whitespace-nowrap shrink-0"
                          >
                            Mark Resolved
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Add / Edit Scholarship Modal */}
      {editingScholarship && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-slate-700 p-6 shadow-xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display text-lg font-bold text-[#111827] dark:text-white">
                {editingScholarship === 'new' ? 'Add Scholarship Listing' : 'Edit Scholarship'}
              </h2>
              <button
                type="button"
                onClick={() => setEditingScholarship(null)}
                className="text-[#64748B] hover:text-[#111827] dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveScholarship} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#64748B] mb-1">Title</label>
                  <input
                    required
                    value={schForm.title}
                    onChange={(e) => setSchForm((p) => ({ ...p, title: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-[#F7F8FC] dark:bg-[#0F172A] text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#64748B] mb-1">Institution / Provider</label>
                  <input
                    required
                    value={schForm.institutionName}
                    onChange={(e) => setSchForm((p) => ({ ...p, institutionName: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-[#F7F8FC] dark:bg-[#0F172A] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#64748B] mb-1">Country</label>
                  <select
                    value={schForm.countryId}
                    onChange={(e) => setSchForm((p) => ({ ...p, countryId: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-[#F7F8FC] dark:bg-[#0F172A] text-sm"
                  >
                    {countries.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#64748B] mb-1">Funding Type</label>
                  <select
                    value={schForm.fundingType}
                    onChange={(e) => setSchForm((p) => ({ ...p, fundingType: e.target.value as FundingType }))}
                    className="w-full px-3 py-2 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-[#F7F8FC] dark:bg-[#0F172A] text-sm"
                  >
                    <option value="Fully Funded">Fully Funded</option>
                    <option value="Partial Funding">Partial Funding</option>
                    <option value="Tuition Waiver">Tuition Waiver</option>
                    <option value="Stipend Only">Stipend Only</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#64748B] mb-1">Opening Date</label>
                  <input
                    type="date"
                    value={schForm.openingDate}
                    onChange={(e) => setSchForm((p) => ({ ...p, openingDate: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-[#F7F8FC] dark:bg-[#0F172A] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#64748B] mb-1">Deadline</label>
                  <input
                    type="date"
                    required
                    value={schForm.deadline}
                    onChange={(e) => setSchForm((p) => ({ ...p, deadline: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-[#F7F8FC] dark:bg-[#0F172A] text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#64748B] mb-1">Official Application URL</label>
                  <input
                    type="url"
                    required
                    value={schForm.officialUrl}
                    onChange={(e) => setSchForm((p) => ({ ...p, officialUrl: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-[#F7F8FC] dark:bg-[#0F172A] text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#64748B] mb-1">Summary</label>
                  <textarea
                    rows={3}
                    value={schForm.summary}
                    onChange={(e) => setSchForm((p) => ({ ...p, summary: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-[#F7F8FC] dark:bg-[#0F172A] text-sm"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-[#E5E7EB] dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setEditingScholarship(null)}
                  className="px-4 py-2 rounded-lg text-sm text-[#64748B]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-[#7657E8] hover:bg-[#6343D9] text-white text-sm font-semibold"
                >
                  Save Listing
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
