import {
  Briefcase,
  Cpu,
  GraduationCap,
  HeartHandshake,
  Landmark,
  Stethoscope,
  TrendingUp,
  Wrench,
} from 'lucide-react';
import { CategoryId, JobListing, Language } from '../types';
import { CATEGORY_LIST, getCopy } from '../data/translations';

interface CategoryGridProps {
  lang: Language;
  jobs: JobListing[];
  selectedCategory: CategoryId | 'all';
  onSelectCategory: (cat: CategoryId | 'all') => void;
}

const CATEGORY_ICONS: Record<CategoryId, typeof Cpu> = {
  it: Cpu,
  ngo: HeartHandshake,
  education: GraduationCap,
  health: Stethoscope,
  finance: Landmark,
  engineering: Wrench,
  sales: TrendingUp,
  admin: Briefcase,
};

export function CategoryGrid({
  lang,
  jobs,
  selectedCategory,
  onSelectCategory,
}: CategoryGridProps) {
  const t = getCopy(lang);

  const counts = CATEGORY_LIST.reduce<Record<CategoryId, number>>(
    (acc, cat) => {
      acc[cat] = jobs.filter((job) => job.category === cat).length;
      return acc;
    },
    {
      it: 0,
      ngo: 0,
      education: 0,
      health: 0,
      finance: 0,
      engineering: 0,
      sales: 0,
      admin: 0,
    }
  );

  return (
    <section className="py-12 sm:py-16 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-7">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#0B1F3A]">
              {t.categories.heading}
            </h2>
            <p className="mt-1 text-sm text-slate-600">{t.categories.subheading}</p>
          </div>

          {selectedCategory !== 'all' && (
            <button
              type="button"
              onClick={() => onSelectCategory('all')}
              className="text-sm font-semibold text-[#4189DD] hover:text-[#2C6EC0] hover:underline underline-offset-4 cursor-pointer py-1"
            >
              {t.categories.all}
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          {CATEGORY_LIST.map((cat) => {
            const Icon = CATEGORY_ICONS[cat];
            const isActive = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onSelectCategory(isActive ? 'all' : cat)}
                className={`group text-left p-4 sm:p-5 rounded-2xl border transition-all duration-150 min-h-[104px] flex flex-col justify-between cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4189DD] ${
                  isActive
                    ? 'border-[#4189DD] bg-[#EAF3FD]/60 shadow-sm'
                    : 'border-slate-200/90 bg-white hover:border-[#4189DD]/60 hover:bg-[#F8FBFF]'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
                    isActive
                      ? 'bg-[#4189DD] text-white'
                      : 'bg-[#4189DD]/10 text-[#2C6EC0] group-hover:bg-[#4189DD] group-hover:text-white'
                  }`}
                >
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>

                <div className="mt-3">
                  <div className="font-semibold text-sm text-[#0B1F3A] leading-snug">
                    {t.categories.names[cat]}
                  </div>
                  <div className="mt-0.5 text-xs text-slate-500 tabular-nums">
                    {t.categories.rolesCount(counts[cat])}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
