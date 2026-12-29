import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  ApplicationDocument,
  ApplicationStatus,
  AppView,
  AdminTab,
  ContactMessage,
  Country,
  DashboardTab,
  DegreeLevel,
  DocumentCategory,
  Guide,
  NewsletterSubscriber,
  NotificationItem,
  SavedScholarship,
  Scholarship,
  ScholarshipReport,
  StudentApplication,
  StudentProfile,
  StudyField,
  ToastMessage,
  University,
  User,
} from '../types';
import {
  demoHash,
  seedApplications,
  seedContactMessages,
  seedCountries,
  seedGuides,
  seedReports,
  seedSavedScholarships,
  seedScholarships,
  seedStudyFields,
  seedUniversities,
  seedUsers,
} from '../data/seedData';
import { computeProfileCompletion, formatDeadlineRelative } from '../utils/matching';

const STORAGE_KEY = 'deeqfinder_state_v1';
const THEME_KEY = 'deeqfinder_theme';

export interface DirectoryFilters {
  search: string;
  countryId: string;
  universityId: string;
  degreeLevel: DegreeLevel | '';
  studyFieldId: string;
  fundingType: string;
  deadlineWindow: '' | '30' | '60' | '90';
  eligibilityQuery: string;
  sortBy: 'newest' | 'closing' | 'title';
}

export const defaultFilters: DirectoryFilters = {
  search: '',
  countryId: '',
  universityId: '',
  degreeLevel: '',
  studyFieldId: '',
  fundingType: '',
  deadlineWindow: '',
  eligibilityQuery: '',
  sortBy: 'closing',
};

interface PersistedState {
  users: User[];
  currentUserId: string | null;
  countries: Country[];
  universities: University[];
  studyFields: StudyField[];
  scholarships: Scholarship[];
  savedScholarships: SavedScholarship[];
  applications: StudentApplication[];
  documents: ApplicationDocument[];
  notifications: NotificationItem[];
  recentlyViewed: Record<string, string[]>;
  guides: Guide[];
  contactMessages: ContactMessage[];
  reports: ScholarshipReport[];
  newsletter: NewsletterSubscriber[];
}

function createInitialState(): PersistedState {
  return {
    users: seedUsers,
    currentUserId: null,
    countries: seedCountries,
    universities: seedUniversities,
    studyFields: seedStudyFields,
    scholarships: seedScholarships,
    savedScholarships: seedSavedScholarships,
    applications: seedApplications,
    documents: [],
    notifications: [],
    recentlyViewed: { 'usr-student-1': ['sch-chevening', 'sch-gates-cambridge'] },
    guides: seedGuides,
    contactMessages: seedContactMessages,
    reports: seedReports,
    newsletter: [],
  };
}

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const base = createInitialState();
    return {
      ...base,
      ...parsed,
      users: parsed.users?.length ? parsed.users : base.users,
      countries: parsed.countries?.length ? parsed.countries : base.countries,
      universities: parsed.universities?.length ? parsed.universities : base.universities,
      studyFields: parsed.studyFields?.length ? parsed.studyFields : base.studyFields,
      scholarships: parsed.scholarships?.length ? parsed.scholarships : base.scholarships,
      guides: parsed.guides?.length ? parsed.guides : base.guides,
    };
  } catch {
    return createInitialState();
  }
}

interface StoreContextValue {
  // Navigation & UI state
  view: AppView;
  selectedScholarshipId: string | null;
  selectedGuideId: string | null;
  dashboardTab: DashboardTab;
  adminTab: AdminTab;
  filters: DirectoryFilters;
  theme: 'light' | 'dark';
  toasts: ToastMessage[];
  navigate: (view: AppView, opts?: { scholarshipId?: string; guideId?: string; dashboardTab?: DashboardTab; adminTab?: AdminTab; filters?: Partial<DirectoryFilters> }) => void;
  setDashboardTab: (tab: DashboardTab) => void;
  setAdminTab: (tab: AdminTab) => void;
  setFilters: (patch: Partial<DirectoryFilters>) => void;
  resetFilters: () => void;
  toggleTheme: () => void;
  pushToast: (type: ToastMessage['type'], text: string) => void;
  dismissToast: (id: string) => void;

