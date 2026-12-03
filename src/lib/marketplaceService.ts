import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  Unsubscribe,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import {
  AccountType,
  ApplicationStatus,
  City,
  CompanyProfile,
  JobApprovalStatus,
  JobApplication,
  JobListing,
  JobReport,
  NotificationItem,
  ProtectedCv,
  ReportReason,
  ReportStatus,
  SavedJob,
  UserAccount,
  UserPrivateContact,
} from '../types';
import { STARTER_JOBS } from '../data/jobs';

export function formatRelativeDate(ts: unknown, lang: 'en' | 'so'): string {
  if (!ts || typeof ts !== 'object') return lang === 'so' ? 'Dhawaan' : 'Recently';
  const maybeTs = ts as { toDate?: () => Date };
  if (typeof maybeTs.toDate !== 'function') {
    return lang === 'so' ? 'Dhawaan' : 'Recently';
  }
  const date = maybeTs.toDate();
  const diffMs = Date.now() - date.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffHours / 24);
  if (diffHours < 1) return lang === 'so' ? 'Hadda' : 'Just now';
  if (diffHours < 24) return lang === 'so' ? 'Maanta' : 'Today';
  if (diffDays === 1) return lang === 'so' ? '1 maalin ka hor' : '1 day ago';
  if (diffDays < 7) return lang === 'so' ? `${diffDays} maalmood ka hor` : `${diffDays} days ago`;
  return date.toLocaleDateString();
}

export function isJobExpired(deadline: string): boolean {
  if (!deadline || !/^\d{4}-\d{2}-\d{2}$/.test(deadline)) return false;
  const today = new Date().toISOString().slice(0, 10);
  return deadline < today;
}

