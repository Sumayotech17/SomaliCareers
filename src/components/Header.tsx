import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Language } from '../types';
import { getCopy } from '../data/translations';
import { useAuth } from '../contexts/AuthContext';

interface HeaderProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  onNavigateHome: (sectionId?: string) => void;
  onOpenPostJob: () => void;
  onOpenAuth: () => void;
  onOpenDashboard: () => void;
  onOpenAdmin: () => void;
}

export function Header({
  lang,
  onChangeLang,
  onNavigateHome,
  onOpenPostJob,
  onOpenAuth,
  onOpenDashboard,
  onOpenAdmin,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const t = getCopy(lang);
  const {
    firebaseUser,
    userAccount,
    isAdmin,
    unreadNotificationsCount,
    logout,
  } = useAuth();

  const handleLinkClick = (sectionId: string) => {
    setMobileMenuOpen(false);
    onNavigateHome(sectionId);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200/80">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            setMobileMenuOpen(false);
            onNavigateHome();
          }}
          className="inline-flex items-center gap-2 font-display text-lg sm:text-xl font-bold tracking-tight text-[#0B1F3A] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4189DD] rounded"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect width="24" height="24" rx="6" fill="#4189DD" />
            <path
              d="M12 4.8L13.76 9.95L19.2 10.05L14.86 13.34L16.45 18.55L12 15.43L7.55 18.55L9.14 13.34L4.8 10.05L10.24 9.95L12 4.8Z"
              fill="#FFFFFF"
            />
          </svg>
          <span>SomaliCareers</span>
        </a>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-[#334155]"
        >
          <a
            href="#jobs"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('jobs');
            }}
            className="hover:text-[#4189DD] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            {t.nav.jobs}
          </a>
          <a
            href="#employers"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('employers');
            }}
            className="hover:text-[#4189DD] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            {t.nav.employers}
          </a>
          <a
            href="#about"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('about');
            }}
            className="hover:text-[#4189DD] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            {t.nav.about}
          </a>

          {firebaseUser && userAccount ? (
            <button
              type="button"
              onClick={onOpenDashboard}
              className="hover:text-[#4189DD] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.nav.dashboard}
              {unreadNotificationsCount > 0
                ? ` (${unreadNotificationsCount})`
                : ''}
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="hover:text-[#4189DD] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.nav.signIn}
            </button>
          )}

          {isAdmin && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="text-[#2C6EC0] font-semibold hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.nav.admin}
            </button>
          )}
        </nav>

        {/* Zone 3: 1 primary CTA action (+ mobile menu toggle on small viewports) */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenPostJob();
            }}
            className="px-4 py-2 min-h-[40px] text-xs sm:text-sm font-semibold text-[#0B1F3A] bg-[#F5B700] hover:bg-[#DF9F00] active:scale-[0.98] rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B1F3A]"
          >
            {t.nav.postJob}
          </button>

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-[#0B1F3A] hover:bg-slate-100 transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-1">
          <button
            type="button"
            onClick={() => handleLinkClick('jobs')}
            className="w-full text-left px-3 py-3 text-base font-medium text-[#0B1F3A] hover:bg-slate-50 rounded-lg transition-colors"
          >
            {t.nav.jobs}
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('employers')}
            className="w-full text-left px-3 py-3 text-base font-medium text-[#0B1F3A] hover:bg-slate-50 rounded-lg transition-colors"
          >
            {t.nav.employers}
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('about')}
            className="w-full text-left px-3 py-3 text-base font-medium text-[#0B1F3A] hover:bg-slate-50 rounded-lg transition-colors"
          >
            {t.nav.about}
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('contact')}
            className="w-full text-left px-3 py-3 text-base font-medium text-[#0B1F3A] hover:bg-slate-50 rounded-lg transition-colors"
          >
            {t.nav.contact}
          </button>

          {firebaseUser ? (
            <>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenDashboard();
                }}
                className="w-full text-left px-3 py-3 text-base font-semibold text-[#2C6EC0] hover:bg-slate-50 rounded-lg transition-colors"
              >
                {t.nav.dashboard}
                {unreadNotificationsCount > 0
                  ? ` (${unreadNotificationsCount})`
                  : ''}
              </button>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenAdmin();
                  }}
                  className="w-full text-left px-3 py-3 text-base font-semibold text-[#0B1F3A] hover:bg-slate-50 rounded-lg transition-colors"
                >
                  {t.nav.admin}
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  void logout();
                }}
                className="w-full text-left px-3 py-3 text-base font-medium text-red-700 hover:bg-red-50 rounded-lg transition-colors"
              >
                {t.nav.logout}
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenAuth();
              }}
              className="w-full text-left px-3 py-3 text-base font-semibold text-[#2C6EC0] hover:bg-slate-50 rounded-lg transition-colors"
            >
              {t.nav.signIn}
            </button>
          )}

          <div className="pt-3 mt-2 border-t border-slate-100 flex items-center justify-between px-3">
            <span className="text-xs font-medium text-slate-500">Language / Luqadda</span>
            <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => onChangeLang('en')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  lang === 'en'
                    ? 'bg-white text-[#0B1F3A] shadow-sm'
                    : 'text-slate-600'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => onChangeLang('so')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  lang === 'so'
                    ? 'bg-white text-[#0B1F3A] shadow-sm'
                    : 'text-slate-600'
                }`}
              >
                Af-Soomaali
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
