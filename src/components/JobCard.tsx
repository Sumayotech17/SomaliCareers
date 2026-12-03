import { BadgeCheck, Bookmark, MapPin, Share2, Star } from 'lucide-react';
import { JobListing, Language } from '../types';
import { getCopy } from '../data/translations';
import { buildWhatsAppShareUrl as createWhatsAppShareUrl } from '../config/contact';

interface JobCardProps {
  job: JobListing;
  lang: Language;
  isSaved: boolean;
  onToggleSave: (jobId: string) => void;
  onSelectJob: (jobId: string) => void;
}

export function buildWhatsAppShareUrl(job: JobListing, lang: Language): string {
  const t = getCopy(lang);
  const title = lang === 'so' ? job.titleSo : job.title;
  const cityLabel = t.jobs.cities[job.city];
  const shareUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}#job-${job.id}`
      : '';
  const text =
    lang === 'so'
      ? `Shaqo cusub ee SomaliCareers: ${title} — ${job.companyName} (${cityLabel}), Mushahar: ${job.salaryDisplay}. Faahfaahin: ${shareUrl}`
      : `Job opening on SomaliCareers: ${title} at ${job.companyName} (${cityLabel}), Salary: ${job.salaryDisplay}. Details: ${shareUrl}`;

  return createWhatsAppShareUrl(text);
}

export function JobCard({
  job,
  lang,
  isSaved,
  onToggleSave,
  onSelectJob,
}: JobCardProps) {
  const t = getCopy(lang);
  const title = lang === 'so' ? job.titleSo : job.title;
  const posted = lang === 'so' ? job.postedDateSo : job.postedDate;
  const categoryName = t.categories.names[job.category];
  const jobTypeName = t.jobs.types[job.jobType];
  const workModeName = t.jobs.workModes[job.workMode];
  const cityName = t.jobs.cities[job.city];

  return (
    <article
      className={`group bg-white rounded-2xl border transition-all duration-150 p-5 sm:p-6 flex flex-col justify-between ${
        job.featured
          ? 'border-[#4189DD]/60 bg-[#FAFBFD] hover:shadow-md'
          : 'border-slate-200/90 hover:border-[#4189DD]/60 hover:shadow-md'
      }`}
    >
      <div>
        {/* Clean unboxed metadata row */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
          <span className="font-medium text-[#2C6EC0]">{categoryName}</span>
          <span aria-hidden="true">·</span>
          <span>{jobTypeName}</span>
          <span aria-hidden="true">·</span>
          <span>{workModeName}</span>
          <span aria-hidden="true">·</span>
          <span>{posted}</span>
          {job.featured && (
            <>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 font-semibold text-[#B45309]">
                <Star className="w-3 h-3 fill-[#F5B700] text-[#F5B700]" aria-hidden="true" />
                <span>{t.jobs.featuredLabel}</span>
              </span>
            </>
          )}
        </div>

        {/* Job Title */}
        <h3 className="mt-2.5 font-display text-base sm:text-lg font-bold text-[#0B1F3A] leading-snug group-hover:text-[#2C6EC0] transition-colors">
          <button
            type="button"
            onClick={() => onSelectJob(job.id)}
            className="text-left w-full cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4189DD] rounded"
          >
            {title}
          </button>
        </h3>

        {/* Company & City */}
        <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-600">
          {job.companyLogo && (
            <img
              src={job.companyLogo}
              alt={job.companyName}
              referrerPolicy="no-referrer"
              className="w-5 h-5 rounded object-cover border border-slate-200 shrink-0"
            />
          )}
          <span className="inline-flex items-center gap-1 font-medium text-[#0B1F3A]">
            <span>{job.companyName}</span>
            {job.companyVerified && (
              <BadgeCheck
                className="w-4 h-4 text-[#4189DD] shrink-0"
                aria-label={t.jobs.verifiedCompany}
              />
            )}
          </span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span className="inline-flex items-center gap-1 text-slate-600">
            <MapPin className="w-3.5 h-3.5 text-[#4189DD] shrink-0" aria-hidden="true" />
            <span>{cityName}</span>
          </span>
        </div>
      </div>

      {/* Bottom Row: Salary + Actions */}
      <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
        <div className="text-sm font-semibold text-[#0B1F3A] tabular-nums truncate">
          {job.salaryDisplay}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => onToggleSave(job.id)}
            aria-label={isSaved ? t.jobs.savedBtn : t.jobs.saveBtn}
            title={isSaved ? t.jobs.savedBtn : t.jobs.saveBtn}
            className={`min-h-[40px] min-w-[40px] px-2.5 flex items-center justify-center rounded-lg border transition-colors cursor-pointer ${
              isSaved
                ? 'border-[#4189DD] bg-[#EAF3FD] text-[#2C6EC0]'
                : 'border-slate-200 text-slate-600 hover:text-[#2C6EC0] hover:border-[#4189DD]/40'
            }`}
          >
            <Bookmark
              className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`}
              aria-hidden="true"
            />
          </button>

          <a
            href={buildWhatsAppShareUrl(job, lang)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${t.jobs.shareBtn}: ${title}`}
            title={t.details.shareWhatsapp}
            className="min-h-[40px] min-w-[40px] px-2.5 flex items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:text-[#15803D] hover:border-[#15803D]/40 hover:bg-emerald-50/50 transition-colors"
          >
            <Share2 className="w-4 h-4" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={() => onSelectJob(job.id)}
            className="min-h-[40px] px-3.5 py-2 bg-[#F5B700] hover:bg-[#DF9F00] active:scale-[0.98] text-[#0B1F3A] text-xs sm:text-sm font-semibold rounded-lg transition-all whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B1F3A]"
          >
            {t.jobs.applyBtn}
          </button>
        </div>
      </div>
    </article>
  );
}
