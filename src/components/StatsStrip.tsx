import { Language } from '../types';
import { getCopy } from '../data/translations';

interface StatsStripProps {
  lang: Language;
  activeJobsCount: number;
}

export function StatsStrip({ lang, activeJobsCount }: StatsStripProps) {
  const t = getCopy(lang);

  const stats = [
    {
      value: `${activeJobsCount}`,
      label: t.stats.jobsLabel,
      sub: t.stats.jobsSub,
    },
    {
      value: '85+',
      label: t.stats.companiesLabel,
      sub: t.stats.companiesSub,
    },
    {
      value: '14,200+',
      label: t.stats.seekersLabel,
      sub: t.stats.seekersSub,
    },
  ];

  return (
    <section aria-label="Platform statistics" className="bg-white border-b border-slate-100">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-7 sm:py-8">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-0 sm:divide-x sm:divide-slate-200/80">
          {stats.map((item, index) => (
            <div
              key={item.label}
              className={`${index > 0 ? 'sm:pl-8' : ''} ${
                index < stats.length - 1 ? 'sm:pr-8' : ''
              }`}
            >
              <div className="font-display text-2xl sm:text-3xl font-bold text-[#4189DD] tabular-nums tracking-tight">
                {item.value}
              </div>
              <div className="mt-1 text-sm font-semibold text-[#0B1F3A]">
                {item.label}
              </div>
              <div className="text-xs text-slate-500 mt-0.5">{item.sub}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
