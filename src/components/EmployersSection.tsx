import { Check } from 'lucide-react';
import { Language } from '../types';
import { getCopy } from '../data/translations';

interface EmployersSectionProps {
  lang: Language;
  onSelectPlan: (planId: string) => void;
}

export function EmployersSection({ lang, onSelectPlan }: EmployersSectionProps) {
  const t = getCopy(lang);

  return (
    <section id="employers" className="py-14 sm:py-20 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Intro + Editorial Numbered Benefits */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-5">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1F3A] [text-wrap:balance]">
              {t.employers.heading}
            </h2>
            <p className="mt-3 text-base text-slate-600 leading-relaxed">
              {t.employers.subheading}
            </p>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-6">
            {t.employers.benefits.map((benefit, idx) => (
              <div key={benefit.title} className="pt-1 border-t border-slate-200">
                <div className="mt-3 text-xs font-semibold text-[#4189DD] tabular-nums">
                  0{idx + 1}.
                </div>
                <h3 className="mt-1 font-display text-base font-bold text-[#0B1F3A]">
                  {benefit.title}
                </h3>
                <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                  {benefit.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Simple Pricing */}
        <div className="mt-12 sm:mt-14">
          <h3 className="font-display text-lg sm:text-xl font-bold text-[#0B1F3A] mb-6">
            {t.employers.pricingHeading}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {t.employers.plans.map((plan) => (
              <div
                key={plan.id}
                className={`rounded-2xl border p-6 flex flex-col justify-between transition-colors ${
                  plan.highlight
                    ? 'border-[#4189DD] bg-[#F5F9FF]/70 shadow-sm'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div>
                  <div className="text-sm font-semibold text-[#2C6EC0]">
                    {plan.name}
                  </div>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="font-display text-3xl font-bold text-[#0B1F3A] tabular-nums">
                      {plan.price}
                    </span>
                    <span className="text-xs text-slate-500">{plan.period}</span>
                  </div>
                  <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                    {plan.desc}
                  </p>

                  <ul className="mt-5 pt-5 border-t border-slate-200/70 space-y-2.5 text-sm text-[#0B1F3A]">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5">
                        <Check
                          className="w-4 h-4 text-[#4189DD] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-2">
                  <button
                    type="button"
                    onClick={() => onSelectPlan(plan.id)}
                    className={`w-full min-h-[46px] px-4 py-2.5 text-sm font-semibold rounded-xl transition-all cursor-pointer ${
                      plan.highlight
                        ? 'bg-[#F5B700] hover:bg-[#DF9F00] text-[#0B1F3A]'
                        : 'bg-[#0B1F3A] hover:bg-[#173359] text-white'
                    }`}
                  >
                    {plan.cta}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
