import { FormEvent } from 'react';
import { MapPin, Search } from 'lucide-react';
import { City, Language } from '../types';
import { CITIES, getCopy } from '../data/translations';
import { useAuth } from '../contexts/AuthContext';

interface HeroProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  keyword: string;
  onKeywordChange: (value: string) => void;
  city: City | 'all';
  onCityChange: (value: City | 'all') => void;
  onSearchSubmit: () => void;
  onQuickCityClick: (city: City) => void;
  onOpenAuth: () => void;
  onOpenDashboard: () => void;
  onOpenAdmin: () => void;
}

export function Hero({
  lang,
  onChangeLang,
  keyword,
  onKeywordChange,
  city,
  onCityChange,
  onSearchSubmit,
  onQuickCityClick,
  onOpenAuth,
  onOpenDashboard,
  onOpenAdmin,
}: HeroProps) {
  const t = getCopy(lang);
  const {
    firebaseUser,
    userAccount,
    isAdmin,
    unreadNotificationsCount,
    logout,
  } = useAuth();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSearchSubmit();
  };

  return (
    <section
      id="top"
      className="relative bg-gradient-to-b from-[#EAF3FD] via-[#F5F9FF] to-white border-b border-slate-100"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-12 sm:pt-12 sm:pb-16">
        {/* Top Row: Quiet Eyebrow & Language Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6 sm:mb-8">
          <div className="space-y-1">
            <p className="text-xs sm:text-sm font-medium text-[#2C6EC0]">
              {t.hero.eyebrow}
            </p>
            {firebaseUser && (
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
                <span className="font-semibold text-[#0B1F3A]">
                  {userAccount?.displayName || firebaseUser.email}
                </span>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={userAccount ? onOpenDashboard : onOpenAuth}
                  className="font-semibold text-[#2C6EC0] hover:underline cursor-pointer"
                >
                  {userAccount ? t.nav.dashboard : t.auth.onboardingTitle}
                  {unreadNotificationsCount > 0
                    ? ` (${unreadNotificationsCount})`
                    : ''}
                </button>
                {isAdmin && (
                  <>
                    <span aria-hidden="true">·</span>
                    <button
                      type="button"
                      onClick={onOpenAdmin}
                      className="font-semibold text-[#0B1F3A] hover:underline cursor-pointer"
                    >
                      {t.nav.admin}
                    </button>
                  </>
                )}
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => void logout()}
                  className="text-slate-600 hover:text-red-700 hover:underline cursor-pointer"
                >
                  {t.nav.logout}
                </button>
              </div>
            )}
          </div>

          <div
            role="group"
            aria-label="Language toggle"
            className="inline-flex items-center p-1 bg-white border border-slate-200 rounded-lg shadow-xs"
          >
            <button
              type="button"
              onClick={() => onChangeLang('en')}
              className={`px-3 py-1.5 min-h-[34px] text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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
              className={`px-3 py-1.5 min-h-[34px] text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                lang === 'so'
                  ? 'bg-[#4189DD] text-white'
                  : 'text-slate-600 hover:text-[#0B1F3A]'
              }`}
            >
              Af-Soomaali
            </button>
          </div>
        </div>

        {/* Hero Copy */}
        <div className="max-w-3xl">
          <h1 className="font-display text-[clamp(2rem,4.5vw,3.35rem)] font-bold tracking-tight text-[#0B1F3A] leading-[1.12] [text-wrap:balance]">
            {t.hero.headline}
          </h1>
          <p className="mt-4 text-base sm:text-lg text-[#334155] leading-relaxed max-w-2xl">
            {t.hero.subtext}
          </p>
        </div>

        {/* Search Bar */}
        <form
          onSubmit={handleSubmit}
          className="mt-7 sm:mt-8 bg-white rounded-2xl border border-slate-200/90 shadow-lg shadow-[#4189DD]/10 p-2 sm:p-2.5"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-2 sm:gap-2.5 items-stretch">
            {/* Keyword Input */}
            <div className="md:col-span-6 relative flex items-center">
              <Search
                className="w-5 h-5 text-slate-400 absolute left-3.5 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                value={keyword}
                onChange={(e) => onKeywordChange(e.target.value)}
                placeholder={t.hero.keywordPlaceholder}
                aria-label={t.hero.keywordPlaceholder}
                className="w-full min-h-[48px] pl-11 pr-4 py-2.5 text-sm sm:text-base text-[#0B1F3A] placeholder:text-slate-400 bg-slate-50/70 md:bg-transparent rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4189DD]"
              />
            </div>

            {/* Divider on Desktop */}
            <div className="hidden md:flex md:col-span-4 items-center border-l border-slate-200 pl-3 relative">
              <MapPin
                className="w-5 h-5 text-[#4189DD] shrink-0 mr-2 pointer-events-none"
                aria-hidden="true"
              />
              <select
                value={city}
                onChange={(e) => onCityChange(e.target.value as City | 'all')}
                aria-label={t.hero.cityAll}
                className="w-full min-h-[48px] pr-4 py-2.5 text-sm sm:text-base text-[#0B1F3A] font-medium bg-transparent rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4189DD] cursor-pointer"
              >
                <option value="all">{t.hero.cityAll}</option>
                {CITIES.map((c) => (
                  <option key={c} value={c}>
                    {t.jobs.cities[c]}
                  </option>
                ))}
              </select>
            </div>

            {/* Mobile City Select */}
            <div className="md:hidden relative flex items-center">
              <MapPin
                className="w-5 h-5 text-[#4189DD] absolute left-3.5 pointer-events-none"
                aria-hidden="true"
              />
              <select
                value={city}
                onChange={(e) => onCityChange(e.target.value as City | 'all')}
                aria-label={t.hero.cityAll}
                className="w-full min-h-[48px] pl-11 pr-4 py-2.5 text-sm text-[#0B1F3A] font-medium bg-slate-50/70 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4189DD]"
              >
                <option value="all">{t.hero.cityAll}</option>
                {CITIES.map((c) => (
                  <option key={c} value={c}>
                    {t.jobs.cities[c]}
                  </option>
                ))}
              </select>
            </div>

            {/* Search Button */}
            <div className="md:col-span-2">
              <button
                type="submit"
                className="w-full min-h-[48px] px-5 py-3 bg-[#F5B700] hover:bg-[#DF9F00] active:scale-[0.99] text-[#0B1F3A] font-semibold text-sm sm:text-base rounded-xl transition-all whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B1F3A]"
              >
                {t.hero.searchBtn}
              </button>
            </div>
          </div>
        </form>

        {/* Quick City Shortcuts */}
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm text-slate-600">
          <span className="font-medium text-slate-500">{t.hero.popularSearches}</span>
          {CITIES.map((c, idx) => (
            <span key={c} className="inline-flex items-center gap-4">
              <button
                type="button"
                onClick={() => onQuickCityClick(c)}
                className="font-medium text-[#2C6EC0] hover:text-[#0B1F3A] hover:underline underline-offset-4 transition-colors py-1 cursor-pointer"
              >
                {t.jobs.cities[c]}
              </button>
              {idx < CITIES.length - 1 && (
                <span className="text-slate-300 select-none" aria-hidden="true">
                  ·
                </span>
              )}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
