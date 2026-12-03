import {
  CategoryId,
  City,
  EducationLevel,
  ExperienceLevel,
  JobListing,
  JobType,
  Language,
  WorkMode,
} from '../types';
import {
  CATEGORY_LIST,
  CITIES,
  EDUCATION_LEVELS,
  EXPERIENCE_LEVELS,
  JOB_TYPES,
  WORK_MODES,
  getCopy,
} from '../data/translations';
import { JobCard } from './JobCard';

interface JobListSectionProps {
  lang: Language;
  jobs: JobListing[];
  totalJobs: number;
  selectedCategory: CategoryId | 'all';
  onCategoryChange: (cat: CategoryId | 'all') => void;
  selectedCity: City | 'all';
  onCityChange: (city: City | 'all') => void;
  selectedType: JobType | 'all';
  onTypeChange: (type: JobType | 'all') => void;
  selectedWorkMode: WorkMode | 'all';
  onWorkModeChange: (mode: WorkMode | 'all') => void;
  selectedExperience: ExperienceLevel | 'all';
  onExperienceChange: (exp: ExperienceLevel | 'all') => void;
  selectedEducation: EducationLevel | 'all';
  onEducationChange: (edu: EducationLevel | 'all') => void;
  minSalary: number;
  onMinSalaryChange: (val: number) => void;
  featuredOnly: boolean;
  onFeaturedOnlyChange: (val: boolean) => void;
  keyword: string;
  savedJobIds: Set<string>;
  onToggleSave: (jobId: string) => void;
  onResetFilters: () => void;
  onSelectJob: (jobId: string) => void;
}

