export const PLACEHOLDER_WHATSAPP_NUMBER = '923000000000';

export function sanitizeWhatsAppNumber(raw: string): string {
  const digits = (raw || '').replace(/\D+/g, '');
  if (digits.startsWith('0') && digits.length === 11) {
    return `92${digits.slice(1)}`;
  }
  return digits;
}

export function buildWhatsAppUrl(phoneRaw: string, message: string): string {
  const digits = sanitizeWhatsAppNumber(phoneRaw);
  const encoded = encodeURIComponent(message);
  if (digits.length >= 7) {
    return `https://wa.me/${digits}?text=${encoded}`;
  }
  return `https://wa.me/?text=${encoded}`;
}

export function formatInquiryForWhatsApp(payload: {
  name: string;
  email: string;
  projectType: string;
  message: string;
}): string {
  return [
    `*New Portfolio Inquiry*`,
    ``,
    `*Name:* ${payload.name}`,
    `*Email:* ${payload.email}`,
    `*Topic:* ${payload.projectType}`,
    ``,
    `*Message:*`,
    payload.message,
    ``,
    `_Sent via Nimra Iftikhar Portfolio_`,
  ].join('\n');
}

export function isPlaceholderWhatsApp(raw: string): boolean {
  const digits = sanitizeWhatsAppNumber(raw);
  return !digits || digits === PLACEHOLDER_WHATSAPP_NUMBER;
}
