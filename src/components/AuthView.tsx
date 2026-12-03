import { FormEvent, useState } from 'react';
import { ArrowLeft, Briefcase, UserCheck } from 'lucide-react';
import { AccountType, City, Language } from '../types';
import { CITIES, getCopy } from '../data/translations';
import { useAuth } from '../contexts/AuthContext';
import { SITE_CONTACT } from '../config/contact';

interface AuthViewProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  onBack: () => void;
  onAuthComplete: (role: AccountType) => void;
}

export function AuthView({
  lang,
  onChangeLang,
  onBack,
  onAuthComplete,
}: AuthViewProps) {
  const t = getCopy(lang);
  const {
    firebaseUser,
    userAccount,
    needsOnboarding,
    signInWithGoogle,
    completeOnboarding,
  } = useAuth();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Onboarding state
  const [accountType, setAccountType] = useState<AccountType>('seeker');
  const [displayName, setDisplayName] = useState(
    firebaseUser?.displayName || ''
  );
  const [companyName, setCompanyName] = useState('');
  const [city, setCity] = useState<City>('Mogadishu');
  const [phone, setPhone] = useState('');
  const [headline, setHeadline] = useState('');

  const handleGoogleLogin = async () => {
    setError('');
    setLoading(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to sign in with Google. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleOnboardingSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    const finalName = (displayName || firebaseUser?.displayName || '').trim();
    if (finalName.length < 2) {
      setError(t.postJob.errorRequired);
      return;
    }
    if (accountType === 'employer' && companyName.trim().length < 2) {
      setError(t.postJob.errorRequired);
      return;
    }

    setLoading(true);
    try {
      await completeOnboarding({
        displayName: finalName,
        accountType,
        city,
        phone: phone.trim(),
        whatsapp: phone.trim(),
        headline: headline.trim(),
        companyName: companyName.trim(),
      });
      onAuthComplete(accountType);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save profile.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="bg-[#F8FAFC] min-h-[75vh] py-10 sm:py-14">
      <div className="max-w-xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between gap-4 mb-6">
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

        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8">
          {!firebaseUser ? (
            <div className="text-center">
              <h1 className="font-display text-2xl font-bold text-[#0B1F3A]">
                {t.auth.title}
              </h1>
              <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
                {t.auth.subtitle}
              </p>

              {error && (
                <p
                  role="alert"
                  className="mt-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-left"
                >
                  {error}
                </p>
              )}

              <button
                type="button"
                disabled={loading}
                onClick={handleGoogleLogin}
                className="mt-6 w-full min-h-[48px] px-5 py-3 bg-[#0B1F3A] hover:bg-[#173359] disabled:opacity-60 text-white text-sm sm:text-base font-semibold rounded-xl transition-colors flex items-center justify-center gap-3 cursor-pointer"
              >
                <span>{loading ? t.auth.signingIn : t.auth.googleBtn}</span>
              </button>
            </div>
          ) : needsOnboarding ? (
            <form onSubmit={handleOnboardingSubmit} className="space-y-5">
              <div>
                <h1 className="font-display text-2xl font-bold text-[#0B1F3A]">
                  {t.auth.onboardingTitle}
                </h1>
                <p className="mt-1.5 text-sm text-slate-600">
                  {t.auth.onboardingSubtitle}
                </p>
              </div>

              {/* Role Selection */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setAccountType('seeker')}
                  className={`text-left p-4 rounded-xl border transition-all cursor-pointer ${
                    accountType === 'seeker'
                      ? 'border-[#4189DD] bg-[#F5F9FF]'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <UserCheck
                    className="w-5 h-5 text-[#4189DD]"
                    aria-hidden="true"
                  />
                  <div className="mt-2 font-semibold text-sm text-[#0B1F3A]">
                    {t.auth.roleSeeker}
                  </div>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                    {t.auth.roleSeekerDesc}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setAccountType('employer')}
                  className={`text-left p-4 rounded-xl border transition-all cursor-pointer ${
                    accountType === 'employer'
                      ? 'border-[#4189DD] bg-[#F5F9FF]'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <Briefcase
                    className="w-5 h-5 text-[#4189DD]"
                    aria-hidden="true"
                  />
                  <div className="mt-2 font-semibold text-sm text-[#0B1F3A]">
                    {t.auth.roleEmployer}
                  </div>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                    {t.auth.roleEmployerDesc}
                  </p>
                </button>
              </div>

              <div>
                <label
                  htmlFor="onboard-name"
                  className="block text-sm font-semibold text-[#0B1F3A] mb-1.5"
                >
                  {t.auth.fullNameLabel} *
                </label>
                <input
                  id="onboard-name"
                  type="text"
                  required
                  value={displayName || firebaseUser.displayName || ''}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2 text-sm text-[#0B1F3A] bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4189DD]"
                />
              </div>

              {accountType === 'employer' && (
                <div>
                  <label
                    htmlFor="onboard-company"
                    className="block text-sm font-semibold text-[#0B1F3A] mb-1.5"
                  >
                    {t.auth.companyNameLabel} *
                  </label>
                  <input
                    id="onboard-company"
                    type="text"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 py-2 text-sm text-[#0B1F3A] bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4189DD]"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="onboard-city"
                    className="block text-sm font-semibold text-[#0B1F3A] mb-1.5"
                  >
                    {t.auth.cityLabel}
                  </label>
                  <select
                    id="onboard-city"
                    value={city}
                    onChange={(e) => setCity(e.target.value as City)}
                    className="w-full min-h-[44px] px-3.5 py-2 text-sm text-[#0B1F3A] bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4189DD]"
                  >
                    {CITIES.map((c) => (
                      <option key={c} value={c}>
                        {t.jobs.cities[c]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="onboard-phone"
                    className="block text-sm font-semibold text-[#0B1F3A] mb-1.5"
                  >
                    {t.auth.phoneLabel}
                  </label>
                  <input
                    id="onboard-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={SITE_CONTACT.whatsappNumber}
                    className="w-full min-h-[44px] px-3.5 py-2 text-sm text-[#0B1F3A] bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4189DD]"
                  />
                </div>
              </div>

              {accountType === 'seeker' && (
                <div>
                  <label
                    htmlFor="onboard-headline"
                    className="block text-sm font-semibold text-[#0B1F3A] mb-1.5"
                  >
                    {t.auth.headlineLabel}
                  </label>
                  <input
                    id="onboard-headline"
                    type="text"
                    value={headline}
                    onChange={(e) => setHeadline(e.target.value)}
                    placeholder="e.g. Software Developer · Mogadishu"
                    className="w-full min-h-[44px] px-3.5 py-2 text-sm text-[#0B1F3A] bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4189DD]"
                  />
                </div>
              )}

              {error && (
                <p
                  role="alert"
                  className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full min-h-[48px] px-5 py-3 bg-[#F5B700] hover:bg-[#DF9F00] disabled:opacity-60 text-[#0B1F3A] text-sm sm:text-base font-semibold rounded-xl transition-colors cursor-pointer"
              >
                {t.auth.finishSetupBtn}
              </button>
            </form>
          ) : userAccount ? (
            <div className="text-center space-y-4">
              <h1 className="font-display text-xl font-bold text-[#0B1F3A]">
                {userAccount.displayName}
              </h1>
              <p className="text-sm text-slate-600">
                {firebaseUser.email}
              </p>
              <button
                type="button"
                onClick={() => onAuthComplete(userAccount.accountType)}
                className="min-h-[46px] px-6 py-2.5 bg-[#F5B700] hover:bg-[#DF9F00] text-[#0B1F3A] text-sm font-semibold rounded-xl transition-colors cursor-pointer"
              >
                {t.nav.dashboard}
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </main>
  );
}
