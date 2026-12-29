export type UserRole = 'student' | 'admin';

export type DegreeLevel = 'Undergraduate' | "Master's" | 'PhD' | 'Fellowship' | 'Postdoctoral';

export type FundingType = 'Fully Funded' | 'Partial Funding' | 'Tuition Waiver' | 'Stipend Only';

export type VerificationStatus = 'verified' | 'pending_review';

export type PublicationStatus = 'published' | 'draft' | 'archived';

export type ApplicationStatus =
  | 'Interested'
  | 'Preparing'
  | 'Ready to Apply'
  | 'Submitted'
  | 'Interview'
  | 'Accepted'
  | 'Rejected'
  | 'Withdrawn';

export type DocumentCategory =
  | 'CV / Resume'
  | 'Motivation Letter'
  | 'Personal Statement'
  | 'Recommendation Letter'
  | 'Academic Transcript'
  | 'Certificate'
  | 'Language Proficiency';

export interface StudentProfile {
  fullName: string;
  countryOfResidence: string;
  nationality: string;
  educationLevel: string;
  currentInstitution: string;
  fieldOfStudy: string;
  graduationYear: string;
  preferredDestinations: string[];
  preferredDegreeLevels: DegreeLevel[];
  fundingPreference: FundingType | 'Any';
  profilePhoto?: string;
}

export interface User {
  id: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
  profile: StudentProfile;
}

export interface Country {
  id: string;
  name: string;
  region: 'Europe' | 'North America' | 'Asia' | 'Oceania' | 'Global / Multi-country';
  code: string;
  imageUrl?: string;
  description: string;
}

export interface University {
  id: string;
  name: string;
  countryId: string;
  city: string;
  website: string;
}

export interface StudyField {
  id: string;
  name: string;
  description: string;
}

export interface Scholarship {
  id: string;
  title: string;
  institutionName: string;
  universityId?: string;
  countryId: string;
  degreeLevels: DegreeLevel[];
  studyFieldIds: string[];
  fundingType: FundingType;
  summary: string;
  eligibleNationalities: string[]; // ['All Countries'] or specific countries
  tuitionCoverage: string;
  livingAllowance: string;
  accommodationInfo: string;
  travelSupport: string;
  eligibilityCriteria: string[];
  academicRequirements: string[];
  requiredDocuments: string[];
  applicationProcedure: string[];
  openingDate: string;
  deadline: string; // ISO date YYYY-MM-DD
  officialUrl: string;
  sourceUrl: string;
  imageUrl: string;
  featured: boolean;
  verificationStatus: VerificationStatus;
  publicationStatus: PublicationStatus;
  lastVerifiedDate: string;
  isDemo: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SavedScholarship {
  id: string;
  userId: string;
  scholarshipId: string;
  createdAt: string;
}

export interface ApplicationHistoryEntry {
  id: string;
  status: ApplicationStatus;
  note: string;
  timestamp: string;
}

export interface StudentApplication {
  id: string;
  userId: string;
  scholarshipId: string;
  status: ApplicationStatus;
  applicationDate: string;
  deadline: string;
  notes: string;
  officialUrl: string;
  history: ApplicationHistoryEntry[];
  createdAt: string;
  updatedAt: string;
}

export interface ApplicationDocument {
  id: string;
  userId: string;
  fileName: string;
  category: DocumentCategory;
  mimeType: string;
  fileSize: number; // bytes
  dataUrl: string; // private client-side payload
  uploadedAt: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  dedupeKey: string;
  title: string;
  message: string;
  type: 'deadline' | 'status' | 'scholarship' | 'profile';
  read: boolean;
  linkView?: AppView;
  linkId?: string;
  createdAt: string;
}

export interface Guide {
  id: string;
  title: string;
  slug: string;
  category: 'Discovery' | 'Documents' | 'Essays' | 'Interviews' | 'Safety';
  readTime: string;
  excerpt: string;
  sections: { heading: string; body: string; bullets?: string[] }[];
  published: boolean;
  updatedAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'new' | 'reviewed' | 'resolved';
  createdAt: string;
}

export interface ScholarshipReport {
  id: string;
  scholarshipId: string;
  reporterEmail: string;
  reason: string;
  details: string;
  status: 'open' | 'resolved';
  createdAt: string;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  subscribedAt: string;
}

export type AppView =
  | 'home'
  | 'directory'
  | 'detail'
  | 'guides'
  | 'about'
  | 'contact'
  | 'auth'
  | 'dashboard'
  | 'admin';

export type DashboardTab =
  | 'overview'
  | 'saved'
  | 'applications'
  | 'documents'
  | 'matches'
  | 'notifications'
  | 'profile';

export type AdminTab =
  | 'overview'
  | 'scholarships'
  | 'taxonomies'
  | 'guides'
  | 'users'
  | 'inbox';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  text: string;
}