export function JobListSection({
  lang,
  jobs,
  totalJobs,
  selectedCategory,
  onCategoryChange,
  selectedCity,
  onCityChange,
  selectedType,
  onTypeChange,
  selectedWorkMode,
  onWorkModeChange,
  selectedExperience,
  onExperienceChange,
  selectedEducation,
  onEducationChange,
  minSalary,
  onMinSalaryChange,
  featuredOnly,
  onFeaturedOnlyChange,
  keyword,
  savedJobIds,
  onToggleSave,
  onResetFilters,
  onSelectJob,
}: JobListSectionProps) {
  const t = getCopy(lang);
  const hasActiveFilters =
    selectedCategory !== 'all' ||
    selectedCity !== 'all' ||
    selectedType !== 'all' ||
    selectedWorkMode !== 'all' ||
    selectedExperience !== 'all' ||
    selectedEducation !== 'all' ||
    minSalary > 0 ||
    featuredOnly ||
    keyword.trim().length > 0;

  return (
    <section id="jobs" className="py-12 sm:py-16 bg-[#F8FAFC] border-y border-slate-100">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#0B1F3A]">
              {t.jobs.heading}
            </h2>
            <p className="mt-1 text-sm text-slate-600 tabular-nums">
              {t.jobs.showingCount(jobs.length, totalJobs)}
            </p>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="text-sm font-semibold text-[#2C6EC0] hover:text-[#0B1F3A] hover:underline underline-offset-4 cursor-pointer py-1"
            >
              {t.jobs.resetFilters}
            </button>
          )}
        </div>

        {/* Interactive Filters Toolbar */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-3 sm:p-4 mb-7 space-y-3">
          {/* Primary Row */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1">
              <select
                value={selectedCategory}
                onChange={(e) =>
                  onCategoryChange(e.target.value as CategoryId | 'all')
                }
                aria-label={t.jobs.allCategories}
                className="w-full min-h-[44px] px-3.5 py-2 text-sm font-medium text-[#0B1F3A] bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4189DD] cursor-pointer"
              >
                <option value="all">{t.jobs.allCategories}</option>
                {CATEGORY_LIST.map((cat) => (
                  <option key={cat} value={cat}>
                    {t.categories.names[cat]}
                  </option>
                ))}
              </select>

              <select
                value={selectedCity}
                onChange={(e) => onCityChange(e.target.value as City | 'all')}
                aria-label={t.jobs.allCities}
                className="w-full min-h-[44px] px-3.5 py-2 text-sm font-medium text-[#0B1F3A] bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4189DD] cursor-pointer"
              >
                <option value="all">{t.jobs.allCities}</option>
                {CITIES.map((c) => (
                  <option key={c} value={c}>
                    {t.jobs.cities[c]}
                  </option>
                ))}
              </select>
            </div>

            {/* Job Type Segmented Control */}
            <div
              role="group"
              aria-label="Job type filter"
              className="flex flex-wrap sm:flex-nowrap items-center gap-1 p-1 bg-slate-100 rounded-xl"
            >
              <button
                type="button"
                onClick={() => onTypeChange('all')}
                className={`flex-1 sm:flex-initial px-3 py-2 min-h-[38px] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  selectedType === 'all'
                    ? 'bg-white text-[#0B1F3A] shadow-xs'
                    : 'text-slate-600 hover:text-[#0B1F3A]'
                }`}
              >
                {t.jobs.allTypes}
              </button>
              {JOB_TYPES.map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => onTypeChange(type)}
                  className={`flex-1 sm:flex-initial px-3 py-2 min-h-[38px] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    selectedType === type
                      ? 'bg-white text-[#0B1F3A] shadow-xs'
                      : 'text-slate-600 hover:text-[#0B1F3A]'
                  }`}
                >
                  {t.jobs.types[type]}
                </button>
              ))}
            </div>
          </div>

          {/* Advanced Marketplace Filters Row */}
          <div className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 items-center">
            <select
              value={selectedWorkMode}
              onChange={(e) =>
                onWorkModeChange(e.target.value as WorkMode | 'all')
              }
              aria-label={t.jobs.allWorkModes}
              className="w-full min-h-[40px] px-3 py-1.5 text-xs sm:text-sm font-medium text-[#0B1F3A] bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4189DD] cursor-pointer"
            >
              <option value="all">{t.jobs.allWorkModes}</option>
              {WORK_MODES.map((m) => (
                <option key={m} value={m}>
                  {t.jobs.workModes[m]}
                </option>
              ))}
            </select>

            <select
              value={selectedExperience}
              onChange={(e) =>
                onExperienceChange(e.target.value as ExperienceLevel | 'all')
              }
              aria-label={t.jobs.allExperience}
              className="w-full min-h-[40px] px-3 py-1.5 text-xs sm:text-sm font-medium text-[#0B1F3A] bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4189DD] cursor-pointer"
            >
              <option value="all">{t.jobs.allExperience}</option>
              {EXPERIENCE_LEVELS.map((exp) => (
                <option key={exp} value={exp}>
                  {t.jobs.experienceLevels[exp]}
                </option>
              ))}
            </select>

            <select
              value={selectedEducation}
              onChange={(e) =>
                onEducationChange(e.target.value as EducationLevel | 'all')
              }
              aria-label={t.jobs.allEducation}
              className="w-full min-h-[40px] px-3 py-1.5 text-xs sm:text-sm font-medium text-[#0B1F3A] bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4189DD] cursor-pointer"
            >
              <option value="all">{t.jobs.allEducation}</option>
              {EDUCATION_LEVELS.map((edu) => (
                <option key={edu} value={edu}>
                  {t.jobs.educationLevels[edu]}
                </option>
              ))}
            </select>

            <select
              value={minSalary}
              onChange={(e) => onMinSalaryChange(Number(e.target.value))}
              aria-label={t.jobs.minSalaryLabel}
              className="w-full min-h-[40px] px-3 py-1.5 text-xs sm:text-sm font-medium text-[#0B1F3A] bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4189DD] cursor-pointer"
            >
              <option value={0}>{t.jobs.anySalary}</option>
              <option value={500}>$500+ / mo</option>
              <option value={800}>$800+ / mo</option>
              <option value={1000}>$1,000+ / mo</option>
              <option value={1400}>$1,400+ / mo</option>
            </select>

            <button
              type="button"
              onClick={() => onFeaturedOnlyChange(!featuredOnly)}
              className={`w-full min-h-[40px] px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-xl border transition-colors whitespace-nowrap cursor-pointer ${
                featuredOnly
                  ? 'bg-[#EAF3FD] border-[#4189DD] text-[#2C6EC0]'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300'
              }`}
            >
              {t.jobs.featuredOnly}
            </button>
          </div>
        </div>

        {/* Job Cards Grid or Empty State */}
        {jobs.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {jobs.map((job) => (
              <JobCard
                key={job.id}
                job={job}
                lang={lang}
                isSaved={savedJobIds.has(job.id)}
                onToggleSave={onToggleSave}
                onSelectJob={onSelectJob}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 sm:p-12 text-center max-w-lg mx-auto">
            <h3 className="font-display text-lg font-bold text-[#0B1F3A]">
              {t.jobs.noResultsTitle}
            </h3>
            <p className="mt-2 text-sm text-slate-600">{t.jobs.noResultsDesc}</p>
            <button
              type="button"
              onClick={onResetFilters}
              className="mt-5 min-h-[44px] px-5 py-2.5 bg-[#4189DD] hover:bg-[#2C6EC0] text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
            >
              {t.jobs.resetFilters}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
