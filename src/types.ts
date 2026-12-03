export type Language = 'en' | 'so';

export type City =
  | 'Mogadishu'
  | 'Hargeisa'
  | 'Kismayo'
  | 'Baidoa'
  | 'Garowe'
  | 'Remote';

export type CategoryId =
  | 'it'
  | 'ngo'
  | 'education'
  | 'health'
  | 'finance'
  | 'engineering'
  | 'sales'
  | 'admin';

export type JobType = 'Full-time' | 'Part-time' | 'Contract';

export type WorkMode = 'on-site' | 'hybrid' | 'remote';
export type ExperienceLevel = 'entry' | 'mid' | 'senior';
export type EducationLevel = 'high-school' | 'diploma' | 'bachelor' | 'master';
export type AccountType = 'seeker' | 'employer';
export type JobApprovalStatus = 'pending' | 'approved' | 'rejected';
export type JobLifecycleStatus = 'active' | 'closed' | 'expired';
export type ApplicationStatus = 'submitted' | 'shortlisted' | 'rejected';
export type ReportReason = 'fake' | 'scam' | 'expired' | 'duplicate' | 'other';
export type ReportStatus = 'open' | 'resolved' | 'dismissed';

export interface UserAccount {
  uid: string;
  displayName: string;
  accountType: AccountType;
  city: City;
  headline?: string;
  skills?: string[];
  experienceLevel?: ExperienceLevel;
  educationLevel?: EducationLevel;
  isSuspended: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface UserPrivateContact {
  uid: string;
  email: string;
  phone?: string;
  whatsapp?: string;
  bio?: string;
  hasCv: boolean;
  cvFileName?: string;
  alertEnabled: boolean;
  alertCity?: string;
  alertCategory?: string;
  updatedAt?: unknown;
}

export interface ProtectedCv {
  ownerId: string;
  fileName: string;
  mimeType: 'application/pdf';
  sizeBytes: number;
  dataBase64: string;
  updatedAt?: unknown;
}

export interface CompanyProfile {
  ownerId: string;
  name: string;
  city: City;
  industry?: string;
  website?: string;
  description?: string;
  logoDataUrl?: string;
  verified: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface JobListing {
  id: string;
  employerId: string;
  company: string; // Display alias mapped to companyName in Firestore
  companyName: string;
  companyVerified: boolean;
  companyLogo?: string;
  title: string;
  titleSo: string;
  city: City;
  category: CategoryId;
  workMode: WorkMode;
  jobType: JobType;
  experienceLevel: ExperienceLevel;
  educationLevel: EducationLevel;
  salaryMin: number;
  salaryMax: number;
  salary: string; // Display string
  salaryDisplay: string;
  postedDate: string;
  postedDateSo: string;
  deadline: string;
  description: string;
  descriptionSo: string;
  requirements: string[];
  requirementsSo: string[];
  howToApply: string;
  howToApplySo: string;
  whatsapp: string;
  email: string;
  featured: boolean;
  approvalStatus: JobApprovalStatus;
  status: JobLifecycleStatus;
  reportCount: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface JobApplication {
  id: string;
  jobId: string;
  employerId: string;
  seekerId: string;
  seekerName: string;
  seekerEmail: string;
  seekerPhone?: string;
  coverNote: string;
  hasCv: boolean;
  cvFileName?: string;
  jobTitle: string;
  companyName: string;
  status: ApplicationStatus;
  employerNotes?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SavedJob {
  userId: string;
  jobId: string;
  createdAt?: unknown;
}

export interface JobReport {
  id: string;
  jobId: string;
  jobTitle: string;
  companyName: string;
  reporterId: string;
  reason: ReportReason;
  details: string;
  status: ReportStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface NotificationItem {
  id: string;
  userId: string;
  type: 'application_status' | 'new_application' | 'job_alert' | 'system';
  title: string;
  titleSo: string;
  message: string;
  messageSo: string;
  jobId?: string;
  read: boolean;
  createdAt?: unknown;
}

export type ActiveView =
  | { type: 'home' }
  | { type: 'job'; jobId: string }
  | { type: 'post-job'; selectedPlan?: string; editJobId?: string }
  | { type: 'auth' }
  | { type: 'seeker-dashboard' }
  | { type: 'employer-dashboard' }
  | { type: 'admin-dashboard' };