  // Core Data
  currentUser: User | null;
  users: User[];
  countries: Country[];
  universities: University[];
  studyFields: StudyField[];
  scholarships: Scholarship[];
  publishedScholarships: Scholarship[];
  guides: Guide[];
  contactMessages: ContactMessage[];
  reports: ScholarshipReport[];
  newsletter: NewsletterSubscriber[];

  // Scoped user data
  mySavedScholarships: SavedScholarship[];
  myApplications: StudentApplication[];
  myDocuments: ApplicationDocument[];
  myNotifications: NotificationItem[];
  myRecentlyViewed: Scholarship[];
  unreadNotificationCount: number;

  // Auth actions
  login: (email: string, password: string) => { ok: boolean; error?: string };
  register: (payload: { fullName: string; email: string; password: string; nationality: string; countryOfResidence: string }) => { ok: boolean; error?: string };
  logout: () => void;
  updateProfile: (patch: Partial<StudentProfile>) => void;
  changePassword: (currentPassword: string, newPassword: string) => { ok: boolean; error?: string };

  // Student actions
  isScholarshipSaved: (scholarshipId: string) => boolean;
  toggleSaveScholarship: (scholarshipId: string) => void;
  createApplication: (scholarshipId: string, initialStatus?: ApplicationStatus, notes?: string) => { ok: boolean; appId?: string; error?: string };
  updateApplication: (appId: string, patch: { status?: ApplicationStatus; notes?: string; noteForHistory?: string }) => void;
  deleteApplication: (appId: string) => void;
  uploadDocument: (file: File, category: DocumentCategory) => Promise<{ ok: boolean; error?: string }>;
  deleteDocument: (docId: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;

  // Public submissions
  submitContact: (payload: { name: string; email: string; subject: string; message: string }) => { ok: boolean; error?: string };
  subscribeNewsletter: (email: string) => { ok: boolean; error?: string };
  reportScholarship: (scholarshipId: string, reason: string, details: string) => { ok: boolean; error?: string };

  // Admin actions
  saveScholarship: (payload: Omit<Scholarship, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }) => void;
  deleteScholarship: (id: string) => void;
  togglePublishScholarship: (id: string) => void;
  toggleVerifyScholarship: (id: string) => void;
  addCountry: (payload: Omit<Country, 'id'>) => void;
  deleteCountry: (id: string) => void;
  addUniversity: (payload: Omit<University, 'id'>) => void;
  deleteUniversity: (id: string) => void;
  addStudyField: (payload: Omit<StudyField, 'id'>) => void;
  deleteStudyField: (id: string) => void;
  saveGuide: (payload: Omit<Guide, 'id' | 'updatedAt'> & { id?: string }) => void;
  deleteGuide: (id: string) => void;
  toggleUserRole: (userId: string) => void;
  toggleUserActive: (userId: string) => void;
  updateContactStatus: (id: string, status: ContactMessage['status']) => void;
  resolveReport: (id: string) => void;
  resetDemoData: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const ALLOWED_DOC_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/png',
  'image/jpeg',
];
const MAX_DOC_SIZE_BYTES = 2 * 1024 * 1024; // 2MB browser persistence cap

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(() => loadState());
  const [view, setView] = useState<AppView>('home');
  const [selectedScholarshipId, setSelectedScholarshipId] = useState<string | null>(null);
  const [selectedGuideId, setSelectedGuideId] = useState<string | null>(null);
  const [dashboardTab, setDashboardTab] = useState<DashboardTab>('overview');
  const [adminTab, setAdminTab] = useState<AdminTab>('overview');
  const [filters, setFiltersState] = useState<DirectoryFilters>(defaultFilters);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      return localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors gracefully; in-memory state remains active
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Ignore
    }
  }, [theme]);

  const pushToast = useCallback((type: ToastMessage['type'], text: string) => {
    const id = `t_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, type, text }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3800);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === state.currentUserId) ?? null,
    [state.users, state.currentUserId]
  );

  // Auto-generate deduplicated notifications for current user on sign-in or data change
  useEffect(() => {
    if (!currentUser) return;
    const uid = currentUser.id;
    const existingKeys = new Set(
      state.notifications.filter((n) => n.userId === uid).map((n) => n.dedupeKey)
    );
    const additions: NotificationItem[] = [];
    const nowIso = new Date().toISOString();

    const savedIds = new Set(
      state.savedScholarships.filter((s) => s.userId === uid).map((s) => s.scholarshipId)
    );
    state.scholarships
      .filter((s) => savedIds.has(s.id) && s.publicationStatus === 'published')
      .forEach((sch) => {
        const dl = formatDeadlineRelative(sch.deadline);
        if (!dl.closed && dl.daysLeft <= 30) {
          const key = `saved_deadline_${uid}_${sch.id}_${sch.deadline}`;
          if (!existingKeys.has(key)) {
            additions.push({
              id: `n_${Math.random().toString(36).slice(2, 9)}`,
              userId: uid,
              dedupeKey: key,
              title: `Upcoming deadline: ${sch.title}`,
              message: `Closing in ${dl.daysLeft === 0 ? 'less than a day' : `${dl.daysLeft} days`} (${sch.deadline}). Confirm exact timing on the official portal.`,
              type: 'deadline',
              read: false,
              linkView: 'detail',
              linkId: sch.id,
              createdAt: nowIso,
            });
          }
        }
      });

    const completion = computeProfileCompletion(currentUser.profile);
    if (completion.percent < 100 && currentUser.role === 'student') {
      const key = `profile_incomplete_${uid}_${completion.percent}`;
      if (!existingKeys.has(key)) {
        additions.push({
          id: `n_${Math.random().toString(36).slice(2, 9)}`,
          userId: uid,
          dedupeKey: key,
          title: 'Complete your student profile',
          message: `Your profile is ${completion.percent}% complete. Add missing details (${completion.missingFields.slice(0, 2).join(', ')}) to improve scholarship matching accuracy.`,
          type: 'profile',
          read: false,
          linkView: 'dashboard',
          createdAt: nowIso,
        });
      }
    }

    if (additions.length > 0) {
      setState((prev) => ({
        ...prev,
        notifications: [...additions, ...prev.notifications].slice(0, 80),
      }));
    }
  }, [currentUser, state.savedScholarships, state.scholarships, state.notifications]);

  const navigate = useCallback<StoreContextValue['navigate']>((nextView, opts) => {
    if (nextView === 'detail' && opts?.scholarshipId) {
      setSelectedScholarshipId(opts.scholarshipId);
      setState((prev) => {
        if (!prev.currentUserId) return prev;
        const uid = prev.currentUserId;
        const currentList = prev.recentlyViewed[uid] ?? [];
        const updated = [opts.scholarshipId!, ...currentList.filter((id) => id !== opts.scholarshipId)].slice(0, 6);
        return { ...prev, recentlyViewed: { ...prev.recentlyViewed, [uid]: updated } };
      });
    }
    if (nextView === 'guides' && opts?.guideId) {
      setSelectedGuideId(opts.guideId);
    }
    if (opts?.dashboardTab) {
      setDashboardTab(opts.dashboardTab);
    }
    if (opts?.adminTab) {
      setAdminTab(opts.adminTab);
    }
    if (opts?.filters) {
      setFiltersState({ ...defaultFilters, ...opts.filters });
    }
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const setFilters = useCallback((patch: Partial<DirectoryFilters>) => {
    setFiltersState((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetFilters = useCallback(() => {
    setFiltersState(defaultFilters);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  // Auth
  const login = useCallback((email: string, password: string) => {
    const cleanEmail = email.trim().toLowerCase();
    const user = state.users.find((u) => u.email.toLowerCase() === cleanEmail);
    if (!user) return { ok: false, error: 'No account found with that email address.' };
    if (!user.isActive) return { ok: false, error: 'This account is currently deactivated.' };
    if (user.passwordHash !== demoHash(password)) {
      return { ok: false, error: 'Incorrect password. Please try again.' };
    }
    setState((prev) => ({ ...prev, currentUserId: user.id }));
    pushToast('success', `Welcome back, ${user.profile.fullName}.`);
    return { ok: true };
  }, [state.users, pushToast]);

  const register: StoreContextValue['register'] = useCallback((payload) => {
    const cleanEmail = payload.email.trim().toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { ok: false, error: 'Please enter a valid email address.' };
    }
    if (payload.password.length < 6) {
      return { ok: false, error: 'Password must be at least 6 characters.' };
    }
    if (!payload.fullName.trim()) {
      return { ok: false, error: 'Please enter your full name.' };
    }
    if (state.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      return { ok: false, error: 'An account with this email already exists.' };
    }
    const newUser: User = {
      id: `usr_${Date.now()}`,
      email: cleanEmail,
      passwordHash: demoHash(payload.password),
      role: 'student',
      isActive: true,
      createdAt: new Date().toISOString().slice(0, 10),
      profile: {
        fullName: payload.fullName.trim(),
        countryOfResidence: payload.countryOfResidence.trim(),
        nationality: payload.nationality.trim(),
        educationLevel: '',
        currentInstitution: '',
        fieldOfStudy: '',
        graduationYear: '',
        preferredDestinations: [],
        preferredDegreeLevels: ["Master's"],
        fundingPreference: 'Fully Funded',
      },
    };
    setState((prev) => ({
      ...prev,
      users: [...prev.users, newUser],
      currentUserId: newUser.id,
    }));
    pushToast('success', 'Your student account has been created.');
    return { ok: true };
  }, [state.users, pushToast]);

  const logout = useCallback(() => {
    setState((prev) => ({ ...prev, currentUserId: null }));
    setView('home');
    pushToast('info', 'You have signed out.');
  }, [pushToast]);

  const updateProfile = useCallback((patch: Partial<StudentProfile>) => {
    setState((prev) => {
      if (!prev.currentUserId) return prev;
      return {
        ...prev,
        users: prev.users.map((u) =>
          u.id === prev.currentUserId ? { ...u, profile: { ...u.profile, ...patch } } : u
        ),
      };
    });
    pushToast('success', 'Profile settings saved.');
  }, [pushToast]);

  const changePassword = useCallback((currentPassword: string, newPassword: string) => {
    if (!currentUser) return { ok: false, error: 'Not signed in.' };
    if (currentUser.passwordHash !== demoHash(currentPassword)) {
      return { ok: false, error: 'Current password is incorrect.' };
    }
    if (newPassword.length < 6) {
      return { ok: false, error: 'New password must be at least 6 characters.' };
    }
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === currentUser.id ? { ...u, passwordHash: demoHash(newPassword) } : u
      ),
    }));
    pushToast('success', 'Password updated.');
    return { ok: true };
  }, [currentUser, pushToast]);

  // Scoped derivations
  const publishedScholarships = useMemo(
    () => state.scholarships.filter((s) => s.publicationStatus === 'published'),
    [state.scholarships]
  );

  const mySavedScholarships = useMemo(
    () => (currentUser ? state.savedScholarships.filter((s) => s.userId === currentUser.id) : []),
    [state.savedScholarships, currentUser]
  );

  const myApplications = useMemo(
    () => (currentUser ? state.applications.filter((a) => a.userId === currentUser.id) : []),
    [state.applications, currentUser]
  );

  const myDocuments = useMemo(
    () => (currentUser ? state.documents.filter((d) => d.userId === currentUser.id) : []),
    [state.documents, currentUser]
  );

  const myNotifications = useMemo(
    () => (currentUser ? state.notifications.filter((n) => n.userId === currentUser.id) : []),
    [state.notifications, currentUser]
  );

  const myRecentlyViewed = useMemo(() => {
    if (!currentUser) return [];
    const ids = state.recentlyViewed[currentUser.id] ?? [];
    return ids
      .map((id) => state.scholarships.find((s) => s.id === id))
      .filter((s): s is Scholarship => Boolean(s));
  }, [currentUser, state.recentlyViewed, state.scholarships]);

  const unreadNotificationCount = useMemo(
    () => myNotifications.filter((n) => !n.read).length,
    [myNotifications]
  );

  // Student Actions
  const isScholarshipSaved = useCallback(
    (scholarshipId: string) =>
      mySavedScholarships.some((s) => s.scholarshipId === scholarshipId),
    [mySavedScholarships]
  );

  const toggleSaveScholarship = useCallback(
    (scholarshipId: string) => {
      if (!currentUser) {
        pushToast('info', 'Sign in to save scholarships to your dashboard.');
        setView('auth');
        return;
      }
      setState((prev) => {
        const exists = prev.savedScholarships.find(
          (s) => s.userId === currentUser.id && s.scholarshipId === scholarshipId
        );
        if (exists) {
          return {
            ...prev,
            savedScholarships: prev.savedScholarships.filter((s) => s.id !== exists.id),
          };
        }
        return {
          ...prev,
          savedScholarships: [
            {
              id: `sav_${Date.now()}`,
              userId: currentUser.id,
              scholarshipId,
              createdAt: new Date().toISOString().slice(0, 10),
            },
            ...prev.savedScholarships,
          ],
        };
      });
      const wasSaved = mySavedScholarships.some((s) => s.scholarshipId === scholarshipId);
      pushToast('success', wasSaved ? 'Removed from saved scholarships.' : 'Scholarship saved.');
    },
    [currentUser, mySavedScholarships, pushToast]
  );

  const createApplication = useCallback(
    (scholarshipId: string, initialStatus: ApplicationStatus = 'Interested', notes = '') => {
      if (!currentUser) {
        pushToast('info', 'Sign in to track scholarship applications.');
        setView('auth');
        return { ok: false, error: 'Please sign in first.' };
      }
      const existing = state.applications.find(
        (a) => a.userId === currentUser.id && a.scholarshipId === scholarshipId
      );
      if (existing) {
        pushToast('info', 'This scholarship is already in your application tracker.');
        return { ok: true, appId: existing.id };
      }
      const sch = state.scholarships.find((s) => s.id === scholarshipId);
      if (!sch) return { ok: false, error: 'Scholarship not found.' };

      const today = new Date().toISOString().slice(0, 10);
      const nowIso = new Date().toISOString();
      const newApp: StudentApplication = {
        id: `app_${Date.now()}`,
        userId: currentUser.id,
        scholarshipId,
        status: initialStatus,
        applicationDate: today,
        deadline: sch.deadline,
        notes,
        officialUrl: sch.officialUrl,
        history: [
          {
            id: `h_${Date.now()}`,
            status: initialStatus,
            note: 'Added to personal DeeqFinder tracker.',
            timestamp: nowIso,
          },
        ],
        createdAt: today,
        updatedAt: today,
      };
      setState((prev) => ({
        ...prev,
        applications: [newApp, ...prev.applications],
      }));
      pushToast('success', 'Added to your application tracker.');
      return { ok: true, appId: newApp.id };
    },
    [currentUser, state.applications, state.scholarships, pushToast]
  );

  const updateApplication = useCallback(
    (appId: string, patch: { status?: ApplicationStatus; notes?: string; noteForHistory?: string }) => {
      if (!currentUser) return;
      const nowIso = new Date().toISOString();
      const today = nowIso.slice(0, 10);
      setState((prev) => {
        const target = prev.applications.find((a) => a.id === appId && a.userId === currentUser.id);
        if (!target) return prev;
        const statusChanged = patch.status && patch.status !== target.status;
        const nextHistory = statusChanged
          ? [
              ...target.history,
              {
                id: `h_${Date.now()}`,
                status: patch.status!,
                note: patch.noteForHistory?.trim() || `Status updated to ${patch.status}.`,
                timestamp: nowIso,
              },
            ]
          : target.history;

        const nextNotifs = statusChanged
          ? [
              {
                id: `n_${Date.now()}`,
                userId: currentUser.id,
                dedupeKey: `app_status_${appId}_${patch.status}_${Date.now()}`,
                title: `Application updated: ${patch.status}`,
                message: `Your tracked status changed to "${patch.status}". Remember to submit official materials on the institution website.`,
                type: 'status' as const,
                read: false,
                linkView: 'dashboard' as AppView,
                createdAt: nowIso,
              },
              ...prev.notifications,
            ]
          : prev.notifications;

        return {
          ...prev,
          applications: prev.applications.map((a) =>
            a.id === appId && a.userId === currentUser.id
              ? {
                  ...a,
                  status: patch.status ?? a.status,
                  notes: patch.notes ?? a.notes,
                  history: nextHistory,
                  updatedAt: today,
                }
              : a
          ),
          notifications: nextNotifs,
        };
      });
      pushToast('success', 'Application record updated.');
    },
    [currentUser, pushToast]
  );

  const deleteApplication = useCallback(
    (appId: string) => {
      if (!currentUser) return;
      setState((prev) => ({
        ...prev,
        applications: prev.applications.filter(
          (a) => !(a.id === appId && a.userId === currentUser.id)
        ),
      }));
      pushToast('info', 'Application removed from tracker.');
    },
    [currentUser, pushToast]
  );

  const uploadDocument = useCallback(
    async (file: File, category: DocumentCategory): Promise<{ ok: boolean; error?: string }> => {
      if (!currentUser) return { ok: false, error: 'Please sign in first.' };
      if (!ALLOWED_DOC_TYPES.includes(file.type) && !/\.(pdf|doc|docx|png|jpg|jpeg)$/i.test(file.name)) {
        return { ok: false, error: 'Allowed formats: PDF, DOC, DOCX, PNG, or JPG.' };
      }
      if (file.size > MAX_DOC_SIZE_BYTES) {
        return { ok: false, error: 'File size exceeds 2 MB browser storage limit.' };
      }
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => {
          const doc: ApplicationDocument = {
            id: `doc_${Date.now()}`,
            userId: currentUser.id,
            fileName: file.name,
            category,
            mimeType: file.type || 'application/octet-stream',
            fileSize: file.size,
            dataUrl: typeof reader.result === 'string' ? reader.result : '',
            uploadedAt: new Date().toISOString().slice(0, 10),
          };
          setState((prev) => ({ ...prev, documents: [doc, ...prev.documents] }));
          pushToast('success', `"${file.name}" saved privately in your account.`);
          resolve({ ok: true });
        };
        reader.onerror = () => resolve({ ok: false, error: 'Could not read the selected file.' });
        reader.readAsDataURL(file);
      });
    },
    [currentUser, pushToast]
  );

  const deleteDocument = useCallback(
    (docId: string) => {
      if (!currentUser) return;
      setState((prev) => ({
        ...prev,
        documents: prev.documents.filter((d) => !(d.id === docId && d.userId === currentUser.id)),
      }));
      pushToast('info', 'Document deleted.');
    },
    [currentUser, pushToast]
  );

  const markNotificationRead = useCallback(
    (id: string) => {
      if (!currentUser) return;
      setState((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) =>
          n.id === id && n.userId === currentUser.id ? { ...n, read: true } : n
        ),
      }));
    },
    [currentUser]
  );

  const markAllNotificationsRead = useCallback(() => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.userId === currentUser.id ? { ...n, read: true } : n
      ),
    }));
    pushToast('success', 'All notifications marked as read.');
  }, [currentUser, pushToast]);

  // Public submissions
  const submitContact: StoreContextValue['submitContact'] = useCallback(
    (payload) => {
      if (!payload.name.trim() || !payload.email.trim() || !payload.subject.trim() || !payload.message.trim()) {
        return { ok: false, error: 'All fields are required.' };
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email.trim())) {
        return { ok: false, error: 'Please enter a valid email address.' };
      }
      const item: ContactMessage = {
        id: `msg_${Date.now()}`,
        name: payload.name.trim(),
        email: payload.email.trim(),
        subject: payload.subject.trim(),
        message: payload.message.trim(),
        status: 'new',
        createdAt: new Date().toISOString().slice(0, 10),
      };
      setState((prev) => ({ ...prev, contactMessages: [item, ...prev.contactMessages] }));
      pushToast('success', 'Message received. It is now visible in the Admin inbox.');
      return { ok: true };
    },
    [pushToast]
  );

  const subscribeNewsletter = useCallback(
    (email: string) => {
      const clean = email.trim().toLowerCase();
      if (!clean || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
        return { ok: false, error: 'Please enter a valid email address.' };
      }
      if (state.newsletter.some((n) => n.email === clean)) {
        return { ok: false, error: 'This email is already subscribed.' };
      }
      setState((prev) => ({
        ...prev,
        newsletter: [
          { id: `nl_${Date.now()}`, email: clean, subscribedAt: new Date().toISOString().slice(0, 10) },
          ...prev.newsletter,
        ],
      }));
      pushToast('success', 'Subscribed to DeeqFinder updates.');
      return { ok: true };
    },
    [state.newsletter, pushToast]
  );

  const reportScholarship = useCallback(
    (scholarshipId: string, reason: string, details: string) => {
      if (!reason.trim()) return { ok: false, error: 'Please choose a reason.' };
      const rep: ScholarshipReport = {
        id: `rep_${Date.now()}`,
        scholarshipId,
        reporterEmail: currentUser?.email || 'anonymous-visitor',
        reason: reason.trim(),
        details: details.trim(),
        status: 'open',
        createdAt: new Date().toISOString().slice(0, 10),
      };
      setState((prev) => ({ ...prev, reports: [rep, ...prev.reports] }));
      pushToast('success', 'Report submitted for editorial review.');
      return { ok: true };
    },
    [currentUser, pushToast]
  );

  // Admin actions
  const ensureAdmin = useCallback(() => {
    if (currentUser?.role !== 'admin') {
      pushToast('error', 'Administrator permission required.');
      return false;
    }
    return true;
  }, [currentUser, pushToast]);

  const saveScholarship: StoreContextValue['saveScholarship'] = useCallback(
    (payload) => {
      if (!ensureAdmin()) return;
      const today = new Date().toISOString().slice(0, 10);
      setState((prev) => {
        if (payload.id) {
          return {
            ...prev,
            scholarships: prev.scholarships.map((s) =>
              s.id === payload.id ? { ...s, ...payload, updatedAt: today } : s
            ),
          };
        }
        const created: Scholarship = {
          ...payload,
          id: `sch_${Date.now()}`,
          createdAt: today,
          updatedAt: today,
        };
        return { ...prev, scholarships: [created, ...prev.scholarships] };
      });
      pushToast('success', payload.id ? 'Scholarship updated.' : 'Scholarship created.');
    },
    [ensureAdmin, pushToast]
  );

  const deleteScholarship = useCallback(
    (id: string) => {
      if (!ensureAdmin()) return;
      setState((prev) => ({
        ...prev,
        scholarships: prev.scholarships.filter((s) => s.id !== id),
      }));
      pushToast('info', 'Scholarship deleted.');
    },
    [ensureAdmin, pushToast]
  );

  const togglePublishScholarship = useCallback(
    (id: string) => {
      if (!ensureAdmin()) return;
      setState((prev) => ({
        ...prev,
        scholarships: prev.scholarships.map((s) =>
          s.id === id
            ? {
                ...s,
                publicationStatus: s.publicationStatus === 'published' ? 'draft' : 'published',
                updatedAt: new Date().toISOString().slice(0, 10),
              }
            : s
        ),
      }));
      pushToast('success', 'Publication status updated.');
    },
    [ensureAdmin, pushToast]
  );

  const toggleVerifyScholarship = useCallback(
    (id: string) => {
      if (!ensureAdmin()) return;
      const today = new Date().toISOString().slice(0, 10);
      setState((prev) => ({
        ...prev,
        scholarships: prev.scholarships.map((s) =>
          s.id === id
            ? {
                ...s,
                verificationStatus: s.verificationStatus === 'verified' ? 'pending_review' : 'verified',
                lastVerifiedDate: s.verificationStatus === 'verified' ? s.lastVerifiedDate : today,
                updatedAt: today,
              }
            : s
        ),
      }));
      pushToast('success', 'Verification status updated.');
    },
    [ensureAdmin, pushToast]
  );

  const addCountry = useCallback(
    (payload: Omit<Country, 'id'>) => {
      if (!ensureAdmin()) return;
      setState((prev) => ({
        ...prev,
        countries: [...prev.countries, { ...payload, id: `c_${Date.now()}` }],
      }));
      pushToast('success', 'Country added.');
    },
    [ensureAdmin, pushToast]
  );

  const deleteCountry = useCallback(
    (id: string) => {
      if (!ensureAdmin()) return;
      setState((prev) => ({ ...prev, countries: prev.countries.filter((c) => c.id !== id) }));
      pushToast('info', 'Country removed.');
    },
    [ensureAdmin, pushToast]
  );

  const addUniversity = useCallback(
    (payload: Omit<University, 'id'>) => {
      if (!ensureAdmin()) return;
      setState((prev) => ({
        ...prev,
        universities: [...prev.universities, { ...payload, id: `u_${Date.now()}` }],
      }));
      pushToast('success', 'University added.');
    },
    [ensureAdmin, pushToast]
  );

  const deleteUniversity = useCallback(
    (id: string) => {
      if (!ensureAdmin()) return;
      setState((prev) => ({ ...prev, universities: prev.universities.filter((u) => u.id !== id) }));
      pushToast('info', 'University removed.');
    },
    [ensureAdmin, pushToast]
  );

  const addStudyField = useCallback(
    (payload: Omit<StudyField, 'id'>) => {
      if (!ensureAdmin()) return;
      setState((prev) => ({
        ...prev,
        studyFields: [...prev.studyFields, { ...payload, id: `f_${Date.now()}` }],
      }));
      pushToast('success', 'Study field added.');
    },
    [ensureAdmin, pushToast]
  );

  const deleteStudyField = useCallback(
    (id: string) => {
      if (!ensureAdmin()) return;
      setState((prev) => ({ ...prev, studyFields: prev.studyFields.filter((f) => f.id !== id) }));
      pushToast('info', 'Study field removed.');
    },
    [ensureAdmin, pushToast]
  );

  const saveGuide: StoreContextValue['saveGuide'] = useCallback(
    (payload) => {
      if (!ensureAdmin()) return;
      const today = new Date().toISOString().slice(0, 10);
      setState((prev) => {
        if (payload.id) {
          return {
            ...prev,
            guides: prev.guides.map((g) =>
              g.id === payload.id ? { ...g, ...payload, updatedAt: today } : g
            ),
          };
        }
        return {
          ...prev,
          guides: [{ ...payload, id: `g_${Date.now()}`, updatedAt: today }, ...prev.guides],
        };
      });
      pushToast('success', payload.id ? 'Guide updated.' : 'Guide created.');
    },
    [ensureAdmin, pushToast]
  );

  const deleteGuide = useCallback(
    (id: string) => {
      if (!ensureAdmin()) return;
      setState((prev) => ({ ...prev, guides: prev.guides.filter((g) => g.id !== id) }));
      pushToast('info', 'Guide deleted.');
    },
    [ensureAdmin, pushToast]
  );

  const toggleUserRole = useCallback(
    (userId: string) => {
      if (!ensureAdmin()) return;
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === userId ? { ...u, role: u.role === 'admin' ? 'student' : 'admin' } : u
        ),
      }));
      pushToast('success', 'User role updated.');
    },
    [ensureAdmin, pushToast]
  );

  const toggleUserActive = useCallback(
    (userId: string) => {
      if (!ensureAdmin()) return;
      if (userId === currentUser?.id) {
        pushToast('error', 'You cannot deactivate your own active session.');
        return;
      }
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === userId ? { ...u, isActive: !u.isActive } : u
        ),
      }));
      pushToast('success', 'User account status updated.');
    },
    [ensureAdmin, currentUser, pushToast]
  );

  const updateContactStatus = useCallback(
    (id: string, status: ContactMessage['status']) => {
      if (!ensureAdmin()) return;
      setState((prev) => ({
        ...prev,
        contactMessages: prev.contactMessages.map((m) => (m.id === id ? { ...m, status } : m)),
      }));
      pushToast('success', 'Message status updated.');
    },
    [ensureAdmin, pushToast]
  );

  const resolveReport = useCallback(
    (id: string) => {
      if (!ensureAdmin()) return;
      setState((prev) => ({
        ...prev,
        reports: prev.reports.map((r) => (r.id === id ? { ...r, status: 'resolved' } : r)),
      }));
      pushToast('success', 'Report marked resolved.');
    },
    [ensureAdmin, pushToast]
  );

  const resetDemoData = useCallback(() => {
    const fresh = createInitialState();
    setState(fresh);
    setView('home');
    pushToast('info', 'Demo workspace reset to initial seed data.');
  }, [pushToast]);

  const value: StoreContextValue = {
    view,
    selectedScholarshipId,
    selectedGuideId,
    dashboardTab,
    adminTab,
    filters,
    theme,
    toasts,
    navigate,
    setDashboardTab,
    setAdminTab,
    setFilters,
    resetFilters,
    toggleTheme,
    pushToast,
    dismissToast,
    currentUser,
    users: state.users,
    countries: state.countries,
    universities: state.universities,
    studyFields: state.studyFields,
    scholarships: state.scholarships,
    publishedScholarships,
    guides: state.guides,
    contactMessages: state.contactMessages,
    reports: state.reports,
    newsletter: state.newsletter,
    mySavedScholarships,
    myApplications,
    myDocuments,
    myNotifications,
    myRecentlyViewed,
    unreadNotificationCount,
    login,
    register,
    logout,
    updateProfile,
    changePassword,
    isScholarshipSaved,
    toggleSaveScholarship,
    createApplication,
    updateApplication,
    deleteApplication,
    uploadDocument,
    deleteDocument,
    markNotificationRead,
    markAllNotificationsRead,
    submitContact,
    subscribeNewsletter,
    reportScholarship,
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
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
