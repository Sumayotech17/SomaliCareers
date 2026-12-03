import { FormEvent, useState } from 'react';
import { CheckCircle2, Mail, MapPin, MessageCircle } from 'lucide-react';
import { Language } from '../types';
import { getCopy } from '../data/translations';
import {
  SITE_CONTACT,
  buildMailtoUrl,
  buildWhatsAppChatUrl,
} from '../config/contact';

interface AboutContactSectionProps {
  lang: Language;
}

export function AboutContactSection({ lang }: AboutContactSectionProps) {
  const t = getCopy(lang);
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !contact.trim() || !message.trim()) return;
    const mailto = buildMailtoUrl(
      `SomaliCareers Inquiry from ${name.trim()}`,
      `Name: ${name.trim()}\nReply Contact: ${contact.trim()}\n\n${message.trim()}`
    );
    window.location.href = mailto;
    setSent(true);
  };

  return (
    <section className="py-14 sm:py-20 bg-[#F8FAFC] border-t border-slate-100">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
        {/* About Column */}
        <div id="about" className="lg:col-span-6 space-y-4">
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1F3A]">
            {t.about.heading}
          </h2>
          <p className="text-base sm:text-lg font-medium text-[#2C6EC0] leading-relaxed">
            {t.about.lead}
          </p>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-prose">
            {t.about.body1}
          </p>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-prose">
            {t.about.body2}
          </p>

          <div className="pt-4 border-t border-slate-200/80 space-y-2.5 text-sm text-[#0B1F3A]">
            <div className="flex items-center gap-2.5">
              <MessageCircle className="w-4 h-4 text-[#15803D] shrink-0" aria-hidden="true" />
              <span className="font-semibold">{t.contact.whatsappLabel}:</span>
              <a
                href={buildWhatsAppChatUrl(
                  lang === 'so'
                    ? 'Salaan SomaliCareers, waxaan qabaa su’aal.'
                    : 'Hello SomaliCareers, I have a question.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#2C6EC0] hover:underline tabular-nums"
              >
                {SITE_CONTACT.whatsappNumber}
              </a>
            </div>
            <div className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-[#4189DD] shrink-0" aria-hidden="true" />
              <span className="font-semibold">{t.contact.emailLabel}:</span>
              <a
                href={buildMailtoUrl(
                  'SomaliCareers Inquiry',
                  'Hello SomaliCareers,\n\n'
                )}
                className="text-[#2C6EC0] hover:underline"
              >
                {SITE_CONTACT.email}
              </a>
            </div>
            <div className="flex items-center gap-2.5">
              <MapPin className="w-4 h-4 text-[#4189DD] shrink-0" aria-hidden="true" />
              <span className="font-semibold">{t.contact.officeLabel}:</span>
              <span className="text-slate-600">{t.contact.officeValue}</span>
            </div>
          </div>
        </div>

        {/* Contact Form Column */}
        <div
          id="contact"
          className="lg:col-span-6 bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8"
        >
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0B1F3A]">
            {t.contact.heading}
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
            {t.contact.subheading}
          </p>

          {sent ? (
            <div className="mt-6 p-5 rounded-xl bg-emerald-50 border border-emerald-200 text-[#0B1F3A] space-y-3">
              <div className="flex items-start gap-3">
                <CheckCircle2
                  className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <p className="text-sm font-medium">{t.contact.formSent}</p>
              </div>
              <div className="flex flex-wrap items-center gap-3 pl-8">
                <a
                  href={buildWhatsAppChatUrl(
                    `Hello SomaliCareers (${name}): ${message}`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-[#15803D] hover:underline"
                >
                  WhatsApp ({SITE_CONTACT.whatsappNumber})
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setSent(false);
                    setName('');
                    setContact('');
                    setMessage('');
                  }}
                  className="text-xs font-semibold text-[#2C6EC0] hover:underline cursor-pointer"
                >
                  {lang === 'so' ? 'Dir fariin kale' : 'Send another message'}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="contact-name"
                  className="block text-sm font-semibold text-[#0B1F3A] mb-1"
                >
                  {t.contact.formName}
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2 text-sm text-[#0B1F3A] bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4189DD]"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="block text-sm font-semibold text-[#0B1F3A] mb-1"
                >
                  {t.contact.formEmail}
                </label>
                <input
                  id="contact-email"
                  type="text"
                  required
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2 text-sm text-[#0B1F3A] bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4189DD]"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-sm font-semibold text-[#0B1F3A] mb-1"
                >
                  {t.contact.formMessage}
                </label>
                <textarea
                  id="contact-message"
                  rows={3}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm text-[#0B1F3A] bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4189DD]"
                />
              </div>

              <button
                type="submit"
                className="w-full sm:w-auto min-h-[46px] px-6 py-2.5 bg-[#4189DD] hover:bg-[#2C6EC0] text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
              >
                {t.contact.formSend}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
