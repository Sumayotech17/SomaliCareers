import { MessageCircle } from 'lucide-react';
import { Language } from '../types';
import { getCopy } from '../data/translations';
import {
  SITE_CONTACT,
  buildMailtoUrl,
  buildWhatsAppChatUrl,
} from '../config/contact';

interface FooterProps {
  lang: Language;
  onNavigateHome: (sectionId?: string) => void;
  onOpenPostJob: () => void;
}

export function Footer({ lang, onNavigateHome, onOpenPostJob }: FooterProps) {
  const t = getCopy(lang);

  return (
    <footer className="bg-[#0B1F3A] text-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-white/15">
          {/* Brand & Mission */}
          <div className="md:col-span-5">
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                onNavigateHome();
              }}
              className="inline-flex items-center gap-2 font-display text-xl font-bold tracking-tight text-white"
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <rect width="24" height="24" rx="6" fill="#4189DD" />
                <path
                  d="M12 4.8L13.76 9.95L19.2 10.05L14.86 13.34L16.45 18.55L12 15.43L7.55 18.55L9.14 13.34L4.8 10.05L10.24 9.95L12 4.8Z"
                  fill="#FFFFFF"
                />
              </svg>
              <span>SomaliCareers</span>
            </a>
            <p className="mt-3 text-sm text-slate-300 leading-relaxed max-w-sm">
              {t.footer.mission}
            </p>
          </div>

          {/* Navigation Links */}
          <div className="md:col-span-3">
            <h3 className="text-sm font-semibold text-white mb-3">
              {t.footer.linksTitle}
            </h3>
            <ul className="space-y-2 text-sm text-slate-300">
              <li>
                <a
                  href="#jobs"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateHome('jobs');
                  }}
                  className="hover:text-white hover:underline underline-offset-4"
                >
                  {t.nav.jobs}
                </a>
              </li>
              <li>
                <a
                  href="#employers"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateHome('employers');
                  }}
                  className="hover:text-white hover:underline underline-offset-4"
                >
                  {t.nav.employers}
                </a>
              </li>
              <li>
                <a
                  href="#about"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateHome('about');
                  }}
                  className="hover:text-white hover:underline underline-offset-4"
                >
                  {t.nav.about}
                </a>
              </li>
              <li>
                <a
                  href="#contact"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateHome('contact');
                  }}
                  className="hover:text-white hover:underline underline-offset-4"
                >
                  {t.nav.contact}
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenPostJob}
                  className="hover:text-[#F5B700] hover:underline underline-offset-4 cursor-pointer"
                >
                  {t.nav.postJob}
                </button>
              </li>
            </ul>
          </div>

          {/* WhatsApp & Social Links */}
          <div className="md:col-span-4">
            <h3 className="text-sm font-semibold text-white mb-3">
              {t.footer.connectTitle}
            </h3>
            <div className="space-y-3 text-sm">
              <a
                href={buildWhatsAppChatUrl(
                  lang === 'so'
                    ? 'Salaan SomaliCareers, waxaan rabaa ogeysiisyada shaqooyinka WhatsApp.'
                    : 'Hello SomaliCareers, I would like to connect on WhatsApp.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#15803D] hover:bg-[#166534] text-white font-semibold rounded-xl transition-colors"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>
                  {t.footer.whatsappCommunity} ({SITE_CONTACT.whatsappNumber})
                </span>
              </a>

              <div className="text-slate-300">
                <a
                  href={buildMailtoUrl('SomaliCareers', 'Hello SomaliCareers,\n\n')}
                  className="hover:text-white hover:underline underline-offset-4"
                >
                  {SITE_CONTACT.email}
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-1 text-slate-300">
                <a
                  href="https://facebook.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white hover:underline underline-offset-4"
                >
                  Facebook
                </a>
                <span className="text-white/25" aria-hidden="true">
                  ·
                </span>
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white hover:underline underline-offset-4"
                >
                  Instagram
                </a>
                <span className="text-white/25" aria-hidden="true">
                  ·
                </span>
                <a
                  href="https://linkedin.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white hover:underline underline-offset-4"
                >
                  LinkedIn
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-6 text-xs text-slate-400 flex flex-wrap items-center justify-between gap-4">
          <p>{t.footer.copyright}</p>
        </div>
      </div>
    </footer>
  );
}
