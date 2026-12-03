import { ChangeEvent, FormEvent, useEffect, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  Bookmark,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  Trash2,
  Upload,
  XCircle,
} from 'lucide-react';
import {
  City,
  EducationLevel,
  ExperienceLevel,
  JobApplication,
  JobListing,
  Language,
} from '../types';
import {
  CATEGORY_LIST,
  CITIES,
  EDUCATION_LEVELS,
  EXPERIENCE_LEVELS,
  getCopy,
} from '../data/translations';
import { useAuth } from '../contexts/AuthContext';
import {
  createSelfAlertNotification,
  deleteUserCv,
  downloadProtectedCv,
  fetchProtectedCv,
  markNotificationRead,
  subscribeSeekerApplications,
  toggleSavedJob,
  updateSeekerProfile,
  uploadUserCv,
  withdrawApplication,
} from '../lib/marketplaceService';

interface SeekerDashboardProps {
  lang: Language;
  allJobs: JobListing[];
  onBack: () => void;
  onSelectJob: (jobId: string) => void;
}

type SeekerTab = 'overview' | 'saved' | 'cv' | 'profile' | 'notifications';

export function SeekerDashboard({
  lang,
  allJobs,
  onBack,
  onSelectJob,
}: SeekerDashboardProps) {
  const t = getCopy(lang);
  const {
    firebaseUser,
    userAccount,
    privateContact,
    savedJobs,
    notifications,
    unreadNotificationsCount,
  } = useAuth();

  const [tab, setTab] = useState<SeekerTab>('overview');
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [cvBusy, setCvBusy] = useState(false);
  const [cvMessage, setCvMessage] = useState('');
  const [cvError, setCvError] = useState('');

  // Profile form state
  const [displayName, setDisplayName] = useState('');
  const [city, setCity] = useState<City>('Mogadishu');
  const [headline, setHeadline] = useState('');
  const [skillsText, setSkillsText] = useState('');
  const [experienceLevel, setExperienceLevel] =
    useState<ExperienceLevel>('entry');
  const [educationLevel, setEducationLevel] =
    useState<EducationLevel>('bachelor');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [bio, setBio] = useState('');
  const [alertEnabled, setAlertEnabled] = useState(true);
  const [alertCity, setAlertCity] = useState('all');
  const [alertCategory, setAlertCategory] = useState('all');
  const [profileSavedMsg, setProfileSavedMsg] = useState('');
  const [profileErr, setProfileErr] = useState('');

  useEffect(() => {
    if (!firebaseUser) return;
    return subscribeSeekerApplications(firebaseUser.uid, setApplications);
  }, [firebaseUser]);

  useEffect(() => {
    if (userAccount) {
      setDisplayName(userAccount.displayName || '');
      setCity(userAccount.city || 'Mogadishu');
      setHeadline(userAccount.headline || '');
      setSkillsText((userAccount.skills || []).join(', '));
      setExperienceLevel(userAccount.experienceLevel || 'entry');
      setEducationLevel(userAccount.educationLevel || 'bachelor');
    }
    if (privateContact) {
      setEmail(privateContact.email || firebaseUser?.email || '');
      setPhone(privateContact.phone || '');
      setWhatsapp(privateContact.whatsapp || '');
      setBio(privateContact.bio || '');
      setAlertEnabled(Boolean(privateContact.alertEnabled));
      setAlertCity(privateContact.alertCity || 'all');
      setAlertCategory(privateContact.alertCategory || 'all');
    }
  }, [userAccount, privateContact, firebaseUser]);

  if (!firebaseUser || !userAccount) return null;

  const savedJobListings = allJobs.filter((j) =>
    savedJobs.some((s) => s.jobId === j.id)
  );
  const shortlistedCount = applications.filter(
    (a) => a.status === 'shortlisted'
  ).length;

  const handleCvUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCvError('');
    setCvMessage('');
    setCvBusy(true);
    try {
      await uploadUserCv(firebaseUser.uid, file);
      setCvMessage(t.seekerDash.cvSuccess);
    } catch (err) {
      setCvError(err instanceof Error ? err.message : 'Failed to upload CV.');
    } finally {
      setCvBusy(false);
      e.target.value = '';
    }
  };

  const handleDownloadOwnCv = async () => {
    setCvError('');
    setCvBusy(true);
    try {
      const cv = await fetchProtectedCv(firebaseUser.uid);
      if (!cv) {
        setCvError('No CV found.');
        return;
      }
      downloadProtectedCv(cv);
    } catch (err) {
      setCvError(err instanceof Error ? err.message : 'Unable to download CV.');
    } finally {
      setCvBusy(false);
    }
  };

  const handleDeleteCv = async () => {
    setCvError('');
    setCvMessage('');
    setCvBusy(true);
    try {
      await deleteUserCv(firebaseUser.uid);
    } catch (err) {
      setCvError(err instanceof Error ? err.message : 'Unable to delete CV.');
    } finally {
      setCvBusy(false);
    }
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setProfileSavedMsg('');
    setProfileErr('');
    if (displayName.trim().length < 2 || !email.trim()) {
      setProfileErr(t.postJob.errorRequired);
      return;
    }
    try {
      const skills = skillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 10);

      await updateSeekerProfile(
        firebaseUser.uid,
        {
          displayName,
          city,
          headline,
          skills,
          experienceLevel,
          educationLevel,
        },
        {
          email,
          phone,
          whatsapp,
          bio,
          alertEnabled,
          alertCity,
          alertCategory,
        }
      );

      // If alerts are enabled, trigger an immediate matching job alert notification if any matches exist
      if (alertEnabled) {
        const match = allJobs.find(
          (j) =>
            (alertCity === 'all' || j.city === alertCity) &&
            (alertCategory === 'all' || j.category === alertCategory)
        );
        if (match) {
          await createSelfAlertNotification({
            userId: firebaseUser.uid,
            job: match,
          });
        }
      }

      setProfileSavedMsg(t.seekerDash.profileSaved);
    } catch (err) {
      setProfileErr(
        err instanceof Error ? err.message : 'Unable to save profile.'
      );
    }
  };

  return (
    <main className="bg-[#F8FAFC] min-h-[80vh] py-8 sm:py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-2 min-h-[40px] px-2 -ml-2 text-sm font-semibold text-[#2C6EC0] hover:text-[#0B1F3A] rounded-lg cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>{t.details.backToJobs}</span>
            </button>
            <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#0B1F3A]">
              {t.seekerDash.title}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              {t.seekerDash.subtitle}
            </p>
          </div>
        </div>

        {/* Summary Metrics */}
        <div className="grid grid-cols-3 gap-3 sm:gap-5 mb-6">
          <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5">
            <div className="font-display text-2xl font-bold text-[#4189DD] tabular-nums">
              {applications.length}
            </div>
            <div className="text-xs sm:text-sm font-medium text-slate-600 mt-0.5">
              {t.seekerDash.statsApplied}
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5">
            <div className="font-display text-2xl font-bold text-[#15803D] tabular-nums">
              {shortlistedCount}
            </div>
            <div className="text-xs sm:text-sm font-medium text-slate-600 mt-0.5">
              {t.seekerDash.statsShortlisted}
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5">
            <div className="font-display text-2xl font-bold text-[#0B1F3A] tabular-nums">
              {savedJobListings.length}
            </div>
            <div className="text-xs sm:text-sm font-medium text-slate-600 mt-0.5">
              {t.seekerDash.statsSaved}
            </div>
          </div>
        </div>

        {/* Tab Bar */}
        <div
          role="tablist"
          className="flex flex-wrap gap-2 mb-6 bg-white p-1.5 rounded-2xl border border-slate-200/90"
        >
          {(
            [
              ['overview', t.seekerDash.tabs.overview],
              ['saved', t.seekerDash.tabs.saved],
              ['cv', t.seekerDash.tabs.cv],
              ['profile', t.seekerDash.tabs.profile],
              [
                'notifications',
                `${t.seekerDash.tabs.notifications}${
                  unreadNotificationsCount > 0
                    ? ` (${unreadNotificationsCount})`
                    : ''
                }`,
              ],
            ] as [SeekerTab, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`px-4 py-2 min-h-[40px] text-xs sm:text-sm font-semibold rounded-xl transition-colors whitespace-nowrap cursor-pointer ${
                tab === id
                  ? 'bg-[#4189DD] text-white'
                  : 'text-slate-600 hover:text-[#0B1F3A] hover:bg-slate-50'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {tab === 'overview' && (
          <div className="space-y-4">
            {applications.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
                <p className="text-sm sm:text-base text-slate-600">
                  {t.seekerDash.noApplications}
                </p>
                <button
                  type="button"
                  onClick={onBack}
                  className="mt-4 min-h-[44px] px-5 py-2.5 bg-[#F5B700] hover:bg-[#DF9F00] text-[#0B1F3A] text-sm font-semibold rounded-xl cursor-pointer"
                >
                  {t.seekerDash.browseJobsBtn}
                </button>
              </div>
            ) : (
              applications.map((app) => (
                <div
                  key={app.id}
                  className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <button
                      type="button"
                      onClick={() => onSelectJob(app.jobId)}
                      className="font-display text-base sm:text-lg font-bold text-[#0B1F3A] hover:text-[#2C6EC0] text-left cursor-pointer"
                    >
                      {app.jobTitle}
                    </button>
                    <div className="mt-1 text-sm text-slate-600">
                      {app.companyName}
                      {app.cvFileName && (
                        <>
                          <span aria-hidden="true"> · </span>
                          <span>CV: {app.cvFileName}</span>
                        </>
                      )}
                    </div>
                    {app.employerNotes && (
                      <p className="mt-2 text-xs text-slate-600 bg-slate-50 rounded-lg px-3 py-2">
                        {app.employerNotes}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                        app.status === 'shortlisted'
                          ? 'text-[#15803D]'
                          : app.status === 'rejected'
                          ? 'text-red-700'
                          : 'text-[#2C6EC0]'
                      }`}
                    >
                      {app.status === 'shortlisted' ? (
                        <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      ) : app.status === 'rejected' ? (
                        <XCircle className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Clock className="w-4 h-4" aria-hidden="true" />
                      )}
                      <span>{t.seekerDash.statusLabels[app.status]}</span>
                    </span>

                    <button
                      type="button"
                      onClick={() => void withdrawApplication(app.id)}
                      className="min-h-[38px] px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-red-700 border border-slate-200 rounded-lg cursor-pointer"
                    >
                      {t.seekerDash.withdrawBtn}
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'saved' && (
          <div className="space-y-4">
            {savedJobListings.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
                <Bookmark
                  className="w-6 h-6 text-[#4189DD] mx-auto mb-2"
                  aria-hidden="true"
                />
                <p className="text-sm sm:text-base text-slate-600">
                  {t.seekerDash.noSaved}
                </p>
              </div>
            ) : (
              savedJobListings.map((job) => (
                <div
                  key={job.id}
                  className="bg-white rounded-2xl border border-slate-200/90 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <button
                      type="button"
                      onClick={() => onSelectJob(job.id)}
                      className="font-display text-base sm:text-lg font-bold text-[#0B1F3A] hover:text-[#2C6EC0] text-left cursor-pointer"
                    >
                      {lang === 'so' ? job.titleSo : job.title}
                    </button>
                    <div className="mt-1 text-sm text-slate-600">
                      {job.companyName} · {t.jobs.cities[job.city]} ·{' '}
                      <span className="font-semibold text-[#0B1F3A] tabular-nums">
                        {job.salaryDisplay}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectJob(job.id)}
                      className="min-h-[40px] px-4 py-2 bg-[#F5B700] hover:bg-[#DF9F00] text-[#0B1F3A] text-xs font-semibold rounded-xl cursor-pointer"
                    >
                      {t.jobs.applyBtn}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void toggleSavedJob(firebaseUser.uid, job.id, true)
                      }
                      className="min-h-[40px] px-3 py-2 border border-slate-200 text-slate-600 hover:text-red-700 text-xs font-medium rounded-xl cursor-pointer"
                    >
                      {t.seekerDash.withdrawBtn}
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'cv' && (
          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 max-w-2xl">
            <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
              {t.seekerDash.cvHeading}
            </h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              {t.seekerDash.cvDesc}
            </p>

            {privateContact?.hasCv && privateContact.cvFileName && (
              <div className="mt-5 p-4 rounded-xl bg-[#F5F9FF] border border-[#4189DD]/30 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <FileText
                    className="w-5 h-5 text-[#4189DD] shrink-0"
                    aria-hidden="true"
                  />
                  <div>
                    <div className="text-xs text-slate-500">
                      {t.seekerDash.cvCurrent}
                    </div>
                    <div className="text-sm font-semibold text-[#0B1F3A]">
                      {privateContact.cvFileName}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={cvBusy}
                    onClick={() => void handleDownloadOwnCv()}
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 bg-[#4189DD] hover:bg-[#2C6EC0] text-white text-xs font-semibold rounded-xl cursor-pointer"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                    <span>{t.seekerDash.cvDownloadBtn}</span>
                  </button>
                  <button
                    type="button"
                    disabled={cvBusy}
                    onClick={() => void handleDeleteCv()}
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-2 border border-slate-200 text-red-700 hover:bg-red-50 text-xs font-semibold rounded-xl cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                    <span>{t.seekerDash.cvDeleteBtn}</span>
                  </button>
                </div>
              </div>
            )}

            <div className="mt-6">
              <label className="inline-flex items-center gap-2 min-h-[46px] px-5 py-2.5 bg-[#F5B700] hover:bg-[#DF9F00] text-[#0B1F3A] text-sm font-semibold rounded-xl cursor-pointer transition-colors">
                <Upload className="w-4 h-4" aria-hidden="true" />
                <span>
                  {cvBusy ? '...' : t.seekerDash.cvUploadBtn}
                </span>
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  disabled={cvBusy}
                  onChange={handleCvUpload}
                  className="sr-only"
                />
              </label>
            </div>

            {cvMessage && (
              <p className="mt-4 text-sm text-[#15803D] bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3">
                {cvMessage}
              </p>
            )}
            {cvError && (
              <p
                role="alert"
                className="mt-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3"
              >
                {cvError}
              </p>
            )}
          </div>
        )}

        {tab === 'profile' && (
          <form
            onSubmit={handleSaveProfile}
            className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 space-y-5 max-w-3xl"
          >
            <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
              {t.seekerDash.profileHeading}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-[#0B1F3A] mb-1">
                  {t.auth.fullNameLabel} *
                </label>
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4189DD]"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#0B1F3A] mb-1">
                  {t.auth.cityLabel}
                </label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value as City)}
                  className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4189DD]"
                >
                  {CITIES.map((c) => (
                    <option key={c} value={c}>
                      {t.jobs.cities[c]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-[#0B1F3A] mb-1">
                  {t.seekerDash.experienceLabel}
                </label>
                <select
                  value={experienceLevel}
                  onChange={(e) =>
                    setExperienceLevel(e.target.value as ExperienceLevel)
                  }
                  className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4189DD]"
                >
                  {EXPERIENCE_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {t.jobs.experienceLevels[lvl]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#0B1F3A] mb-1">
                  {t.seekerDash.educationLabel}
                </label>
                <select
                  value={educationLevel}
                  onChange={(e) =>
                    setEducationLevel(e.target.value as EducationLevel)
                  }
                  className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4189DD]"
                >
                  {EDUCATION_LEVELS.map((edu) => (
                    <option key={edu} value={edu}>
                      {t.jobs.educationLevels[edu]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#0B1F3A] mb-1">
                {t.auth.headlineLabel}
              </label>
              <input
                type="text"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4189DD]"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#0B1F3A] mb-1">
                {t.seekerDash.skillsLabel}
              </label>
              <input
                type="text"
                value={skillsText}
                onChange={(e) => setSkillsText(e.target.value)}
                placeholder="React, Accounting, English, KoboToolbox"
                className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4189DD]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-semibold text-[#0B1F3A] mb-1">
                  {t.contact.emailLabel} *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4189DD]"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#0B1F3A] mb-1">
                  {t.auth.phoneLabel}
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4189DD]"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#0B1F3A] mb-1">
                  WhatsApp
                </label>
                <input
                  type="tel"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4189DD]"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#0B1F3A] mb-1">
                {t.seekerDash.bioLabel}
              </label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4189DD]"
              />
            </div>

            {/* Job Alerts */}
            <div className="pt-4 border-t border-slate-100 space-y-4">
              <h3 className="font-display text-base font-bold text-[#0B1F3A]">
                {t.seekerDash.alertsHeading}
              </h3>

              <label className="inline-flex items-center gap-2.5 text-sm font-medium text-[#0B1F3A] cursor-pointer">
                <input
                  type="checkbox"
                  checked={alertEnabled}
                  onChange={(e) => setAlertEnabled(e.target.checked)}
                  className="w-4 h-4 accent-[#4189DD]"
                />
                <span>{t.seekerDash.alertsToggle}</span>
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    {t.seekerDash.alertCityLabel}
                  </label>
                  <select
                    value={alertCity}
                    onChange={(e) => setAlertCity(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                  >
                    <option value="all">{t.jobs.allCities}</option>
                    {CITIES.map((c) => (
                      <option key={c} value={c}>
                        {t.jobs.cities[c]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    {t.seekerDash.alertCategoryLabel}
                  </label>
                  <select
                    value={alertCategory}
                    onChange={(e) => setAlertCategory(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                  >
                    <option value="all">{t.jobs.allCategories}</option>
                    {CATEGORY_LIST.map((cat) => (
                      <option key={cat} value={cat}>
                        {t.categories.names[cat]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {profileSavedMsg && (
              <p className="text-sm text-[#15803D] bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3">
                {profileSavedMsg}
              </p>
            )}
            {profileErr && (
              <p
                role="alert"
                className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3"
              >
                {profileErr}
              </p>
            )}

            <button
              type="submit"
              className="min-h-[46px] px-6 py-2.5 bg-[#F5B700] hover:bg-[#DF9F00] text-[#0B1F3A] text-sm font-semibold rounded-xl cursor-pointer"
            >
              {t.seekerDash.saveProfileBtn}
            </button>
          </form>
        )}

        {tab === 'notifications' && (
          <div className="space-y-3">
            {notifications.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
                <Bell
                  className="w-6 h-6 text-[#4189DD] mx-auto mb-2"
                  aria-hidden="true"
                />
                <p className="text-sm text-slate-600">
                  {t.seekerDash.noNotifications}
                </p>
              </div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  className={`bg-white rounded-2xl border p-4 sm:p-5 flex flex-wrap items-start justify-between gap-3 ${
                    n.read ? 'border-slate-200/80' : 'border-[#4189DD]/60 bg-[#F5F9FF]/60'
                  }`}
                >
                  <div>
                    <div className="font-semibold text-sm text-[#0B1F3A]">
                      {lang === 'so' ? n.titleSo : n.title}
                    </div>
                    <p className="mt-1 text-sm text-slate-600">
                      {lang === 'so' ? n.messageSo : n.message}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {n.jobId && (
                      <button
                        type="button"
                        onClick={() => onSelectJob(n.jobId!)}
                        className="text-xs font-semibold text-[#2C6EC0] hover:underline cursor-pointer"
                      >
                        {t.postJob.viewPostedBtn}
                      </button>
                    )}
                    {!n.read && (
                      <button
                        type="button"
                        onClick={() => void markNotificationRead(n.id)}
                        className="px-3 py-1.5 text-xs font-semibold bg-white border border-slate-200 rounded-lg text-[#0B1F3A] cursor-pointer"
                      >
                        {t.seekerDash.markRead}
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </main>
  );
}
