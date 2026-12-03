import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Check,
  Edit3,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import {
  CompanyProfile,
  JobListing,
  JobReport,
  Language,
  UserAccount,
} from '../types';
import { getCopy } from '../data/translations';
import { useAuth } from '../contexts/AuthContext';
import {
  adminModerateJob,
  adminSetUserSuspended,
  adminUpdateReportStatus,
  adminVerifyCompany,
  deleteJobListing,
  seedStarterJobsIfEmpty,
  subscribeAdminAllJobs,
  subscribeAdminApplicationsCount,
  subscribeAdminReports,
  subscribeAdminUsers,
  subscribeCompanies,
} from '../lib/marketplaceService';

interface AdminDashboardProps {
  lang: Language;
  onBack: () => void;
  onEditJob: (jobId: string) => void;
  onSelectJob: (jobId: string) => void;
}

type AdminTab = 'stats' | 'jobs' | 'companies' | 'users' | 'reports';

export function AdminDashboard({
  lang,
  onBack,
  onEditJob,
  onSelectJob,
}: AdminDashboardProps) {
  const t = getCopy(lang);
  const { firebaseUser, isAdmin } = useAuth();

  const [tab, setTab] = useState<AdminTab>('stats');
  const [jobs, setJobs] = useState<JobListing[]>([]);
  const [companies, setCompanies] = useState<CompanyProfile[]>([]);
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [reports, setReports] = useState<JobReport[]>([]);
  const [appsCount, setAppsCount] = useState(0);
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    if (!isAdmin) return;
    const u1 = subscribeAdminAllJobs(setJobs);
    const u2 = subscribeCompanies(setCompanies);
    const u3 = subscribeAdminUsers(setUsers);
    const u4 = subscribeAdminReports(setReports);
    const u5 = subscribeAdminApplicationsCount(setAppsCount);
    return () => {
      u1();
      u2();
      u3();
      u4();
      u5();
    };
  }, [isAdmin]);

  if (!isAdmin || !firebaseUser) {
    return (
      <main className="bg-[#F8FAFC] min-h-[70vh] py-12">
        <div className="max-w-xl mx-auto px-4 text-center bg-white rounded-2xl border border-slate-200 p-8">
          <p className="text-sm text-slate-600">Admin access required.</p>
          <button
            type="button"
            onClick={onBack}
            className="mt-4 min-h-[44px] px-5 py-2.5 bg-[#4189DD] text-white text-sm font-semibold rounded-xl cursor-pointer"
          >
            {t.details.backToJobs}
          </button>
        </div>
      </main>
    );
  }

  const openReportsCount = reports.filter((r) => r.status === 'open').length;

  const handleSeedStarter = async () => {
    const seeded = await seedStarterJobsIfEmpty(firebaseUser.uid);
    setStatusMsg(
      seeded > 0
        ? `Loaded ${seeded} starter Somalia jobs into Firestore.`
        : 'Jobs collection already contains listings.'
    );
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
              {t.adminDash.title}
            </h1>
            <p className="mt-1 text-sm text-slate-600">{t.adminDash.subtitle}</p>
          </div>

          {jobs.length === 0 && (
            <button
              type="button"
              onClick={() => void handleSeedStarter()}
              className="min-h-[44px] px-5 py-2.5 bg-[#F5B700] hover:bg-[#DF9F00] text-[#0B1F3A] text-sm font-semibold rounded-xl cursor-pointer"
            >
              {t.adminDash.seedBtn}
            </button>
          )}
        </div>

        {statusMsg && (
          <p className="mb-4 text-sm text-[#15803D] bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3">
            {statusMsg}
          </p>
        )}

        {/* Tab Navigation */}
        <div
          role="tablist"
          className="flex flex-wrap gap-2 mb-6 bg-white p-1.5 rounded-2xl border border-slate-200/90"
        >
          {(
            [
              ['stats', t.adminDash.tabs.stats],
              ['jobs', `${t.adminDash.tabs.jobs} (${jobs.length})`],
              ['companies', `${t.adminDash.tabs.companies} (${companies.length})`],
              ['users', `${t.adminDash.tabs.users} (${users.length})`],
              ['reports', `${t.adminDash.tabs.reports} (${openReportsCount})`],
            ] as [AdminTab, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`px-4 py-2 min-h-[40px] text-xs sm:text-sm font-semibold rounded-xl transition-colors whitespace-nowrap cursor-pointer ${
                tab === id
                  ? 'bg-[#0B1F3A] text-white'
                  : 'text-slate-600 hover:text-[#0B1F3A] hover:bg-slate-50'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === 'stats' && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {[
              [users.length, t.adminDash.statsUsers],
              [companies.length, t.adminDash.statsCompanies],
              [jobs.length, t.adminDash.statsJobs],
              [appsCount, t.adminDash.statsApps],
              [openReportsCount, t.adminDash.statsReports],
            ].map(([val, label]) => (
              <div
                key={String(label)}
                className="bg-white rounded-2xl border border-slate-200/90 p-5"
              >
                <div className="font-display text-2xl sm:text-3xl font-bold text-[#4189DD] tabular-nums">
                  {val}
                </div>
                <div className="mt-1 text-xs sm:text-sm font-medium text-slate-600">
                  {label}
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'jobs' && (
          <div className="space-y-3">
            {jobs.map((job) => (
              <div
                key={job.id}
                className="bg-white rounded-2xl border border-slate-200/90 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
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
                    <span>{job.companyName}</span>
                    <span aria-hidden="true">·</span>
                    <span>{t.jobs.cities[job.city]}</span>
                    {job.featured && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-[#B45309]">
                          {t.jobs.featuredLabel}
                        </span>
                      </>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectJob(job.id)}
                    className="mt-1 font-display text-base font-bold text-[#0B1F3A] hover:text-[#2C6EC0] text-left cursor-pointer"
                  >
                    {lang === 'so' ? job.titleSo : job.title}
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {job.approvalStatus !== 'approved' && (
                    <button
                      type="button"
                      onClick={() =>
                        void adminModerateJob(job.id, {
                          approvalStatus: 'approved',
                        })
                      }
                      className="inline-flex items-center gap-1 min-h-[38px] px-3 py-1.5 bg-[#15803D] text-white text-xs font-semibold rounded-lg cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t.adminDash.approveBtn}</span>
                    </button>
                  )}
                  {job.approvalStatus !== 'rejected' && (
                    <button
                      type="button"
                      onClick={() =>
                        void adminModerateJob(job.id, {
                          approvalStatus: 'rejected',
                        })
                      }
                      className="inline-flex items-center gap-1 min-h-[38px] px-3 py-1.5 border border-slate-200 text-red-700 text-xs font-semibold rounded-lg cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t.adminDash.rejectBtn}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      void adminModerateJob(job.id, { featured: !job.featured })
                    }
                    className="inline-flex items-center gap-1 min-h-[38px] px-3 py-1.5 border border-slate-200 text-[#0B1F3A] text-xs font-semibold rounded-lg cursor-pointer"
                  >
                    <Star className="w-3.5 h-3.5 text-[#F5B700]" aria-hidden="true" />
                    <span>
                      {job.featured
                        ? t.adminDash.unfeatureBtn
                        : t.adminDash.featureBtn}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onEditJob(job.id)}
                    className="inline-flex items-center gap-1 min-h-[38px] px-3 py-1.5 border border-slate-200 text-[#0B1F3A] text-xs font-semibold rounded-lg cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.employerDash.editBtn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void deleteJobListing(job.id)}
                    className="inline-flex items-center gap-1 min-h-[38px] px-3 py-1.5 border border-slate-200 text-red-700 text-xs font-semibold rounded-lg cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.employerDash.deleteBtn}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'companies' && (
          <div className="space-y-3">
            {companies.map((c) => (
              <div
                key={c.ownerId}
                className="bg-white rounded-2xl border border-slate-200/90 p-5 flex flex-wrap items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3">
                  {c.logoDataUrl ? (
                    <img
                      src={c.logoDataUrl}
                      alt={c.name}
                      referrerPolicy="no-referrer"
                      className="w-11 h-11 rounded-xl object-cover border border-slate-200"
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-xl bg-[#EAF3FD] text-[#2C6EC0] font-bold text-sm flex items-center justify-center">
                      {c.name.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div>
                    <div className="font-display font-bold text-[#0B1F3A] flex items-center gap-1.5">
                      <span>{c.name}</span>
                      {c.verified && (
                        <BadgeCheck
                          className="w-4 h-4 text-[#4189DD]"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                    <div className="text-xs text-slate-500">
                      {t.jobs.cities[c.city]}
                      {c.industry && ` · ${c.industry}`}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => void adminVerifyCompany(c.ownerId, !c.verified)}
                  className={`min-h-[40px] px-4 py-2 text-xs font-semibold rounded-xl cursor-pointer ${
                    c.verified
                      ? 'border border-slate-200 text-slate-700'
                      : 'bg-[#4189DD] hover:bg-[#2C6EC0] text-white'
                  }`}
                >
                  {c.verified ? t.adminDash.unverifyBtn : t.adminDash.verifyBtn}
                </button>
              </div>
            ))}
          </div>
        )}

        {tab === 'users' && (
          <div className="space-y-3">
            {users.map((u) => (
              <div
                key={u.uid}
                className="bg-white rounded-2xl border border-slate-200/90 p-5 flex flex-wrap items-center justify-between gap-4"
              >
                <div>
                  <div className="font-semibold text-sm text-[#0B1F3A]">
                    {u.displayName}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {u.accountType === 'employer'
                      ? t.auth.roleEmployer
                      : t.auth.roleSeeker}{' '}
                    · {t.jobs.cities[u.city]} ·{' '}
                    <span
                      className={
                        u.isSuspended ? 'text-red-700 font-semibold' : 'text-[#15803D]'
                      }
                    >
                      {u.isSuspended ? 'Suspended' : 'Active'}
                    </span>
                  </div>
                </div>

                {u.uid !== firebaseUser.uid && (
                  <button
                    type="button"
                    onClick={() =>
                      void adminSetUserSuspended(u.uid, !u.isSuspended)
                    }
                    className={`min-h-[38px] px-3.5 py-1.5 text-xs font-semibold rounded-xl cursor-pointer ${
                      u.isSuspended
                        ? 'bg-[#15803D] text-white'
                        : 'border border-slate-200 text-red-700'
                    }`}
                  >
                    {u.isSuspended
                      ? t.adminDash.unsuspendBtn
                      : t.adminDash.suspendBtn}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {tab === 'reports' && (
          <div className="space-y-3">
            {reports.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
                <p className="text-sm text-slate-600">{t.adminDash.noReports}</p>
              </div>
            ) : (
              reports.map((rep) => (
                <div
                  key={rep.id}
                  className="bg-white rounded-2xl border border-slate-200/90 p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="text-xs font-semibold text-red-700">
                        {t.details.reportReasons[rep.reason]} · {rep.status}
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelectJob(rep.jobId)}
                        className="font-display font-bold text-base text-[#0B1F3A] hover:text-[#2C6EC0] mt-0.5 cursor-pointer"
                      >
                        {rep.jobTitle} ({rep.companyName})
                      </button>
                    </div>
                  </div>
                  <p className="text-sm text-slate-700 bg-slate-50 rounded-xl p-3">
                    {rep.details}
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        void adminUpdateReportStatus(rep.id, 'resolved')
                      }
                      className="min-h-[38px] px-3 py-1.5 bg-[#15803D] text-white text-xs font-semibold rounded-lg cursor-pointer"
                    >
                      {t.adminDash.resolveReportBtn}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void adminUpdateReportStatus(rep.id, 'dismissed')
                      }
                      className="min-h-[38px] px-3 py-1.5 border border-slate-200 text-slate-700 text-xs font-semibold rounded-lg cursor-pointer"
                    >
                      {t.adminDash.dismissReportBtn}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        void deleteJobListing(rep.jobId);
                        void adminUpdateReportStatus(rep.id, 'resolved');
                      }}
                      className="min-h-[38px] px-3 py-1.5 border border-red-200 bg-red-50 text-red-700 text-xs font-semibold rounded-lg cursor-pointer"
                    >
                      {t.adminDash.removeJobBtn}
                    </button>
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
