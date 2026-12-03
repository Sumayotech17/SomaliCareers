export const SITE_CONTACT = {
  email: import.meta.env.VITE_CONTACT_EMAIL?.trim() || 'Sumayoh179@gmail.com',
  whatsappNumber:
    import.meta.env.VITE_WHATSAPP_NUMBER?.trim() || '+252612048137',
} as const;

export function getCleanWhatsAppDigits(
  phone: string = SITE_CONTACT.whatsappNumber
): string {
  return phone.replace(/[^\d]/g, '');
}

export function buildWhatsAppChatUrl(
  message?: string,
  phone: string = SITE_CONTACT.whatsappNumber
): string {
  const digits = getCleanWhatsAppDigits(phone || SITE_CONTACT.whatsappNumber);
  const baseUrl = `https://wa.me/${digits}`;
  if (!message) return baseUrl;
  return `${baseUrl}?text=${encodeURIComponent(message)}`;
}

export function buildWhatsAppShareUrl(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function buildMailtoUrl(
  subject: string,
  body: string,
  email: string = SITE_CONTACT.email
): string {
  const recipient = email?.trim() || SITE_CONTACT.email;
  return `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
