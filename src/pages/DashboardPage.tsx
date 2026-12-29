import React, { useMemo, useState } from 'react';
import {
  LayoutDashboard,
  Search,
  Bookmark,
  ClipboardList,
  FolderOpen,
  Compass,
  Bell,
  Settings,
  LogOut,
  Trash2,
  Download,
  Upload,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Plus,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  ApplicationStatus,
  DashboardTab,
  DegreeLevel,
  DocumentCategory,
  FundingType,
  StudentApplication,
} from '../types';
import {
  computeProfileCompletion,
  computeScholarshipMatch,
  formatDeadlineRelative,
} from '../utils/matching';

const APP_STATUSES: ApplicationStatus[] = [
  'Interested',
  'Preparing',
  'Ready to Apply',
  'Submitted',
  'Interview',
  'Accepted',
  'Rejected',
  'Withdrawn',
];

const DOC_CATEGORIES: DocumentCategory[] = [
  'CV / Resume',
  'Motivation Letter',
  'Personal Statement',
  'Recommendation Letter',
  'Academic Transcript',
  'Certificate',
  'Language Proficiency',
];

export const DashboardPage: React.FC = () => {
  const {
    currentUser,
    dashboardTab,
    setDashboardTab,
    navigate,
    logout,
    scholarships,
    publishedScholarships,
    countries,
    studyFields,
    mySavedScholarships,
    myApplications,
    myDocuments,
    myNotifications,
    myRecentlyViewed,
    unreadNotificationCount,
    toggleSaveScholarship,
    createApplication,
    updateApplication,
    deleteApplication,
    uploadDocument,
    deleteDocument,
    markNotificationRead,
    markAllNotificationsRead,
    updateProfile,
    changePassword,
  } = useStore();

  const [savedSearch, setSavedSearch] = useState('');
  const [appStatusFilter, setAppStatusFilter] = useState<ApplicationStatus | 'All'>('All');
  const [activeAppId, setActiveAppId] = useState<string | null>(null);
  const [newAppSchId, setNewAppSchId] = useState('');
  const [appNoteDraft, setAppNoteDraft] = useState('');
  const [docCategory, setDocCategory] = useState<DocumentCategory>('CV / Resume');
  const [docError, setDocError] = useState('');
  const [pwCurrent, setPwCurrent] = useState('');
  const [pwNew, setPwNew] = useState('');
  const [pwError, setPwError] = useState('');

  // Profile form state synced cleanly when user switches tab
  const [profileDraft, setProfileDraft] = useState(
    currentUser?.profile ?? {
      fullName: '',
      countryOfResidence: '',
      nationality: '',
      educationLevel: '',
      currentInstitution: '',
      fieldOfStudy: '',
      graduationYear: '',
      preferredDestinations: [] as string[],
      preferredDegreeLevels: [] as DegreeLevel[],
      fundingPreference: 'Fully Funded' as FundingType | 'Any',
      profilePhoto: '',
    }
  );

  const matches = useMemo(() => {
    if (!currentUser) return [];
    return publishedScholarships
      .map((s) => computeScholarshipMatch(s, currentUser.profile, countries, studyFields))
      .sort((a, b) => b.percentage - a.percentage);
  }, [publishedScholarships, currentUser, countries, studyFields]);

  if (!currentUser) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-[#111827] dark:text-white mb-2">
          Sign in to access your dashboard
        </h1>
        <p className="text-sm text-[#64748B] dark:text-slate-400 mb-6">
          Your saved scholarships, applications, private documents, and matches are protected behind your student account.
        </p>
        <button
          type="button"
          onClick={() => navigate('auth')}
          className="px-6 py-3 rounded-lg bg-[#7657E8] hover:bg-[#6343D9] text-white text-sm font-semibold"
        >
          Go to Sign In
        </button>
      </div>
    );
  }

  const completion = computeProfileCompletion(currentUser.profile);
  const savedItems = mySavedScholarships
    .map((sav) => ({ sav, sch: scholarships.find((s) => s.id === sav.scholarshipId) }))
    .filter((x): x is { sav: typeof x.sav; sch: NonNullable<typeof x.sch> } => Boolean(x.sch));

  const filteredSaved = savedItems.filter(({ sch }) =>
    `${sch.title} ${sch.institutionName}`.toLowerCase().includes(savedSearch.trim().toLowerCase())
  );

  const upcomingDeadlines = savedItems
    .map(({ sch }) => ({ sch, dl: formatDeadlineRelative(sch.deadline) }))
    .filter(({ dl }) => !dl.closed && dl.daysLeft <= 60)
    .sort((a, b) => a.dl.daysLeft - b.dl.daysLeft);

  const filteredApps = myApplications.filter(
    (app) => appStatusFilter === 'All' || app.status === appStatusFilter
  );

  const activeApp: StudentApplication | null =
    myApplications.find((a) => a.id === activeAppId) ?? null;

  const appCountsByStatus = APP_STATUSES.map((st) => ({
    status: st,
    count: myApplications.filter((a) => a.status === st).length,
  })).filter((row) => row.count > 0);

  const maxStatusCount = Math.max(1, ...appCountsByStatus.map((r) => r.count));

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setDocError('');
    const res = await uploadDocument(file, docCategory);
    if (!res.ok) setDocError(res.error ?? 'Upload failed.');
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/') || file.size > 1024 * 1024) {
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setProfileDraft((p) => ({ ...p, profilePhoto: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const navButtons: { id: DashboardTab | 'find'; label: string; icon: React.ComponentType<{ className?: string }>; badge?: number }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'find', label: 'Find Scholarships', icon: Search },
    { id: 'saved', label: 'Saved Scholarships', icon: Bookmark, badge: mySavedScholarships.length },
    { id: 'applications', label: 'My Applications', icon: ClipboardList, badge: myApplications.length },
    { id: 'documents', label: 'My Documents', icon: FolderOpen, badge: myDocuments.length },
    { id: 'matches', label: 'Scholarship Matches', icon: Compass },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: unreadNotificationCount || undefined },
    { id: 'profile', label: 'Profile Settings', icon: Settings },
  ];

  const handleSelectNav = (id: DashboardTab | 'find') => {
    if (id === 'find') {
      navigate('directory');
      return;
    }
    if (id === 'profile') {
      setProfileDraft(currentUser.profile);
    }
    setDashboardTab(id);
  };

  const formatBytes = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3 lg:sticky lg:top-24 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-[#111827] p-4">
          <div className="flex items-center gap-3 px-2 pb-4 mb-3 border-b border-[#E5E7EB] dark:border-slate-800">
            {currentUser.profile.profilePhoto ? (
              <img
                src={currentUser.profile.profilePhoto}
                alt={currentUser.profile.fullName}
                className="w-10 h-10 rounded-full object-cover shrink-0"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-[#F0ECFD] dark:bg-[#7657E8]/25 text-[#7657E8] font-display font-bold flex items-center justify-center shrink-0">
                {currentUser.profile.fullName.charAt(0).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#111827] dark:text-white truncate">
                {currentUser.profile.fullName}
              </p>
              <p className="text-xs text-[#64748B] dark:text-slate-400 truncate">
                {currentUser.profile.nationality || 'Student account'}
              </p>
            </div>
          </div>

          <nav className="flex lg:flex-col gap-1 overflow-x-auto pb-1 lg:pb-0">
            {navButtons.map((item) => {
              const Icon = item.icon;
              const active = dashboardTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectNav(item.id)}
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
              onClick={logout}
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors lg:mt-3 whitespace-nowrap shrink-0"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              <span>Sign Out</span>
            </button>
          </nav>
        </aside>

        {/* Main Workspace Panel */}
        <section className="lg:col-span-9 space-y-6">
          {/* OVERVIEW */}
          {dashboardTab === 'overview' && (
            <>
              <div className="rounded-2xl border border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-[#111827] p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                <div>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#111827] dark:text-white">
                    Welcome back, {currentUser.profile.fullName.split(' ')[0]}
                  </h1>
                  <p className="text-sm text-[#64748B] dark:text-slate-400 mt-1">
                    Track your scholarship shortlist, document readiness, and upcoming official deadlines.
                  </p>
                </div>
                <div className="sm:w-56 shrink-0">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="text-[#64748B] dark:text-slate-400">Profile completion</span>
                    <span className="font-mono font-semibold tabular-nums text-[#111827] dark:text-white">
                      {completion.percent}%
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[#E5E7EB] dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-[#16B89A] rounded-full transition-all"
                      style={{ width: `${completion.percent}%` }}
                    />
                  </div>
                  {completion.percent < 100 && (
                    <button
                      type="button"
                      onClick={() => handleSelectNav('profile')}
                      className="text-xs font-medium text-[#7657E8] hover:underline mt-1.5"
                    >
                      Finish profile for better matches
                    </button>
                  )}
                </div>
              </div>

              {/* KPI Strip */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: 'Saved scholarships', value: mySavedScholarships.length, tab: 'saved' as DashboardTab },
                  { label: 'Tracked applications', value: myApplications.length, tab: 'applications' as DashboardTab },
                  { label: 'Upcoming deadlines', value: upcomingDeadlines.length, tab: 'saved' as DashboardTab },
                  { label: 'Stored documents', value: myDocuments.length, tab: 'documents' as DashboardTab },
                ].map((kpi) => (
                  <button
                    key={kpi.label}
                    type="button"
                    onClick={() => setDashboardTab(kpi.tab)}
                    className="text-left p-5 rounded-xl border border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-[#111827] hover:border-[#7657E8] transition-colors"
                  >
                    <p className="font-display text-3xl font-bold tabular-nums text-[#111827] dark:text-white">
                      {kpi.value}
                    </p>
                    <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1">{kpi.label}</p>
                  </button>
                ))}
              </div>

              {/* Progress chart + Upcoming Deadlines */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="rounded-xl border border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-[#111827] p-6">
                  <h2 className="font-display text-base font-semibold text-[#111827] dark:text-white mb-4">
                    Application Progress
                  </h2>
                  {appCountsByStatus.length === 0 ? (
                    <p className="text-sm text-[#64748B] dark:text-slate-400">
                      No applications tracked yet. Add a scholarship to visualize progress.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {appCountsByStatus.map((row) => (
                        <div key={row.status} className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span className="text-[#111827] dark:text-slate-200 font-medium">
                              {row.status}
                            </span>
                            <span className="font-mono tabular-nums text-[#64748B] dark:text-slate-400">
                              {row.count}
                            </span>
                          </div>
                          <div className="h-2 rounded-full bg-[#F7F8FC] dark:bg-slate-800 overflow-hidden">
                            <div
                              className="h-full bg-[#7657E8] rounded-full"
                              style={{ width: `${(row.count / maxStatusCount) * 100}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="rounded-xl border border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-[#111827] p-6">
                  <h2 className="font-display text-base font-semibold text-[#111827] dark:text-white mb-4">
                    Upcoming Deadlines (Next 60 Days)
                  </h2>
                  {upcomingDeadlines.length === 0 ? (
                    <p className="text-sm text-[#64748B] dark:text-slate-400">
                      No saved deadlines closing within the next 60 days.
                    </p>
                  ) : (
                    <ul className="divide-y divide-[#E5E7EB] dark:divide-slate-800">
                      {upcomingDeadlines.slice(0, 4).map(({ sch, dl }) => (
                        <li key={sch.id} className="py-2.5 flex items-center justify-between gap-3">
                          <button
                            type="button"
                            onClick={() => navigate('detail', { scholarshipId: sch.id })}
                            className="text-sm font-medium text-[#111827] dark:text-slate-100 hover:text-[#7657E8] text-left truncate"
                          >
                            {sch.title}
                          </button>
                          <span
                            className={`text-xs font-mono tabular-nums whitespace-nowrap shrink-0 ${
                              dl.urgent
                                ? 'text-amber-700 dark:text-amber-400 font-semibold'
                                : 'text-[#64748B] dark:text-slate-400'
                            }`}
                          >
                            {dl.label}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              {/* Top Recommended Matches & Recently Viewed */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="rounded-xl border border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-[#111827] p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-display text-base font-semibold text-[#111827] dark:text-white">
                      Recommended Matches
                    </h2>
                    <button
                      type="button"
                      onClick={() => setDashboardTab('matches')}
                      className="text-xs font-semibold text-[#7657E8] hover:underline"
                    >
                      See all
                    </button>
                  </div>
                  <div className="divide-y divide-[#E5E7EB] dark:divide-slate-800">
                    {matches.slice(0, 3).map((m) => (
                      <button
                        key={m.scholarship.id}
                        type="button"
                        onClick={() => navigate('detail', { scholarshipId: m.scholarship.id })}
                        className="w-full py-3 flex items-center justify-between gap-3 text-left hover:text-[#7657E8]"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-[#111827] dark:text-white truncate">
                            {m.scholarship.title}
                          </p>
                          <p className="text-xs text-[#64748B] dark:text-slate-400">
                            {m.tier} · {m.matchCount}/{m.totalCriteria} criteria met
                          </p>
                        </div>
                        <span className="font-mono text-xs font-semibold text-[#16B89A] tabular-nums shrink-0">
                          {m.percentage}%
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-[#111827] p-6">
                  <h2 className="font-display text-base font-semibold text-[#111827] dark:text-white mb-4">
                    Recently Viewed
                  </h2>
                  {myRecentlyViewed.length === 0 ? (
                    <p className="text-sm text-[#64748B] dark:text-slate-400">
                      Scholarships you inspect will appear here for quick access.
                    </p>
                  ) : (
                    <div className="divide-y divide-[#E5E7EB] dark:divide-slate-800">
                      {myRecentlyViewed.slice(0, 4).map((sch) => (
                        <button
                          key={sch.id}
                          type="button"
                          onClick={() => navigate('detail', { scholarshipId: sch.id })}
                          className="w-full py-3 flex items-center justify-between gap-3 text-left hover:text-[#7657E8]"
                        >
                          <span className="text-sm font-medium text-[#111827] dark:text-white truncate">
                            {sch.title}
                          </span>
                          <span className="text-xs text-[#64748B] dark:text-slate-400 whitespace-nowrap shrink-0">
                            Open →
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          {/* SAVED SCHOLARSHIPS */}
          {dashboardTab === 'saved' && (
            <div className="rounded-2xl border border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-[#111827] p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
                <div>
                  <h1 className="font-display text-2xl font-bold text-[#111827] dark:text-white">
                    Saved Scholarships
                  </h1>
                  <p className="text-sm text-[#64748B] dark:text-slate-400">
                    Your private shortlist with closing date reminders.
                  </p>
                </div>
                <input
                  type="text"
                  value={savedSearch}
                  onChange={(e) => setSavedSearch(e.target.value)}
                  placeholder="Search saved list..."
                  className="px-3.5 py-2 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-[#F7F8FC] dark:bg-[#0F172A] text-sm text-[#111827] dark:text-slate-100 focus-ring sm:w-64"
                />
              </div>

              {filteredSaved.length === 0 ? (
                <div className="py-12 text-center">
                  <p className="text-sm text-[#64748B] dark:text-slate-400 mb-4">
                    {savedItems.length === 0
                      ? 'You have not saved any scholarships yet.'
                      : 'No saved scholarships match your search.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate('directory')}
                    className="px-5 py-2.5 rounded-lg bg-[#7657E8] text-white text-sm font-semibold"
                  >
                    Browse Scholarships
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-[#E5E7EB] dark:divide-slate-800">
                  {filteredSaved.map(({ sch }) => {
                    const dl = formatDeadlineRelative(sch.deadline);
                    return (
                      <div
                        key={sch.id}
                        className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => navigate('detail', { scholarshipId: sch.id })}
                            className="font-display font-semibold text-[#111827] dark:text-white hover:text-[#7657E8] text-left"
                          >
                            {sch.title}
                          </button>
                          <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5 tabular-nums">
                            {sch.institutionName} · Deadline: {sch.deadline} ({dl.label})
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              createApplication(sch.id, 'Interested');
                              setDashboardTab('applications');
                            }}
                            className="px-3.5 py-2 rounded-lg bg-[#7657E8] hover:bg-[#6343D9] text-white text-xs font-semibold whitespace-nowrap"
                          >
                            Track
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleSaveScholarship(sch.id)}
                            aria-label="Remove saved scholarship"
                            className="p-2 rounded-lg border border-[#E5E7EB] dark:border-slate-700 text-[#64748B] hover:text-rose-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* APPLICATION TRACKER */}
          {dashboardTab === 'applications' && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-[#111827] p-6">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-5">
                  <div>
                    <h1 className="font-display text-2xl font-bold text-[#111827] dark:text-white">
                      My Applications
                    </h1>
                    <p className="text-sm text-[#64748B] dark:text-slate-400 mt-1">
                      Updating a status here tracks your personal progress only — it does not submit an application to any university.
                    </p>
                  </div>
                </div>

                {/* Add new tracked scholarship */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newAppSchId) return;
                    createApplication(newAppSchId, 'Interested');
                    setNewAppSchId('');
                  }}
                  className="flex flex-col sm:flex-row gap-2.5 pb-5 mb-5 border-b border-[#E5E7EB] dark:border-slate-800"
                >
                  <select
                    value={newAppSchId}
                    onChange={(e) => setNewAppSchId(e.target.value)}
                    className="flex-1 px-3.5 py-2.5 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-[#F7F8FC] dark:bg-[#0F172A] text-sm text-[#111827] dark:text-slate-100 focus-ring"
                  >
                    <option value="">Select a scholarship to track...</option>
                    {publishedScholarships.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.title}
                      </option>
                    ))}
                  </select>
                  <button
                    type="submit"
                    disabled={!newAppSchId}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#7657E8] hover:bg-[#6343D9] disabled:opacity-40 text-white text-sm font-semibold whitespace-nowrap"
                  >
                    <Plus className="w-4 h-4" />
                    Add to Tracker
                  </button>
                </form>

                {/* Status Filter Bar */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-4">
                  {(['All', ...APP_STATUSES] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setAppStatusFilter(st)}
                      className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                        appStatusFilter === st
                          ? 'bg-[#111827] dark:bg-[#7657E8] text-white'
                          : 'bg-[#F7F8FC] dark:bg-slate-800 text-[#64748B] dark:text-slate-300 hover:text-[#111827] dark:hover:text-white'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>

                {filteredApps.length === 0 ? (
                  <p className="py-10 text-center text-sm text-[#64748B] dark:text-slate-400">
                    No applications in this status view.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead>
                        <tr className="border-b border-[#E5E7EB] dark:border-slate-800 text-xs text-[#64748B] dark:text-slate-400">
                          <th className="py-3 pr-4 font-medium">Scholarship</th>
                          <th className="py-3 px-4 font-medium">Status</th>
                          <th className="py-3 px-4 font-medium">Deadline</th>
                          <th className="py-3 pl-4 font-medium text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E5E7EB] dark:divide-slate-800">
                        {filteredApps.map((app) => {
                          const sch = scholarships.find((s) => s.id === app.scholarshipId);
                          const dl = formatDeadlineRelative(app.deadline);
                          return (
                            <tr key={app.id} className="hover:bg-[#F7F8FC]/60 dark:hover:bg-slate-800/40">
                              <td className="py-3.5 pr-4">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setActiveAppId(app.id);
                                    setAppNoteDraft(app.notes);
                                  }}
                                  className="font-medium text-[#111827] dark:text-white hover:text-[#7657E8] text-left"
                                >
                                  {sch?.title ?? 'Scholarship'}
                                </button>
                                <p className="text-xs text-[#64748B] dark:text-slate-400">
                                  Updated {app.updatedAt}
                                </p>
                              </td>
                              <td className="py-3.5 px-4">
                                <select
                                  value={app.status}
                                  aria-label={`Change status for ${sch?.title ?? 'application'}`}
                                  onChange={(e) =>
                                    updateApplication(app.id, {
                                      status: e.target.value as ApplicationStatus,
                                    })
                                  }
                                  className="px-2.5 py-1.5 rounded-md border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-[#0F172A] text-xs font-medium text-[#111827] dark:text-slate-100"
                                >
                                  {APP_STATUSES.map((st) => (
                                    <option key={st} value={st}>
                                      {st}
                                    </option>
                                  ))}
                                </select>
                              </td>
                              <td className="py-3.5 px-4 font-mono text-xs tabular-nums text-[#64748B] dark:text-slate-400 whitespace-nowrap">
                                {app.deadline} ({dl.label})
                              </td>
                              <td className="py-3.5 pl-4 text-right whitespace-nowrap">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setActiveAppId(app.id);
                                    setAppNoteDraft(app.notes);
                                  }}
                                  className="text-xs font-semibold text-[#7657E8] hover:underline mr-3"
                                >
                                  Details
                                </button>
                                <button
                                  type="button"
                                  onClick={() => deleteApplication(app.id)}
                                  aria-label="Remove application"
                                  className="text-[#64748B] hover:text-rose-600 align-middle"
                                >
                                  <Trash2 className="w-4 h-4 inline" />
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Application Detail Modal */}
              {activeApp && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
                  <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-slate-700 p-6 shadow-xl space-y-5">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h2 className="font-display text-lg font-bold text-[#111827] dark:text-white">
                          {scholarships.find((s) => s.id === activeApp.scholarshipId)?.title}
                        </h2>
                        <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5 tabular-nums">
                          Tracked since {activeApp.applicationDate} · Deadline {activeApp.deadline}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveAppId(null)}
                        className="text-[#64748B] hover:text-[#111827] dark:hover:text-white"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#64748B] dark:text-slate-400 mb-1.5">
                        Personal notes & checklist
                      </label>
                      <textarea
                        rows={4}
                        value={appNoteDraft}
                        onChange={(e) => setAppNoteDraft(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-[#F7F8FC] dark:bg-[#0F172A] text-sm text-[#111827] dark:text-slate-100"
                      />
                      <div className="mt-2 flex items-center justify-between gap-2">
                        <a
                          href={activeApp.officialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#7657E8] hover:underline"
                        >
                          Open official portal
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                        <button
                          type="button"
                          onClick={() => {
                            updateApplication(activeApp.id, { notes: appNoteDraft });
                            setActiveAppId(null);
                          }}
                          className="px-4 py-2 rounded-lg bg-[#7657E8] text-white text-xs font-semibold"
                        >
                          Save Notes
                        </button>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-[#E5E7EB] dark:border-slate-800">
                      <h3 className="text-xs font-semibold text-[#111827] dark:text-white mb-3">
                        Status History
                      </h3>
                      <ol className="space-y-2.5">
                        {[...activeApp.history].reverse().map((h) => (
                          <li key={h.id} className="text-xs text-[#64748B] dark:text-slate-400">
                            <span className="font-semibold text-[#111827] dark:text-white">
                              {h.status}
                            </span>
                            <span className="mx-1.5">·</span>
                            <span className="font-mono">{h.timestamp.slice(0, 10)}</span>
                            <p className="mt-0.5">{h.note}</p>
                          </li>
                        ))}
                      </ol>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* DOCUMENTS */}
          {dashboardTab === 'documents' && (
            <div className="rounded-2xl border border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-6">
              <div>
                <h1 className="font-display text-2xl font-bold text-[#111827] dark:text-white">
                  My Documents
                </h1>
                <p className="text-sm text-[#64748B] dark:text-slate-400 mt-1">
                  Organize CVs, essays, transcripts, and certificates privately inside your local browser account (max 2 MB per file; PDF, DOC, DOCX, PNG, JPG).
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center p-4 rounded-xl border border-[#E5E7EB] dark:border-slate-800 bg-[#F7F8FC] dark:bg-[#0F172A]">
                <select
                  value={docCategory}
                  onChange={(e) => setDocCategory(e.target.value as DocumentCategory)}
                  className="px-3.5 py-2.5 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-[#111827] text-sm text-[#111827] dark:text-slate-100"
                >
                  {DOC_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <label className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#7657E8] hover:bg-[#6343D9] text-white text-sm font-semibold cursor-pointer whitespace-nowrap">
                  <Upload className="w-4 h-4" />
                  Upload Document
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                </label>
              </div>
              {docError && <p className="text-xs text-rose-600 dark:text-rose-400">{docError}</p>}

              {myDocuments.length === 0 ? (
                <div className="py-10 text-center text-sm text-[#64748B] dark:text-slate-400">
                  No documents uploaded yet. Files you upload are scoped strictly to your account.
                </div>
              ) : (
                <div className="divide-y divide-[#E5E7EB] dark:divide-slate-800">
                  {myDocuments.map((doc) => (
                    <div
                      key={doc.id}
                      className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#111827] dark:text-white truncate">
                          {doc.fileName}
                        </p>
                        <p className="text-xs text-[#64748B] dark:text-slate-400 tabular-nums mt-0.5">
                          {doc.category} · {formatBytes(doc.fileSize)} · Uploaded {doc.uploadedAt}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <a
                          href={doc.dataUrl}
                          download={doc.fileName}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5E7EB] dark:border-slate-700 text-xs font-medium text-[#111827] dark:text-slate-200 hover:bg-[#F7F8FC] dark:hover:bg-slate-800"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Download
                        </a>
                        <button
                          type="button"
                          onClick={() => deleteDocument(doc.id)}
                          aria-label={`Delete ${doc.fileName}`}
                          className="p-1.5 rounded-lg text-[#64748B] hover:text-rose-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* SCHOLARSHIP MATCHES */}
          {dashboardTab === 'matches' && (
            <div className="space-y-5">
              <div className="rounded-2xl border border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-[#111827] p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h1 className="font-display text-2xl font-bold text-[#111827] dark:text-white">
                      Scholarship Matches
                    </h1>
                    <p className="text-sm text-[#64748B] dark:text-slate-400 mt-1">
                      Transparent rule-based comparison against your profile preferences. Never guarantees eligibility or admission — always confirm directly with the host institution.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSelectNav('profile')}
                    className="px-4 py-2 rounded-lg border border-[#E5E7EB] dark:border-slate-700 text-xs font-semibold text-[#111827] dark:text-white whitespace-nowrap shrink-0"
                  >
                    Edit Preferences
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                {matches.map((m) => (
                  <div
                    key={m.scholarship.id}
                    className="rounded-xl border border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-[#111827] p-5 sm:p-6 space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div>
                        <p className="text-xs text-[#64748B] dark:text-slate-400 mb-1">
                          {m.tier} · {m.matchCount} of {m.totalCriteria} criteria aligned
                        </p>
                        <button
                          type="button"
                          onClick={() => navigate('detail', { scholarshipId: m.scholarship.id })}
                          className="font-display text-lg font-semibold text-[#111827] dark:text-white hover:text-[#7657E8] text-left"
                        >
                          {m.scholarship.title}
                        </button>
                      </div>
                      <span className="font-mono text-lg font-bold tabular-nums text-[#7657E8] shrink-0">
                        {m.percentage}%
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      <div className="space-y-1.5">
                        <p className="font-semibold text-[#111827] dark:text-slate-200">
                          Matching criteria
                        </p>
                        {m.matchedCriteria.map((c) => (
                          <p key={c} className="flex items-start gap-1.5 text-[#64748B] dark:text-slate-300">
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#16B89A] shrink-0 mt-0.5" />
                            <span>{c}</span>
                          </p>
                        ))}
                      </div>
                      {m.unmetCriteria.length > 0 && (
                        <div className="space-y-1.5">
                          <p className="font-semibold text-[#111827] dark:text-slate-200">
                            Review / unmet requirements
                          </p>
                          {m.unmetCriteria.map((c) => (
                            <p key={c} className="flex items-start gap-1.5 text-[#64748B] dark:text-slate-400">
                              <AlertCircle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                              <span>{c}</span>
                            </p>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* NOTIFICATIONS */}
          {dashboardTab === 'notifications' && (
            <div className="rounded-2xl border border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-[#111827] p-6">
              <div className="flex items-center justify-between gap-4 mb-6">
                <div>
                  <h1 className="font-display text-2xl font-bold text-[#111827] dark:text-white">
                    Notifications
                  </h1>
                  <p className="text-sm text-[#64748B] dark:text-slate-400">
                    Deduplicated deadline reminders, status updates, and profile suggestions.
                  </p>
                </div>
                {unreadNotificationCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="text-xs font-semibold text-[#7657E8] hover:underline whitespace-nowrap"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              {myNotifications.length === 0 ? (
                <p className="py-10 text-center text-sm text-[#64748B] dark:text-slate-400">
                  You are all caught up. No notifications right now.
                </p>
              ) : (
                <div className="divide-y divide-[#E5E7EB] dark:divide-slate-800">
                  {myNotifications.map((n) => (
                    <div
                      key={n.id}
                      className={`py-4 flex items-start justify-between gap-4 ${
                        n.read ? 'opacity-70' : ''
                      }`}
                    >
                      <div className="space-y-1">
                        <p className="text-sm font-semibold text-[#111827] dark:text-white">
                          {n.title}
                          {!n.read && (
                            <span className="ml-2 text-[11px] font-medium text-[#7657E8]">New</span>
                          )}
                        </p>
                        <p className="text-sm text-[#64748B] dark:text-slate-400">{n.message}</p>
                        <p className="text-xs font-mono text-[#64748B] dark:text-slate-500">
                          {n.createdAt.slice(0, 10)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {n.linkView === 'detail' && n.linkId && (
                          <button
                            type="button"
                            onClick={() => {
                              markNotificationRead(n.id);
                              navigate('detail', { scholarshipId: n.linkId });
                            }}
                            className="text-xs font-semibold text-[#7657E8] hover:underline"
                          >
                            View
                          </button>
                        )}
                        {!n.read && (
                          <button
                            type="button"
                            onClick={() => markNotificationRead(n.id)}
                            className="text-xs text-[#64748B] hover:text-[#111827] dark:hover:text-white"
                          >
                            Mark read
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* PROFILE SETTINGS */}
          {dashboardTab === 'profile' && (
            <div className="space-y-6">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  updateProfile(profileDraft);
                }}
                className="rounded-2xl border border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-5"
              >
                <div className="flex items-center justify-between gap-4">
                  <h1 className="font-display text-2xl font-bold text-[#111827] dark:text-white">
                    Profile Settings
                  </h1>
                  <label className="text-xs font-semibold text-[#7657E8] hover:underline cursor-pointer">
                    Change Photo
                    <input type="file" accept="image/*" onChange={handlePhotoUpload} className="sr-only" />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#64748B] dark:text-slate-400 mb-1">
                      Full name
                    </label>
                    <input
                      type="text"
                      value={profileDraft.fullName}
                      onChange={(e) => setProfileDraft((p) => ({ ...p, fullName: e.target.value }))}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-[#F7F8FC] dark:bg-[#0F172A] text-sm text-[#111827] dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#64748B] dark:text-slate-400 mb-1">
                      Email (read-only)
                    </label>
                    <input
                      type="email"
                      value={currentUser.email}
                      disabled
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-sm text-[#64748B]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#64748B] dark:text-slate-400 mb-1">
                      Nationality
                    </label>
                    <input
                      type="text"
                      value={profileDraft.nationality}
                      onChange={(e) => setProfileDraft((p) => ({ ...p, nationality: e.target.value }))}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-[#F7F8FC] dark:bg-[#0F172A] text-sm text-[#111827] dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#64748B] dark:text-slate-400 mb-1">
                      Country of residence
                    </label>
                    <input
                      type="text"
                      value={profileDraft.countryOfResidence}
                      onChange={(e) =>
                        setProfileDraft((p) => ({ ...p, countryOfResidence: e.target.value }))
                      }
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-[#F7F8FC] dark:bg-[#0F172A] text-sm text-[#111827] dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#64748B] dark:text-slate-400 mb-1">
                      Education level
                    </label>
                    <input
                      type="text"
                      value={profileDraft.educationLevel}
                      onChange={(e) =>
                        setProfileDraft((p) => ({ ...p, educationLevel: e.target.value }))
                      }
                      placeholder="e.g. Bachelor's Degree"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-[#F7F8FC] dark:bg-[#0F172A] text-sm text-[#111827] dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#64748B] dark:text-slate-400 mb-1">
                      Current / previous institution
                    </label>
                    <input
                      type="text"
                      value={profileDraft.currentInstitution}
                      onChange={(e) =>
                        setProfileDraft((p) => ({ ...p, currentInstitution: e.target.value }))
                      }
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-[#F7F8FC] dark:bg-[#0F172A] text-sm text-[#111827] dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#64748B] dark:text-slate-400 mb-1">
                      Field of study
                    </label>
                    <input
                      type="text"
                      value={profileDraft.fieldOfStudy}
                      onChange={(e) => setProfileDraft((p) => ({ ...p, fieldOfStudy: e.target.value }))}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-[#F7F8FC] dark:bg-[#0F172A] text-sm text-[#111827] dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#64748B] dark:text-slate-400 mb-1">
                      Graduation year
                    </label>
                    <input
                      type="text"
                      value={profileDraft.graduationYear}
                      onChange={(e) =>
                        setProfileDraft((p) => ({ ...p, graduationYear: e.target.value }))
                      }
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-[#F7F8FC] dark:bg-[#0F172A] text-sm text-[#111827] dark:text-slate-100"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#64748B] dark:text-slate-400 mb-2">
                    Preferred study destinations
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {countries.map((c) => {
                      const active = profileDraft.preferredDestinations.includes(c.name);
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() =>
                            setProfileDraft((p) => ({
                              ...p,
                              preferredDestinations: active
                                ? p.preferredDestinations.filter((n) => n !== c.name)
                                : [...p.preferredDestinations, c.name],
                            }))
                          }
                          className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                            active
                              ? 'border-[#7657E8] bg-[#F0ECFD] dark:bg-[#7657E8]/20 text-[#7657E8]'
                              : 'border-[#E5E7EB] dark:border-slate-700 text-[#64748B] dark:text-slate-400'
                          }`}
                        >
                          {c.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#64748B] dark:text-slate-400 mb-2">
                      Preferred degree level
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {(['Undergraduate', "Master's", 'PhD', 'Fellowship'] as DegreeLevel[]).map((lvl) => {
                        const active = profileDraft.preferredDegreeLevels.includes(lvl);
                        return (
                          <button
                            key={lvl}
                            type="button"
                            onClick={() =>
                              setProfileDraft((p) => ({
                                ...p,
                                preferredDegreeLevels: active
                                  ? p.preferredDegreeLevels.filter((x) => x !== lvl)
                                  : [...p.preferredDegreeLevels, lvl],
                              }))
                            }
                            className={`px-3 py-1.5 rounded-lg border text-xs font-medium ${
                              active
                                ? 'border-[#7657E8] bg-[#F0ECFD] dark:bg-[#7657E8]/20 text-[#7657E8]'
                                : 'border-[#E5E7EB] dark:border-slate-700 text-[#64748B] dark:text-slate-400'
                            }`}
                          >
                            {lvl}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#64748B] dark:text-slate-400 mb-1.5">
                      Funding preference
                    </label>
                    <select
                      value={profileDraft.fundingPreference}
                      onChange={(e) =>
                        setProfileDraft((p) => ({
                          ...p,
                          fundingPreference: e.target.value as FundingType | 'Any',
                        }))
                      }
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-[#F7F8FC] dark:bg-[#0F172A] text-sm text-[#111827] dark:text-slate-100"
                    >
                      <option value="Any">Any funding</option>
                      <option value="Fully Funded">Fully Funded</option>
                      <option value="Partial Funding">Partial Funding</option>
                      <option value="Tuition Waiver">Tuition Waiver</option>
                      <option value="Stipend Only">Stipend Only</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-lg bg-[#7657E8] hover:bg-[#6343D9] text-white text-sm font-semibold"
                >
                  Save Profile Changes
                </button>
              </form>

              {/* Password Change */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const res = changePassword(pwCurrent, pwNew);
                  if (!res.ok) {
                    setPwError(res.error ?? 'Could not update password.');
                    return;
                  }
                  setPwError('');
                  setPwCurrent('');
                  setPwNew('');
                }}
                className="rounded-2xl border border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-4"
              >
                <h2 className="font-display text-lg font-bold text-[#111827] dark:text-white">
                  Change Password
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="password"
                    required
                    value={pwCurrent}
                    onChange={(e) => setPwCurrent(e.target.value)}
                    placeholder="Current password"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-[#F7F8FC] dark:bg-[#0F172A] text-sm text-[#111827] dark:text-slate-100"
                  />
                  <input
                    type="password"
                    required
                    value={pwNew}
                    onChange={(e) => setPwNew(e.target.value)}
                    placeholder="New password (min 6 chars)"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-[#F7F8FC] dark:bg-[#0F172A] text-sm text-[#111827] dark:text-slate-100"
                  />
                </div>
                {pwError && <p className="text-xs text-rose-600">{pwError}</p>}
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg border border-[#E5E7EB] dark:border-slate-700 hover:bg-[#F7F8FC] dark:hover:bg-slate-800 text-sm font-semibold text-[#111827] dark:text-white"
                >
                  Update Password
                </button>
              </form>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