// --- Public Jobs Subscription ---
export function subscribeApprovedJobs(
  onData: (jobs: JobListing[]) => void
): Unsubscribe {
  const path = 'jobs';
  const q = query(
    collection(db, path),
    where('approvalStatus', '==', 'approved')
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items: JobListing[] = snapshot.docs.map((d) => {
        const raw = d.data() as JobListing;
        return {
          ...raw,
          id: d.id,
          company: raw.companyName,
          salary: raw.salaryDisplay,
          postedDate: raw.postedDate || formatRelativeDate(raw.createdAt, 'en'),
          postedDateSo:
            raw.postedDateSo || formatRelativeDate(raw.createdAt, 'so'),
        };
      });
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

// --- Companies Subscription ---
export function subscribeCompanies(
  onData: (companies: CompanyProfile[]) => void
): Unsubscribe {
  const path = 'companies';
  return onSnapshot(
    collection(db, path),
    (snapshot) => {
      onData(snapshot.docs.map((d) => d.data() as CompanyProfile));
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

// --- Admin Seed Starter Jobs ---
export async function seedStarterJobsIfEmpty(adminUid: string): Promise<number> {
  const path = 'jobs';
  try {
    const existingSnap = await getDocs(collection(db, path));
    if (!existingSnap.empty) return 0;

    const batch = writeBatch(db);
    for (const job of STARTER_JOBS) {
      const jobRef = doc(db, path, job.id);
      batch.set(jobRef, {
        id: job.id,
        employerId: adminUid,
        companyName: job.companyName.slice(0, 120),
        companyVerified: job.companyVerified,
        title: job.title.slice(0, 140),
        titleSo: job.titleSo.slice(0, 140),
        category: job.category,
        city: job.city,
        workMode: job.workMode,
        jobType: job.jobType,
        experienceLevel: job.experienceLevel,
        educationLevel: job.educationLevel,
        salaryMin: job.salaryMin,
        salaryMax: job.salaryMax,
        salaryDisplay: job.salaryDisplay.slice(0, 80),
        description: job.description.slice(0, 4000),
        descriptionSo: job.descriptionSo.slice(0, 4000),
        requirements: job.requirements.slice(0, 12),
        requirementsSo: job.requirementsSo.slice(0, 12),
        howToApply: job.howToApply.slice(0, 600),
        howToApplySo: job.howToApplySo.slice(0, 600),
        whatsapp: job.whatsapp.slice(0, 40),
        email: job.email.slice(0, 160),
        deadline: job.deadline,
        featured: job.featured,
        approvalStatus: 'approved',
        status: 'active',
        reportCount: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
    return STARTER_JOBS.length;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// --- User Profile & Onboarding ---
export async function createUserProfile(params: {
  uid: string;
  displayName: string;
  email: string;
  accountType: AccountType;
  city: City;
  phone?: string;
  whatsapp?: string;
  headline?: string;
  companyName?: string;
}): Promise<void> {
  const userPath = `users/${params.uid}`;
  const contactPath = `users/${params.uid}/private/contact`;
  try {
    const batch = writeBatch(db);
    const userPayload: Record<string, unknown> = {
      uid: params.uid,
      displayName: params.displayName.trim().slice(0, 100),
      accountType: params.accountType,
      city: params.city,
      headline: (params.headline || '').trim().slice(0, 140),
      skills: [],
      experienceLevel: 'entry',
      educationLevel: 'bachelor',
      isSuspended: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    batch.set(doc(db, 'users', params.uid), userPayload);

    const contactPayload: Record<string, unknown> = {
      uid: params.uid,
      email: params.email.trim().slice(0, 160),
      phone: (params.phone || '').trim().slice(0, 40),
      whatsapp: (params.whatsapp || '').trim().slice(0, 40),
      bio: '',
      hasCv: false,
      cvFileName: '',
      alertEnabled: params.accountType === 'seeker',
      alertCity: 'all',
      alertCategory: 'all',
      updatedAt: serverTimestamp(),
    };
    batch.set(doc(db, 'users', params.uid, 'private', 'contact'), contactPayload);

    if (params.accountType === 'employer') {
      batch.set(doc(db, 'companies', params.uid), {
        ownerId: params.uid,
        name: (params.companyName || params.displayName).trim().slice(0, 120),
        city: params.city,
        industry: '',
        website: '',
        description: '',
        logoDataUrl: '',
        verified: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    const welcomeNotifRef = doc(collection(db, 'notifications'));
    batch.set(welcomeNotifRef, {
      userId: params.uid,
      type: 'system',
      title: 'Welcome to SomaliCareers',
      titleSo: 'Ku soo dhawoow SomaliCareers',
      message:
        params.accountType === 'employer'
          ? 'Complete your company profile and post jobs for Somali talent.'
          : 'Upload your PDF CV and turn on job alerts to never miss an opportunity.',
      messageSo:
        params.accountType === 'employer'
          ? 'Buuxi xogta shirkaddaada oo soo geli shaqooyin cusub.'
          : 'Soo geli CV-gaaga PDF oo daar ogeysiisyada shaqooyinka cusub.',
      read: false,
      createdAt: serverTimestamp(),
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${userPath} & ${contactPath}`);
  }
}

export async function updateSeekerProfile(
  uid: string,
  accountUpdates: {
    displayName: string;
    city: City;
    headline: string;
    skills: string[];
    experienceLevel: 'entry' | 'mid' | 'senior';
    educationLevel: 'high-school' | 'diploma' | 'bachelor' | 'master';
  },
  contactUpdates: {
    email: string;
    phone: string;
    whatsapp: string;
    bio: string;
    alertEnabled: boolean;
    alertCity: string;
    alertCategory: string;
  }
): Promise<void> {
  const path = `users/${uid}`;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'users', uid), {
      displayName: accountUpdates.displayName.trim().slice(0, 100),
      city: accountUpdates.city,
      headline: accountUpdates.headline.trim().slice(0, 140),
      skills: accountUpdates.skills
        .map((s) => s.trim().slice(0, 40))
        .filter(Boolean)
        .slice(0, 10),
      experienceLevel: accountUpdates.experienceLevel,
      educationLevel: accountUpdates.educationLevel,
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'users', uid, 'private', 'contact'), {
      email: contactUpdates.email.trim().slice(0, 160),
      phone: contactUpdates.phone.trim().slice(0, 40),
      whatsapp: contactUpdates.whatsapp.trim().slice(0, 40),
      bio: contactUpdates.bio.trim().slice(0, 1200),
      alertEnabled: contactUpdates.alertEnabled,
      alertCity: contactUpdates.alertCity.slice(0, 40),
      alertCategory: contactUpdates.alertCategory.slice(0, 40),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// --- Protected PDF CV Upload & Download ---
export async function fileToValidatedPdfBase64(file: File): Promise<{
  fileName: string;
  sizeBytes: number;
  dataBase64: string;
}> {
  if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
    throw new Error('Only PDF files are accepted for CVs.');
  }
  if (file.size <= 0 || file.size > 550000) {
    throw new Error('PDF CV must be smaller than 550 KB.');
  }
  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  // Check %PDF- magic bytes
  const header = String.fromCharCode(...bytes.slice(0, 5));
  if (header !== '%PDF-') {
    throw new Error('The selected file is not a valid PDF document.');
  }
  let binary = '';
  const chunkSize = 8192;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  const dataBase64 = btoa(binary);
  if (dataBase64.length > 760000) {
    throw new Error('Encoded PDF exceeds maximum allowed size.');
  }
  return {
    fileName: file.name.slice(0, 160),
    sizeBytes: file.size,
    dataBase64,
  };
}

export async function uploadUserCv(uid: string, file: File): Promise<string> {
  const path = `cvs/${uid}`;
  const validated = await fileToValidatedPdfBase64(file);
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'cvs', uid), {
      ownerId: uid,
      fileName: validated.fileName,
      mimeType: 'application/pdf',
      sizeBytes: validated.sizeBytes,
      dataBase64: validated.dataBase64,
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'users', uid, 'private', 'contact'), {
      hasCv: true,
      cvFileName: validated.fileName,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    return validated.fileName;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteUserCv(uid: string): Promise<void> {
  const path = `cvs/${uid}`;
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'cvs', uid));
    batch.update(doc(db, 'users', uid, 'private', 'contact'), {
      hasCv: false,
      cvFileName: '',
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchProtectedCv(seekerId: string): Promise<ProtectedCv | null> {
  const path = `cvs/${seekerId}`;
  try {
    const snap = await getDoc(doc(db, 'cvs', seekerId));
    if (!snap.exists()) return null;
    return snap.data() as ProtectedCv;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export function downloadProtectedCv(cv: ProtectedCv): void {
  const binary = atob(cv.dataBase64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = cv.fileName || 'applicant-cv.pdf';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// --- Company Logo Compression & Profile Update ---
export async function compressLogoToDataUrl(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid PNG, JPG, or WebP image file.');
  }
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Invalid image format.'));
    el.src = dataUrl;
  });

  const maxDim = 192;
  const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
  const width = Math.max(1, Math.round(img.width * scale));
  const height = Math.max(1, Math.round(img.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable.');
  ctx.drawImage(img, 0, 0, width, height);

  const compressed = canvas.toDataURL('image/webp', 0.82);
  if (compressed.length > 175000) {
    throw new Error('Logo image is still too large after compression.');
  }
  return compressed;
}

export async function saveCompanyProfile(
  uid: string,
  data: {
    name: string;
    city: City;
    industry: string;
    website: string;
    description: string;
    logoDataUrl: string;
  }
): Promise<void> {
  const path = `companies/${uid}`;
  try {
    const existingSnap = await getDoc(doc(db, 'companies', uid));
    if (existingSnap.exists()) {
      await updateDoc(doc(db, 'companies', uid), {
        name: data.name.trim().slice(0, 120),
        city: data.city,
        industry: data.industry.trim().slice(0, 80),
        website: data.website.trim().slice(0, 200),
        description: data.description.trim().slice(0, 1500),
        logoDataUrl: data.logoDataUrl.slice(0, 180000),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'companies', uid), {
        ownerId: uid,
        name: data.name.trim().slice(0, 120),
        city: data.city,
        industry: data.industry.trim().slice(0, 80),
        website: data.website.trim().slice(0, 200),
        description: data.description.trim().slice(0, 1500),
        logoDataUrl: data.logoDataUrl.slice(0, 180000),
        verified: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// --- Job CRUD (Employer & Admin) ---
export async function createOrUpdateJob(params: {
  existingJobId?: string;
  employerId: string;
  isAdminUser: boolean;
  companyName: string;
  companyVerified: boolean;
  companyLogo?: string;
  title: string;
  titleSo?: string;
  category: JobListing['category'];
  city: City;
  workMode: JobListing['workMode'];
  jobType: JobListing['jobType'];
  experienceLevel: JobListing['experienceLevel'];
  educationLevel: JobListing['educationLevel'];
  salaryMin: number;
  salaryMax: number;
  salaryDisplay: string;
  description: string;
  descriptionSo?: string;
  requirements: string[];
  requirementsSo?: string[];
  howToApply: string;
  howToApplySo?: string;
  whatsapp: string;
  email: string;
  deadline: string;
  featured?: boolean;
  approvalStatus?: JobApprovalStatus;
  status?: JobListing['status'];
}): Promise<string> {
  const jobId = params.existingJobId || `job-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const path = `jobs/${jobId}`;
  const reqs =
    params.requirements.length > 0
      ? params.requirements.slice(0, 12)
      : ['Relevant experience and strong commitment to quality work.'];
  const reqsSo =
    params.requirementsSo && params.requirementsSo.length > 0
      ? params.requirementsSo.slice(0, 12)
      : reqs;

  try {
    if (params.existingJobId) {
      const updatePayload: Record<string, unknown> = {
        companyName: params.companyName.trim().slice(0, 120),
        companyLogo: (params.companyLogo || '').slice(0, 180000),
        title: params.title.trim().slice(0, 140),
        titleSo: (params.titleSo || params.title).trim().slice(0, 140),
        category: params.category,
        city: params.city,
        workMode: params.workMode,
        jobType: params.jobType,
        experienceLevel: params.experienceLevel,
        educationLevel: params.educationLevel,
        salaryMin: Math.max(0, Number(params.salaryMin) || 0),
        salaryMax: Math.max(Number(params.salaryMin) || 0, Number(params.salaryMax) || 0),
        salaryDisplay: params.salaryDisplay.trim().slice(0, 80),
        description: params.description.trim().slice(0, 4000),
        descriptionSo: (params.descriptionSo || params.description).trim().slice(0, 4000),
        requirements: reqs,
        requirementsSo: reqsSo,
        howToApply: params.howToApply.trim().slice(0, 600),
        howToApplySo: (params.howToApplySo || params.howToApply).trim().slice(0, 600),
        whatsapp: params.whatsapp.trim().slice(0, 40),
        email: params.email.trim().slice(0, 160),
        deadline: params.deadline,
        status: params.status || 'active',
        updatedAt: serverTimestamp(),
      };
      if (params.isAdminUser) {
        if (typeof params.featured === 'boolean') updatePayload.featured = params.featured;
        if (params.approvalStatus) updatePayload.approvalStatus = params.approvalStatus;
      }
      await updateDoc(doc(db, 'jobs', jobId), updatePayload);
      return jobId;
    }

    await setDoc(doc(db, 'jobs', jobId), {
      id: jobId,
      employerId: params.employerId,
      companyName: params.companyName.trim().slice(0, 120),
      companyVerified: params.isAdminUser ? Boolean(params.companyVerified) : Boolean(params.companyVerified),
      companyLogo: (params.companyLogo || '').slice(0, 180000),
      title: params.title.trim().slice(0, 140),
      titleSo: (params.titleSo || params.title).trim().slice(0, 140),
      category: params.category,
      city: params.city,
      workMode: params.workMode,
      jobType: params.jobType,
      experienceLevel: params.experienceLevel,
      educationLevel: params.educationLevel,
      salaryMin: Math.max(0, Number(params.salaryMin) || 0),
      salaryMax: Math.max(Number(params.salaryMin) || 0, Number(params.salaryMax) || 0),
      salaryDisplay: params.salaryDisplay.trim().slice(0, 80),
      description: params.description.trim().slice(0, 4000),
      descriptionSo: (params.descriptionSo || params.description).trim().slice(0, 4000),
      requirements: reqs,
      requirementsSo: reqsSo,
      howToApply: params.howToApply.trim().slice(0, 600),
      howToApplySo: (params.howToApplySo || params.howToApply).trim().slice(0, 600),
      whatsapp: params.whatsapp.trim().slice(0, 40),
      email: params.email.trim().slice(0, 160),
      deadline: params.deadline,
      featured: params.isAdminUser ? Boolean(params.featured) : false,
      approvalStatus: params.isAdminUser ? (params.approvalStatus || 'approved') : 'pending',
      status: 'active',
      reportCount: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return jobId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteJobListing(jobId: string): Promise<void> {
  const path = `jobs/${jobId}`;
  try {
    await deleteDoc(doc(db, 'jobs', jobId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Employer Jobs Subscription ---
export function subscribeEmployerJobs(
  employerId: string,
  onData: (jobs: JobListing[]) => void
): Unsubscribe {
  const path = 'jobs';
  const q = query(collection(db, path), where('employerId', '==', employerId));
  return onSnapshot(
    q,
    (snapshot) => {
      onData(
        snapshot.docs.map((d) => {
          const raw = d.data() as JobListing;
          return {
            ...raw,
            id: d.id,
            company: raw.companyName,
            salary: raw.salaryDisplay,
            postedDate: formatRelativeDate(raw.createdAt, 'en'),
            postedDateSo: formatRelativeDate(raw.createdAt, 'so'),
          };
        })
      );
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

// --- Bookmarks / Saved Jobs ---
export function subscribeSavedJobs(
  userId: string,
  onData: (saved: SavedJob[]) => void
): Unsubscribe {
  const path = 'savedJobs';
  const q = query(collection(db, path), where('userId', '==', userId));
  return onSnapshot(
    q,
    (snapshot) => {
      onData(snapshot.docs.map((d) => d.data() as SavedJob));
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function toggleSavedJob(
  userId: string,
  jobId: string,
  currentlySaved: boolean
): Promise<void> {
  const savedId = `${userId}_${jobId}`;
  const path = `savedJobs/${savedId}`;
  try {
    if (currentlySaved) {
      await deleteDoc(doc(db, 'savedJobs', savedId));
    } else {
      await setDoc(doc(db, 'savedJobs', savedId), {
        userId,
        jobId,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// --- Applications & CV Grants ---
export async function submitJobApplication(params: {
  job: JobListing;
  seekerId: string;
  seekerName: string;
  seekerEmail: string;
  seekerPhone: string;
  coverNote: string;
  hasCv: boolean;
  cvFileName?: string;
}): Promise<void> {
  const appId = `${params.job.id}_${params.seekerId}`;
  const path = `applications/${appId}`;
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'applications', appId), {
      id: appId,
      jobId: params.job.id,
      employerId: params.job.employerId,
      seekerId: params.seekerId,
      seekerName: params.seekerName.trim().slice(0, 100),
      seekerEmail: params.seekerEmail.trim().slice(0, 160),
      seekerPhone: params.seekerPhone.trim().slice(0, 40),
      coverNote: params.coverNote.trim().slice(0, 1500),
      hasCv: params.hasCv,
      cvFileName: (params.cvFileName || '').slice(0, 160),
      jobTitle: params.job.title.slice(0, 140),
      companyName: params.job.companyName.slice(0, 120),
      status: 'submitted',
      employerNotes: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    if (params.hasCv) {
      const grantId = `${params.job.employerId}_${params.seekerId}`;
      batch.set(doc(db, 'cvGrants', grantId), {
        employerId: params.job.employerId,
        seekerId: params.seekerId,
        jobId: params.job.id,
        createdAt: serverTimestamp(),
      });
    }

    // Notify employer
    if (params.job.employerId && params.job.employerId !== params.seekerId) {
      const notifRef = doc(collection(db, 'notifications'));
      batch.set(notifRef, {
        userId: params.job.employerId,
        type: 'new_application',
        title: `New application: ${params.job.title}`.slice(0, 140),
        titleSo: `Codsi cusub: ${params.job.titleSo || params.job.title}`.slice(0, 140),
        message: `${params.seekerName} applied for ${params.job.title}.`.slice(0, 500),
        messageSo: `${params.seekerName} ayaa soo codsaday shaqada ${params.job.titleSo || params.job.title}.`.slice(0, 500),
        jobId: params.job.id,
        read: false,
        createdAt: serverTimestamp(),
      });
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeSeekerApplications(
  seekerId: string,
  onData: (apps: JobApplication[]) => void
): Unsubscribe {
  const path = 'applications';
  const q = query(collection(db, path), where('seekerId', '==', seekerId));
  return onSnapshot(
    q,
    (snapshot) => {
      onData(snapshot.docs.map((d) => d.data() as JobApplication));
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeEmployerApplications(
  employerId: string,
  onData: (apps: JobApplication[]) => void
): Unsubscribe {
  const path = 'applications';
  const q = query(collection(db, path), where('employerId', '==', employerId));
  return onSnapshot(
    q,
    (snapshot) => {
      onData(snapshot.docs.map((d) => d.data() as JobApplication));
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function updateApplicationStatus(params: {
  application: JobApplication;
  status: ApplicationStatus;
  employerNotes?: string;
}): Promise<void> {
  const path = `applications/${params.application.id}`;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'applications', params.application.id), {
      status: params.status,
      employerNotes: (params.employerNotes || '').trim().slice(0, 600),
      updatedAt: serverTimestamp(),
    });

    const statusLabelEn =
      params.status === 'shortlisted' ? 'Shortlisted' : 'Not selected';
    const statusLabelSo =
      params.status === 'shortlisted' ? 'La soo xulay (Shortlisted)' : 'Lama dooran';

    const notifRef = doc(collection(db, 'notifications'));
    batch.set(notifRef, {
      userId: params.application.seekerId,
      type: 'application_status',
      title: `Application ${statusLabelEn}: ${params.application.jobTitle}`.slice(0, 140),
      titleSo: `Xaaladda Codsiga (${statusLabelSo}): ${params.application.jobTitle}`.slice(0, 140),
      message: `${params.application.companyName} updated your application status to ${statusLabelEn}.`.slice(0, 500),
      messageSo: `${params.application.companyName} waxay u beddeshay xaaladda codsigaaga ${statusLabelSo}.`.slice(0, 500),
      jobId: params.application.jobId,
      read: false,
      createdAt: serverTimestamp(),
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function withdrawApplication(applicationId: string): Promise<void> {
  const path = `applications/${applicationId}`;
  try {
    await deleteDoc(doc(db, 'applications', applicationId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Notifications ---
export function subscribeNotifications(
  userId: string,
  onData: (items: NotificationItem[]) => void
): Unsubscribe {
  const path = 'notifications';
  const q = query(collection(db, path), where('userId', '==', userId));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({
        ...(d.data() as Omit<NotificationItem, 'id'>),
        id: d.id,
      }));
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function markNotificationRead(notificationId: string): Promise<void> {
  const path = `notifications/${notificationId}`;
  try {
    await updateDoc(doc(db, 'notifications', notificationId), { read: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function createSelfAlertNotification(params: {
  userId: string;
  job: JobListing;
}): Promise<void> {
  const path = 'notifications';
  try {
    const ref = doc(collection(db, 'notifications'));
    await setDoc(ref, {
      userId: params.userId,
      type: 'job_alert',
      title: `Job Alert: ${params.job.title}`.slice(0, 140),
      titleSo: `Ogeysiis Shaqo: ${params.job.titleSo || params.job.title}`.slice(0, 140),
      message: `${params.job.companyName} in ${params.job.city} is hiring (${params.job.salaryDisplay}).`.slice(0, 500),
      messageSo: `${params.job.companyName} oo ku taal ${params.job.city} ayaa shaqaale qaadanaysa (${params.job.salaryDisplay}).`.slice(0, 500),
      jobId: params.job.id,
      read: false,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// --- Report Fake or Suspicious Jobs ---
export async function submitJobReport(params: {
  job: JobListing;
  reporterId: string;
  reason: ReportReason;
  details: string;
}): Promise<void> {
  const reportId = `${params.job.id}_${params.reporterId}`;
  const path = `reports/${reportId}`;
  try {
    await setDoc(doc(db, 'reports', reportId), {
      jobId: params.job.id,
      jobTitle: params.job.title.slice(0, 140),
      companyName: params.job.companyName.slice(0, 120),
      reporterId: params.reporterId,
      reason: params.reason,
      details: params.details.trim().slice(0, 800),
      status: 'open',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// --- Admin Moderation Subscriptions & Actions ---
export function subscribeAdminAllJobs(
  onData: (jobs: JobListing[]) => void
): Unsubscribe {
  const path = 'jobs';
  return onSnapshot(
    collection(db, path),
    (snapshot) => {
      onData(
        snapshot.docs.map((d) => {
          const raw = d.data() as JobListing;
          return {
            ...raw,
            id: d.id,
            company: raw.companyName,
            salary: raw.salaryDisplay,
            postedDate: formatRelativeDate(raw.createdAt, 'en'),
            postedDateSo: formatRelativeDate(raw.createdAt, 'so'),
          };
        })
      );
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeAdminUsers(
  onData: (users: UserAccount[]) => void
): Unsubscribe {
  const path = 'users';
  return onSnapshot(
    collection(db, path),
    (snapshot) => {
      onData(snapshot.docs.map((d) => d.data() as UserAccount));
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeAdminReports(
  onData: (reports: JobReport[]) => void
): Unsubscribe {
  const path = 'reports';
  return onSnapshot(
    collection(db, path),
    (snapshot) => {
      onData(
        snapshot.docs.map((d) => ({
          ...(d.data() as Omit<JobReport, 'id'>),
          id: d.id,
        }))
      );
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeAdminApplicationsCount(
  onCount: (count: number) => void
): Unsubscribe {
  const path = 'applications';
  return onSnapshot(
    collection(db, path),
    (snapshot) => {
      onCount(snapshot.size);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function adminSetUserSuspended(
  uid: string,
  isSuspended: boolean
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      isSuspended,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminVerifyCompany(
  employerId: string,
  verified: boolean
): Promise<void> {
  const path = `companies/${employerId}`;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'companies', employerId), {
      verified,
      updatedAt: serverTimestamp(),
    });
    const jobsSnap = await getDocs(
      query(collection(db, 'jobs'), where('employerId', '==', employerId))
    );
    jobsSnap.docs.forEach((jobDoc) => {
      batch.update(jobDoc.ref, {
        companyVerified: verified,
        updatedAt: serverTimestamp(),
      });
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminModerateJob(
  jobId: string,
  updates: {
    approvalStatus?: JobApprovalStatus;
    featured?: boolean;
    status?: JobListing['status'];
  }
): Promise<void> {
  const path = `jobs/${jobId}`;
  try {
    await updateDoc(doc(db, 'jobs', jobId), {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminUpdateReportStatus(
  reportId: string,
  status: ReportStatus
): Promise<void> {
  const path = `reports/${reportId}`;
  try {
    await updateDoc(doc(db, 'reports', reportId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchUserPrivateContact(
  uid: string
): Promise<UserPrivateContact | null> {
  const path = `users/${uid}/private/contact`;
  try {
    const snap = await getDoc(doc(db, 'users', uid, 'private', 'contact'));
    return snap.exists() ? (snap.data() as UserPrivateContact) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}
