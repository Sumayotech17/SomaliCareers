import { ChangeEvent, FormEvent, useEffect, useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Bell,
  CheckCircle2,
  Download,
  Edit3,
  Plus,
  Trash2,
  Upload,
  XCircle,
} from 'lucide-react';
import { City, JobApplication, JobListing, Language } from '../types';
import { CITIES, getCopy } from '../data/translations';
import { useAuth } from '../contexts/AuthContext';
import {
  compressLogoToDataUrl,
  deleteJobListing,
  downloadProtectedCv,
  fetchProtectedCv,
  isJobExpired,
  markNotificationRead,
  saveCompanyProfile,
  subscribeEmployerApplications,
  subscribeEmployerJobs,
  updateApplicationStatus,
} from '../lib/marketplaceService';

interface EmployerDashboardProps {
  lang: Language;
  onBack: () => void;
  onPostJob: () => void;
  onEditJob: (jobId: string) => void;
  onSelectJob: (jobId: string) => void;
}

type EmployerTab = 'jobs' | 'applicants' | 'company' | 'notifications';

export function EmployerDashboard({
  lang,
  onBack,
  onPostJob,
  onEditJob,
  onSelectJob,
}: EmployerDashboardProps) {
  const t = getCopy(lang);
  const {
    firebaseUser,
    companyProfile,
    notifications,
    unreadNotificationsCount,
  } = useAuth();

  const [tab, setTab] = useState<EmployerTab>('jobs');
  const [myJobs, setMyJobs] = useState<JobListing[]>([]);
  const [applicants, setApplicants] = useState<JobApplication[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState('');

  // Company profile form
  const [companyName, setCompanyName] = useState('');
  const [city, setCity] = useState<City>('Mogadishu');
  const [industry, setIndustry] = useState('');
  const [website, setWebsite] = useState('');
  const [description, setDescription] = useState('');
  const [logoDataUrl, setLogoDataUrl] = useState('');
  const [companySavedMsg, setCompanySavedMsg] = useState('');

  useEffect(() => {
    if (!firebaseUser) return;
    const u1 = subscribeEmployerJobs(firebaseUser.uid, setMyJobs);
    const u2 = subscribeEmployerApplications(firebaseUser.uid, setApplicants);
    return () => {
      u1();
      u2();
    };
  }, [firebaseUser]);

  useEffect(() => {
    if (companyProfile) {
      setCompanyName(companyProfile.name || '');
      setCity(companyProfile.city || 'Mogadishu');
      setIndustry(companyProfile.industry || '');
      setWebsite(companyProfile.website || '');
      setDescription(companyProfile.description || '');
      setLogoDataUrl(companyProfile.logoDataUrl || '');
    }
  }, [companyProfile]);

  if (!firebaseUser) return null;

  const shortlistedCount = applicants.filter(
    (a) => a.status === 'shortlisted'
  ).length;

  const handleLogoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setActionError('');
    try {
      const compressed = await compressLogoToDataUrl(file);
      setLogoDataUrl(compressed);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Unable to process logo.'
      );
    } finally {
      e.target.value = '';
    }
  };

  const handleSaveCompany = async (e: FormEvent) => {
    e.preventDefault();
    setCompanySavedMsg('');
    setActionError('');
    if (companyName.trim().length < 2) {
      setActionError(t.postJob.errorRequired);
      return;
    }
    try {
      await saveCompanyProfile(firebaseUser.uid, {
        name: companyName,
        city,
        industry,
        website,
        description,
        logoDataUrl,
      });
      setCompanySavedMsg(t.employerDash.companySaved);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Failed to save company profile.'
      );
    }
  };

  const handleDownloadApplicantCv = async (app: JobApplication) => {
    setBusyId(app.id);
    setActionError('');
    try {
      const cv = await fetchProtectedCv(app.seekerId);
      if (!cv) {
        setActionError('Applicant CV could not be found.');
        return;
      }
      downloadProtectedCv(cv);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Unable to download applicant CV.'
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleApplicantDecision = async (
    app: JobApplication,
    status: 'shortlisted' | 'rejected'
  ) => {
    setBusyId(app.id);
    setActionError('');
    try {
      await updateApplicationStatus({ application: app, status });
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Failed to update status.'
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <main className="bg-[#F8FAFC] min-h-[80vh] py-8 sm:py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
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
              {t.employerDash.title}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              {t.employerDash.subtitle}
            </p>
            <div className="mt-2 flex items-center gap-2 text-xs font-semibold">
              <span className="text-slate-500">
                {t.employerDash.verificationStatus}
              </span>
              {companyProfile?.verified ? (
                <span className="inline-flex items-center gap-1 text-[#15803D]">
                  <BadgeCheck className="w-4 h-4" aria-hidden="true" />
                  <span>{t.employerDash.verifiedYes}</span>
                </span>
              ) : (
                <span className="text-[#2C6EC0]">
                  {t.employerDash.verifiedPending}
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onPostJob}
            className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 bg-[#F5B700] hover:bg-[#DF9F00] text-[#0B1F3A] text-sm font-semibold rounded-xl cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>{t.employerDash.postNewBtn}</span>
          </button>
        </div>

        {/* Metrics */}
        <div className="grid grid-cols-3 gap-3 sm:gap-5 mb-6">
          <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5">
            <div className="font-display text-2xl font-bold text-[#4189DD] tabular-nums">
              {myJobs.length}
            </div>
            <div className="text-xs sm:text-sm font-medium text-slate-600 mt-0.5">
              {t.employerDash.statsActiveJobs}
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5">
            <div className="font-display text-2xl font-bold text-[#0B1F3A] tabular-nums">
              {applicants.length}
            </div>
            <div className="text-xs sm:text-sm font-medium text-slate-600 mt-0.5">
              {t.employerDash.statsApplicants}
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5">
            <div className="font-display text-2xl font-bold text-[#15803D] tabular-nums">
              {shortlistedCount}
            </div>
            <div className="text-xs sm:text-sm font-medium text-slate-600 mt-0.5">
              {t.employerDash.statsShortlisted}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div
          role="tablist"
          className="flex flex-wrap gap-2 mb-6 bg-white p-1.5 rounded-2xl border border-slate-200/90"
        >
          {(
            [
              ['jobs', t.employerDash.tabs.jobs],
              ['applicants', `${t.employerDash.tabs.applicants} (${applicants.length})`],
              ['company', t.employerDash.tabs.company],
              [
                'notifications',
                `${t.employerDash.tabs.notifications}${
                  unreadNotificationsCount > 0
                    ? ` (${unreadNotificationsCount})`
                    : ''
                }`,
              ],
            ] as [EmployerTab, string][]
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

        {actionError && (
          <p
            role="alert"
            className="mb-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3"
          >
            {actionError}
          </p>
        )}

        {tab === 'jobs' && (
          <div className="space-y-4">
            {myJobs.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
                <p className="text-sm text-slate-600">{t.employerDash.noJobs}</p>
                <button
                  type="button"
                  onClick={onPostJob}
                  className="mt-4 min-h-[44px] px-5 py-2.5 bg-[#F5B700] hover:bg-[#DF9F00] text-[#0B1F3A] text-sm font-semibold rounded-xl cursor-pointer"
                >
                  {t.employerDash.postNewBtn}
                </button>
              </div>
            ) : (
              myJobs.map((job) => {
                const expired = isJobExpired(job.deadline);
                const appCount = applicants.filter(
                  (a) => a.jobId === job.id
                ).length;
                return (
                  <div
                    key={job.id}
                    className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500">
                        <span
                          className={`font-semibold ${
                            job.approvalStatus === 'approved'
                              ? 'text-[#15803D]'
                              : job.approvalStatus === 'rejected'
                              ? 'text-red-700'
                              : 'text-[#2C6EC0]'
                          }`}
                        >
                          {t.employerDash.approvalLabels[job.approvalStatus]}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{t.jobs.cities[job.city]}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {t.details.deadline}: {job.deadline}
                          {expired ? ` (${t.jobs.expiredLabel})` : ''}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums font-medium text-[#0B1F3A]">
                          {appCount} {t.employerDash.tabs.applicants}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelectJob(job.id)}
                        className="mt-1.5 font-display text-base sm:text-lg font-bold text-[#0B1F3A] hover:text-[#2C6EC0] text-left cursor-pointer"
                      >
                        {lang === 'so' ? job.titleSo : job.title}
                      </button>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onEditJob(job.id)}
                        className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 border border-slate-200 hover:border-[#4189DD] text-[#0B1F3A] text-xs font-semibold rounded-xl cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{t.employerDash.editBtn}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void deleteJobListing(job.id)}
                        className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 border border-slate-200 hover:bg-red-50 text-red-700 text-xs font-semibold rounded-xl cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{t.employerDash.deleteBtn}</span>
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {tab === 'applicants' && (
          <div className="space-y-4">
            {applicants.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
                <p className="text-sm text-slate-600">
                  {t.employerDash.noApplicants}
                </p>
              </div>
            ) : (
              applicants.map((app) => (
                <div
                  key={app.id}
                  className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="text-xs font-semibold text-[#2C6EC0]">
                        {app.jobTitle}
                      </div>
                      <h3 className="font-display text-base sm:text-lg font-bold text-[#0B1F3A] mt-0.5">
                        {app.seekerName}
                      </h3>
                      <div className="text-xs sm:text-sm text-slate-600 mt-0.5">
                        {app.seekerEmail}
                        {app.seekerPhone && ` · ${app.seekerPhone}`}
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                        app.status === 'shortlisted'
                          ? 'text-[#15803D]'
                          : app.status === 'rejected'
                          ? 'text-red-700'
                          : 'text-[#2C6EC0]'
                      }`}
                    >
                      {t.seekerDash.statusLabels[app.status]}
                    </span>
                  </div>

                  {app.coverNote && (
                    <p className="text-sm text-slate-700 bg-slate-50 rounded-xl p-3.5 leading-relaxed">
                      {app.coverNote}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                    {app.hasCv ? (
                      <button
                        type="button"
                        disabled={busyId === app.id}
                        onClick={() => void handleDownloadApplicantCv(app)}
                        className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 bg-[#4189DD] hover:bg-[#2C6EC0] text-white text-xs font-semibold rounded-xl cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{t.employerDash.downloadCvBtn}</span>
                      </button>
                    ) : (
                      <span className="text-xs text-slate-500">
                        {t.employerDash.noCvAttached}
                      </span>
                    )}

                    {app.status !== 'rejected' && (
                      <>
                        {app.status !== 'shortlisted' && (
                          <button
                            type="button"
                            disabled={busyId === app.id}
                            onClick={() =>
                              void handleApplicantDecision(app, 'shortlisted')
                            }
                            className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 bg-[#15803D] hover:bg-[#166534] text-white text-xs font-semibold rounded-xl cursor-pointer"
                          >
                            <CheckCircle2
                              className="w-3.5 h-3.5"
                              aria-hidden="true"
                            />
                            <span>{t.employerDash.shortlistBtn}</span>
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={busyId === app.id}
                          onClick={() =>
                            void handleApplicantDecision(app, 'rejected')
                          }
                          className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 border border-slate-200 hover:bg-red-50 text-red-700 text-xs font-semibold rounded-xl cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t.employerDash.rejectBtn}</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'company' && (
          <form
            onSubmit={handleSaveCompany}
            className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 space-y-5 max-w-2xl"
          >
            <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
              {t.employerDash.companyHeading}
            </h2>

            {/* Logo Upload */}
            <div className="flex flex-wrap items-center gap-4">
              {logoDataUrl ? (
                <img
                  src={logoDataUrl}
                  alt={companyName || 'Company logo'}
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 rounded-2xl object-cover border border-slate-200 bg-slate-50"
                />
              ) : (
                <div className="w-16 h-16 rounded-2xl bg-[#EAF3FD] text-[#2C6EC0] font-display font-bold text-xl flex items-center justify-center">
                  {(companyName || 'SC').slice(0, 2).toUpperCase()}
                </div>
              )}

              <div>
                <div className="text-xs font-semibold text-slate-600 mb-1.5">
                  {t.employerDash.companyLogoLabel}
                </div>
                <label className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 border border-slate-200 hover:border-[#4189DD] text-[#0B1F3A] text-xs font-semibold rounded-xl cursor-pointer">
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.seekerDash.cvUploadBtn.replace('PDF CV', 'Logo')}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleLogoUpload}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-[#0B1F3A] mb-1">
                  {t.auth.companyNameLabel} *
                </label>
                <input
                  type="text"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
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
                  className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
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
                  {t.employerDash.companyIndustryLabel}
                </label>
                <input
                  type="text"
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  placeholder="e.g. Telecommunications, NGO, Banking"
                  className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4189DD]"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#0B1F3A] mb-1">
                  {t.employerDash.companyWebsiteLabel}
                </label>
                <input
                  type="url"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder="https://"
                  className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4189DD]"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#0B1F3A] mb-1">
                {t.employerDash.companyDescLabel}
              </label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4189DD]"
              />
            </div>

            {companySavedMsg && (
              <p className="text-sm text-[#15803D] bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3">
                {companySavedMsg}
              </p>
            )}

            <button
              type="submit"
              className="min-h-[46px] px-6 py-2.5 bg-[#F5B700] hover:bg-[#DF9F00] text-[#0B1F3A] text-sm font-semibold rounded-xl cursor-pointer"
            >
              {t.employerDash.saveCompanyBtn}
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
              ))
            )}
          </div>
        )}
      </div>
    </main>
  );
}
