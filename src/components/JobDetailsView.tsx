import { FormEvent, useEffect, useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Bookmark,
  Check,
  CheckCircle2,
  Copy,
  Flag,
  Mail,
  MapPin,
  MessageCircle,
  Share2,
} from 'lucide-react';
import { doc, getDoc } from 'firebase/firestore';
import { JobListing, Language, ReportReason } from '../types';
import { REPORT_REASONS, getCopy } from '../data/translations';
import {
  SITE_CONTACT,
  buildMailtoUrl,
  buildWhatsAppChatUrl,
} from '../config/contact';
import { buildWhatsAppShareUrl, JobCard } from './JobCard';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../lib/firebase';
import {
  isJobExpired,
  submitJobApplication,
  submitJobReport,
} from '../lib/marketplaceService';

interface JobDetailsViewProps {
  job: JobListing;
  relatedJobs: JobListing[];
  lang: Language;
  isSaved: boolean;
  savedJobIds: Set<string>;
  onChangeLang: (lang: Language) => void;
  onBack: () => void;
  onToggleSave: (jobId: string) => void;
  onSelectJob: (jobId: string) => void;
  onOpenAuth: () => void;
  onOpenDashboard: () => void;
}

export function JobDetailsView({
  job,
  relatedJobs,
  lang,
  isSaved,
  savedJobIds,
  onChangeLang,
  onBack,
  onToggleSave,
  onSelectJob,
  onOpenAuth,
  onOpenDashboard,
}: JobDetailsViewProps) {
  const [copied, setCopied] = useState(false);
  const [alreadyApplied, setAlreadyApplied] = useState(false);
  const [coverNote, setCoverNote] = useState('');
  const [applying, setApplying] = useState(false);
  const [applyError, setApplyError] = useState('');

  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState<ReportReason>('fake');
  const [reportDetails, setReportDetails] = useState('');
  const [reportSent, setReportSent] = useState(false);
  const [reportErr, setReportErr] = useState('');

  const t = getCopy(lang);
  const { firebaseUser, userAccount, privateContact } = useAuth();

  useEffect(() => {
    setAlreadyApplied(false);
    setApplyError('');
    setCoverNote('');
    setReportOpen(false);
    setReportSent(false);
    setReportErr('');
    if (!firebaseUser) return;
    const appId = `${job.id}_${firebaseUser.uid}`;
    getDoc(doc(db, 'applications', appId))
      .then((snap) => setAlreadyApplied(snap.exists()))
      .catch(() => setAlreadyApplied(false));
  }, [job.id, firebaseUser]);

  const title = lang === 'so' ? job.titleSo : job.title;
  const description = lang === 'so' ? job.descriptionSo : job.description;
  const requirements = lang === 'so' ? job.requirementsSo : job.requirements;
  const howToApply = lang === 'so' ? job.howToApplySo : job.howToApply;
  const posted = lang === 'so' ? job.postedDateSo : job.postedDate;
  const categoryName = t.categories.names[job.category];
  const jobTypeName = t.jobs.types[job.jobType];
  const workModeName = t.jobs.workModes[job.workMode];
  const experienceName = t.jobs.experienceLevels[job.experienceLevel];
  const educationName = t.jobs.educationLevels[job.educationLevel];
  const cityName = t.jobs.cities[job.city];
  const expired = isJobExpired(job.deadline);

  const whatsappNumber = job.whatsapp?.trim() || SITE_CONTACT.whatsappNumber;
  const contactEmail = job.email?.trim() || SITE_CONTACT.email;

  const whatsappApplyMessage =
    lang === 'so'
      ? `Salaan ${job.companyName}, waxaan ka arkay shaqada "${title}" bogga SomaliCareers waxaana jeclaan lahaa inaan codsado.`
      : `Hello ${job.companyName}, I saw the "${title}" position on SomaliCareers and would like to apply.`;
  const whatsappApplyUrl = buildWhatsAppChatUrl(
    whatsappApplyMessage,
    whatsappNumber
  );

  const emailSubject = `Application: ${job.title} — SomaliCareers`;
  const emailBody = `Hello ${job.companyName} Hiring Team,\n\nI am writing to apply for the ${job.title} position (${job.city}) listed on SomaliCareers.\n\nBest regards,`;
  const mailtoUrl = buildMailtoUrl(emailSubject, emailBody, contactEmail);

  const handleCopyLink = async () => {
    try {
      const url = `${window.location.origin}${window.location.pathname}#job-${job.id}`;
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleOnlineApply = async (e: FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || !userAccount) {
      onOpenAuth();
      return;
    }
    setApplyError('');
    setApplying(true);
    try {
      await submitJobApplication({
        job,
        seekerId: firebaseUser.uid,
        seekerName: userAccount.displayName,
        seekerEmail: privateContact?.email || firebaseUser.email || '',
        seekerPhone: privateContact?.whatsapp || privateContact?.phone || '',
        coverNote,
        hasCv: Boolean(privateContact?.hasCv),
        cvFileName: privateContact?.cvFileName || '',
      });
      setAlreadyApplied(true);
    } catch (err) {
      setApplyError(
        err instanceof Error ? err.message : 'Unable to submit application.'
      );
    } finally {
      setApplying(false);
    }
  };

  const handleReportSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) {
      onOpenAuth();
      return;
    }
    setReportErr('');
    if (reportDetails.trim().length < 5) {
      setReportErr(t.postJob.errorRequired);
      return;
    }
    try {
      await submitJobReport({
        job,
        reporterId: firebaseUser.uid,
        reason: reportReason,
        details: reportDetails,
      });
      setReportSent(true);
      setReportDetails('');
    } catch (err) {
      setReportErr(
        err instanceof Error ? err.message : 'Unable to submit report.'
      );
    }
  };

  return (
    <main className="bg-[#F8FAFC] min-h-[75vh] py-8 sm:py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-10">
        <div>
          {/* Top Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-2 min-h-[44px] px-3 -ml-3 text-sm font-semibold text-[#2C6EC0] hover:text-[#0B1F3A] rounded-lg transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>{t.details.backToJobs}</span>
            </button>

            <div
              role="group"
              aria-label="Language toggle"
              className="inline-flex items-center p-1 bg-white border border-slate-200 rounded-lg"
            >
              <button
                type="button"
                onClick={() => onChangeLang('en')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  lang === 'en'
                    ? 'bg-[#4189DD] text-white'
                    : 'text-slate-600 hover:text-[#0B1F3A]'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => onChangeLang('so')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  lang === 'so'
                    ? 'bg-[#4189DD] text-white'
                    : 'text-slate-600 hover:text-[#0B1F3A]'
                }`}
              >
                Af-Soomaali
              </button>
            </div>
          </div>

          {/* Main Details Card */}
          <article className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 lg:p-10">
            {/* Header Metadata */}
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-slate-500">
              <span className="font-semibold text-[#2C6EC0]">{categoryName}</span>
              <span aria-hidden="true">·</span>
              <span>{jobTypeName}</span>
              <span aria-hidden="true">·</span>
              <span>{workModeName}</span>
              <span aria-hidden="true">·</span>
              <span>
                {t.details.posted}: {posted}
              </span>
              {expired && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-red-700">
                    {t.jobs.expiredLabel}
                  </span>
                </>
              )}
            </div>

            <h1 className="mt-3 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1F3A] [text-wrap:balance]">
              {title}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-base text-slate-700">
              {job.companyLogo && (
                <img
                  src={job.companyLogo}
                  alt={job.companyName}
                  referrerPolicy="no-referrer"
                  className="w-8 h-8 rounded-lg object-cover border border-slate-200"
                />
              )}
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#0B1F3A]">
                <span>{job.companyName}</span>
                {job.companyVerified && (
                  <BadgeCheck
                    className="w-4 h-4 text-[#4189DD]"
                    aria-label={t.jobs.verifiedCompany}
                  />
                )}
              </span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#4189DD]" aria-hidden="true" />
                <span>{cityName}</span>
              </span>
            </div>

            {/* Summary Metrics Grid */}
            <dl className="mt-7 pt-6 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-3 gap-5">
              <div>
                <dt className="text-xs font-medium text-slate-500">{t.details.salary}</dt>
                <dd className="mt-1 text-base font-bold text-[#0B1F3A] tabular-nums">
                  {job.salaryDisplay}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500">{t.details.location}</dt>
                <dd className="mt-1 text-base font-semibold text-[#0B1F3A]">{cityName}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500">{t.details.deadline}</dt>
                <dd className="mt-1 text-base font-semibold text-[#0B1F3A] tabular-nums">
                  {job.deadline}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500">{t.details.workMode}</dt>
                <dd className="mt-1 text-sm font-semibold text-[#0B1F3A]">{workModeName}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500">{t.details.experience}</dt>
                <dd className="mt-1 text-sm font-semibold text-[#0B1F3A]">{experienceName}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500">{t.details.education}</dt>
                <dd className="mt-1 text-sm font-semibold text-[#0B1F3A]">{educationName}</dd>
              </div>
            </dl>

            {/* Primary Apply & Share Actions */}
            <div className="mt-7 pt-6 border-t border-slate-100 flex flex-wrap items-center gap-3">
              <a
                href={whatsappApplyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold rounded-xl transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>{t.details.applyWhatsapp}</span>
              </a>

              <a
                href={mailtoUrl}
                className="inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 bg-[#F5B700] hover:bg-[#DF9F00] text-[#0B1F3A] text-sm font-semibold rounded-xl transition-colors whitespace-nowrap"
              >
                <Mail className="w-4 h-4" aria-hidden="true" />
                <span>{t.details.applyEmail}</span>
              </a>

              <button
                type="button"
                onClick={() => onToggleSave(job.id)}
                className={`inline-flex items-center justify-center gap-2 min-h-[46px] px-4 py-2.5 border text-sm font-medium rounded-xl transition-colors whitespace-nowrap cursor-pointer ${
                  isSaved
                    ? 'bg-[#EAF3FD] border-[#4189DD] text-[#2C6EC0]'
                    : 'bg-white border-slate-200 hover:border-[#4189DD] text-[#0B1F3A]'
                }`}
              >
                <Bookmark
                  className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`}
                  aria-hidden="true"
                />
                <span>{isSaved ? t.jobs.savedBtn : t.jobs.saveBtn}</span>
              </button>

              <a
                href={buildWhatsAppShareUrl(job, lang)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 min-h-[46px] px-4 py-2.5 bg-white border border-slate-200 hover:border-[#4189DD] text-[#0B1F3A] text-sm font-medium rounded-xl transition-colors whitespace-nowrap"
              >
                <Share2 className="w-4 h-4 text-[#4189DD]" aria-hidden="true" />
                <span>{t.details.shareWhatsapp}</span>
              </a>

              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center justify-center gap-2 min-h-[46px] px-4 py-2.5 bg-white border border-slate-200 hover:border-slate-300 text-slate-700 text-sm font-medium rounded-xl transition-colors whitespace-nowrap cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
                    <span className="text-[#15803D]">{t.details.copied}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" aria-hidden="true" />
                    <span>{t.details.copyLink}</span>
                  </>
                )}
              </button>
            </div>

            {/* In-App Direct Application with Protected PDF CV */}
            <section className="mt-8 bg-[#F8FAFC] rounded-2xl border border-slate-200/90 p-5 sm:p-6">
              <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
                {t.details.applyOnlineHeading}
              </h2>

              {!firebaseUser || !userAccount ? (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm text-slate-600">
                    {t.auth.subtitle}
                  </p>
                  <button
                    type="button"
                    onClick={onOpenAuth}
                    className="min-h-[44px] px-5 py-2.5 bg-[#4189DD] hover:bg-[#2C6EC0] text-white text-sm font-semibold rounded-xl cursor-pointer"
                  >
                    {t.nav.signIn}
                  </button>
                </div>
              ) : alreadyApplied ? (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 bg-emerald-50 border border-emerald-200 rounded-xl p-4">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#15803D]">
                    <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                    <span>{t.details.alreadyApplied}</span>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenDashboard}
                    className="text-xs font-semibold text-[#2C6EC0] hover:underline cursor-pointer"
                  >
                    {t.details.viewMyApplications}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleOnlineApply} className="mt-4 space-y-4">
                  {privateContact?.hasCv ? (
                    <div className="text-xs sm:text-sm text-[#15803D] bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2.5">
                      {t.details.attachCvNote}{' '}
                      <strong className="font-semibold">
                        {privateContact.cvFileName}
                      </strong>
                    </div>
                  ) : (
                    <div className="text-xs sm:text-sm text-slate-600 bg-white border border-slate-200 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
                      <span>{t.details.noCvWarning}</span>
                      <button
                        type="button"
                        onClick={onOpenDashboard}
                        className="font-semibold text-[#2C6EC0] hover:underline cursor-pointer"
                      >
                        {t.details.uploadCvLink}
                      </button>
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="apply-cover"
                      className="block text-sm font-semibold text-[#0B1F3A] mb-1.5"
                    >
                      {t.details.coverNoteLabel}
                    </label>
                    <textarea
                      id="apply-cover"
                      rows={3}
                      value={coverNote}
                      onChange={(e) => setCoverNote(e.target.value)}
                      placeholder={t.details.coverNotePlaceholder}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4189DD]"
                    />
                  </div>

                  {applyError && (
                    <p
                      role="alert"
                      className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-2.5"
                    >
                      {applyError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={applying || expired}
                    className="min-h-[46px] px-6 py-2.5 bg-[#0B1F3A] hover:bg-[#173359] disabled:opacity-50 text-white text-sm font-semibold rounded-xl cursor-pointer"
                  >
                    {t.details.applyOnlineBtn}
                  </button>
                </form>
              )}
            </section>

            {/* Role Description & Requirements */}
            <div className="mt-9 pt-7 border-t border-slate-100 space-y-8">
              <section>
                <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
                  {t.details.overviewHeading}
                </h2>
                <p className="mt-3 text-sm sm:text-base text-slate-700 leading-relaxed max-w-prose">
                  {description}
                </p>
              </section>

              <section>
                <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
                  {t.details.requirementsHeading}
                </h2>
                <ul className="mt-3 space-y-2.5 list-disc pl-5 text-sm sm:text-base text-slate-700 leading-relaxed max-w-prose">
                  {requirements.map((req) => (
                    <li key={req}>{req}</li>
                  ))}
                </ul>
              </section>

              <section className="bg-[#F5F9FF] rounded-2xl border border-[#4189DD]/20 p-5 sm:p-6">
                <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
                  {t.details.howToApplyHeading}
                </h2>
                <p className="mt-2 text-sm sm:text-base text-slate-700 leading-relaxed">
                  {howToApply}
                </p>
                <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm text-[#0B1F3A]">
                  <span>
                    <strong className="font-semibold">WhatsApp:</strong>{' '}
                    <a
                      href={whatsappApplyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#2C6EC0] hover:underline tabular-nums"
                    >
                      {whatsappNumber}
                    </a>
                  </span>
                  <span>
                    <strong className="font-semibold">Email:</strong>{' '}
                    <a
                      href={mailtoUrl}
                      className="text-[#2C6EC0] hover:underline"
                    >
                      {contactEmail}
                    </a>
                  </span>
                </div>
                <p className="mt-3 text-xs text-slate-600">{t.details.directTip}</p>
              </section>

              {/* Report Suspicious Job */}
              <div className="pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setReportOpen((prev) => !prev)}
                  className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-red-700 cursor-pointer"
                >
                  <Flag className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.details.reportJobBtn}</span>
                </button>

                {reportOpen && (
                  <form
                    onSubmit={handleReportSubmit}
                    className="mt-4 bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4"
                  >
                    <h3 className="font-display text-base font-bold text-[#0B1F3A]">
                      {t.details.reportTitle}
                    </h3>

                    {reportSent ? (
                      <p className="text-sm text-[#15803D] font-medium">
                        {t.details.reportSuccess}
                      </p>
                    ) : (
                      <>
                        <div>
                          <label className="block text-xs font-semibold text-[#0B1F3A] mb-1">
                            {t.details.reportReasonLabel}
                          </label>
                          <select
                            value={reportReason}
                            onChange={(e) =>
                              setReportReason(e.target.value as ReportReason)
                            }
                            className="w-full min-h-[42px] px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl"
                          >
                            {REPORT_REASONS.map((r) => (
                              <option key={r} value={r}>
                                {t.details.reportReasons[r]}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-[#0B1F3A] mb-1">
                            {t.details.reportDetailsLabel} *
                          </label>
                          <textarea
                            rows={2}
                            required
                            value={reportDetails}
                            onChange={(e) => setReportDetails(e.target.value)}
                            placeholder={t.details.reportDetailsPlaceholder}
                            className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl"
                          />
                        </div>

                        {reportErr && (
                          <p role="alert" className="text-xs text-red-700">
                            {reportErr}
                          </p>
                        )}

                        <button
                          type="submit"
                          className="min-h-[40px] px-4 py-2 bg-red-700 hover:bg-red-800 text-white text-xs font-semibold rounded-xl cursor-pointer"
                        >
                          {t.details.reportSubmitBtn}
                        </button>
                      </>
                    )}
                  </form>
                )}
              </div>
            </div>
          </article>
        </div>

        {/* Related Opportunities */}
        {relatedJobs.length > 0 && (
          <section>
            <h2 className="font-display text-xl font-bold text-[#0B1F3A] mb-4">
              {t.details.relatedHeading}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {relatedJobs.map((rj) => (
                <JobCard
                  key={rj.id}
                  job={rj}
                  lang={lang}
                  isSaved={savedJobIds.has(rj.id)}
                  onToggleSave={onToggleSave}
                  onSelectJob={onSelectJob}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
