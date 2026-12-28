import { useState, type FormEvent } from 'react';
import { motion } from 'motion/react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Github,
  Linkedin,
  Mail,
  MessageCircle,
  Send,
  Trash2,
} from 'lucide-react';
import { CV_DOWNLOAD_FILENAME, CV_PDF_PATH } from '../utils/cvDownload';
import {
  buildWhatsAppUrl,
  formatInquiryForWhatsApp,
  isPlaceholderWhatsApp,
  sanitizeWhatsAppNumber,
} from '../utils/whatsapp';
import type { ContactMessage, GitHubUser, PortfolioProfile } from '../types/portfolio';

interface ContactSectionProps {
  profile: PortfolioProfile;
  user: GitHubUser | null;
  messages: ContactMessage[];
  onAddMessage: (msg: Omit<ContactMessage, 'id' | 'createdAt'>) => void;
  onClearMessages: () => void;
  onOpenAdmin: () => void;
  onOpenCvModal: () => void;
}

const PROJECT_TYPES = [
  'Frontend Web Application',
  'Full Stack Product',
  'AI-Powered Experience',
  'Collaboration / Role',
];

export function ContactSection({
  profile,
  user,
  messages,
  onAddMessage,
  onClearMessages,
  onOpenAdmin,
  onOpenCvModal,
}: ContactSectionProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [projectType, setProjectType] = useState(PROJECT_TYPES[0]);
  const [message, setMessage] = useState('');
  const [lastWhatsAppUrl, setLastWhatsAppUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const contactEmail = profile.email || 'mudashirahmed6@gmail.com';
  const waDigits = sanitizeWhatsAppNumber(profile.whatsappNumber);
  const directWaUrl = buildWhatsAppUrl(
    profile.whatsappNumber,
    `Hi ${profile.name.split(' ')[0] || 'Nimra'}, I visited your portfolio and would love to discuss a project.`
  );
  const usingPlaceholder = isPlaceholderWhatsApp(profile.whatsappNumber);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contactEmail);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // Clipboard unsupported
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim() || !email.trim() || !message.trim()) {
      setError('Please complete your name, email address, and message.');
      return;
    }

    const payload = {
      name: name.trim(),
      email: email.trim(),
      projectType,
      message: message.trim(),
    };

    onAddMessage(payload);

    const waText = formatInquiryForWhatsApp(payload);
    const waUrl = buildWhatsAppUrl(profile.whatsappNumber, waText);
    setLastWhatsAppUrl(waUrl);

    // Trigger safe anchor navigation to open WhatsApp with the full inquiry data
    const link = document.createElement('a');
    link.href = waUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <section id="contact" className="py-14 pb-24 sm:py-20 sm:pb-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Column: Direct Channels & Saved Inquiries */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-between lg:col-span-5"
          >
            <div>
              <div className="text-sm font-medium text-[#2563EB] dark:text-[#60A5FA]">
                Get in Touch
              </div>
              <h2 className="mt-1.5 font-display text-3xl font-semibold tracking-tight text-[#0F172A] sm:text-4xl dark:text-[#F8FAFC]">
                Let&apos;s build something thoughtful together.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#475569] dark:text-[#94A3B8]">
                Every message submitted here saves locally and opens directly in WhatsApp so we can
                chat immediately.
              </p>

              {/* Direct Contact Actions */}
              <div className="mt-8 space-y-4 border-t border-[#E2E8F0] pt-6 dark:border-[#1E293B]">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2.5 text-sm text-[#334155] dark:text-[#E2E8F0]">
                    <Mail className="h-4 w-4 shrink-0 text-[#2563EB] dark:text-[#60A5FA]" />
                    <span className="truncate">{contactEmail}</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white/90 px-3 py-1.5 text-xs font-medium text-[#334155] transition-colors hover:bg-[#F1F5F9] shrink-0 dark:border-[#1E293B] dark:bg-[#131926] dark:text-[#CBD5E1] dark:hover:bg-[#1E293B]"
                  >
                    {copiedEmail ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#16A34A] dark:text-[#4ADE80]" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Direct WhatsApp Row */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2.5 text-sm text-[#334155] dark:text-[#E2E8F0]">
                    <MessageCircle className="h-4 w-4 shrink-0 text-[#16A34A] dark:text-[#4ADE80]" />
                    <span className="truncate font-mono text-xs sm:text-sm">
                      {waDigits ? `+${waDigits}` : 'WhatsApp Direct'}
                    </span>
                  </div>
                  <a
                    href={directWaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#16A34A] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#15803D] shrink-0"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>Chat Now</span>
                  </a>
                </div>

                {/* Direct CV (PDF) Row */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2.5 text-sm text-[#334155] dark:text-[#E2E8F0]">
                    <FileText className="h-4 w-4 shrink-0 text-[#2563EB] dark:text-[#60A5FA]" />
                    <span className="truncate text-xs sm:text-sm">Curriculum Vitae (PDF)</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={onOpenCvModal}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white/90 px-3 py-1.5 text-xs font-medium text-[#334155] transition-colors hover:bg-[#F1F5F9] dark:border-[#1E293B] dark:bg-[#131926] dark:text-[#CBD5E1] dark:hover:bg-[#1E293B]"
                    >
                      <span>View</span>
                    </button>
                    <a
                      href={CV_PDF_PATH}
                      download={CV_DOWNLOAD_FILENAME}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#0F172A] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#1E293B] dark:bg-[#F8FAFC] dark:text-[#0F172A] dark:hover:bg-[#E2E8F0]"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>PDF</span>
                    </a>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-5 pt-2 text-sm font-medium text-[#475569] dark:text-[#94A3B8]">
                  <a
                    href={user?.html_url || `https://github.com/${profile.githubUsername}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 transition-colors hover:text-[#2563EB] dark:hover:text-[#60A5FA]"
                  >
                    <Github className="h-4 w-4" />
                    <span>GitHub</span>
                  </a>
                  <span aria-hidden="true" className="text-[#CBD5E1] dark:text-[#334155]">
                    /
                  </span>
                  <a
                    href={profile.linkedinUrl || 'https://www.linkedin.com/in/Nimrahghumman'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 transition-colors hover:text-[#2563EB] dark:hover:text-[#60A5FA]"
                  >
                    <Linkedin className="h-4 w-4" />
                    <span>LinkedIn</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Persisted LocalStorage Notes Summary */}
            {messages.length > 0 && (
              <div className="glass-surface mt-8 rounded-2xl border border-[#E2E8F0] p-5 dark:border-[#1E293B]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                    Your Saved Inquiries ({messages.length})
                  </span>
                  <button
                    type="button"
                    onClick={onClearMessages}
                    className="inline-flex items-center gap-1 text-xs text-[#64748B] transition-colors hover:text-[#DC2626] dark:text-[#94A3B8] dark:hover:text-[#F87171]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Clear</span>
                  </button>
                </div>
                <div className="mt-3 space-y-3 divide-y divide-[#E2E8F0] dark:divide-[#1E293B]">
                  {messages.slice(0, 3).map((item) => {
                    const itemWaUrl = buildWhatsAppUrl(
                      profile.whatsappNumber,
                      formatInquiryForWhatsApp(item)
                    );
                    return (
                      <div key={item.id} className="pt-2.5 first:pt-0">
                        <div className="flex items-center justify-between gap-2 text-xs text-[#64748B] dark:text-[#94A3B8]">
                          <span className="font-medium text-[#0F172A] dark:text-[#F8FAFC]">
                            {item.projectType}
                          </span>
                          <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                        </div>
                        <p className="mt-1 line-clamp-2 text-xs text-[#475569] dark:text-[#94A3B8]">
                          {item.message}
                        </p>
                        <a
                          href={itemWaUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-[#16A34A] hover:underline dark:text-[#4ADE80]"
                        >
                          <MessageCircle className="h-3 w-3" />
                          <span>Resend on WhatsApp</span>
                        </a>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </motion.div>

          {/* Right Column: Executive Glass WhatsApp Inquiry Form */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1], delay: 0.06 }}
            className="glass-surface rounded-2xl border border-[#E2E8F0] p-6 sm:p-9 lg:col-span-7 dark:border-[#1E293B]"
          >
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="mb-1.5 block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1]"
                  >
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ayesha Khan"
                    className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-white/90 px-3.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none dark:border-[#1E293B] dark:bg-[#0B0F17]/90 dark:text-[#F8FAFC] dark:placeholder:text-[#64748B] dark:focus:border-[#60A5FA]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="mb-1.5 block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1]"
                  >
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-white/90 px-3.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none dark:border-[#1E293B] dark:bg-[#0B0F17]/90 dark:text-[#F8FAFC] dark:placeholder:text-[#64748B] dark:focus:border-[#60A5FA]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-type"
                  className="mb-1.5 block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1]"
                >
                  Topic
                </label>
                <select
                  id="contact-type"
                  value={projectType}
                  onChange={(e) => setProjectType(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-white/90 px-3.5 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none dark:border-[#1E293B] dark:bg-[#0B0F17]/90 dark:text-[#F8FAFC] dark:focus:border-[#60A5FA]"
                >
                  {PROJECT_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="mb-1.5 block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1]"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell me about your project, timeline, or how we can collaborate..."
                  className="w-full rounded-xl border border-[#E2E8F0] bg-white/90 p-3.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none dark:border-[#1E293B] dark:bg-[#0B0F17]/90 dark:text-[#F8FAFC] dark:placeholder:text-[#64748B] dark:focus:border-[#60A5FA]"
                />
              </div>

              {error && (
                <p role="alert" className="text-xs font-medium text-[#DC2626] dark:text-[#F87171]">
                  {error}
                </p>
              )}

              {lastWhatsAppUrl && (
                <div
                  role="status"
                  className="flex flex-col justify-between gap-3 rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] p-4 text-xs text-[#166534] sm:flex-row sm:items-center dark:border-[#14532D] dark:bg-[#052E16]/80 dark:text-[#86EFAC]"
                >
                  <div>
                    <div className="font-semibold">
                      Inquiry saved &amp; ready for WhatsApp!
                    </div>
                    <p className="mt-0.5 opacity-90">
                      {usingPlaceholder
                        ? 'Update your real WhatsApp number in Admin Dashboard → Profile & Hero so messages arrive directly on your phone.'
                        : 'If WhatsApp did not open automatically, click the button to send your details.'}
                    </p>
                  </div>
                  <a
                    href={lastWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg bg-[#16A34A] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#15803D] whitespace-nowrap shrink-0"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>Open WhatsApp</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              )}

              {usingPlaceholder && !lastWhatsAppUrl && (
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B] dark:text-[#94A3B8]">
                  <span>
                    Configure your WhatsApp number (e.g. 923001234567) to receive messages directly.
                  </span>
                  <button
                    type="button"
                    onClick={onOpenAdmin}
                    className="font-medium text-[#2563EB] hover:underline dark:text-[#60A5FA]"
                  >
                    Set in Admin
                  </button>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                <span className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                  Saves locally &amp; forwards to WhatsApp
                </span>

                <button
                  type="submit"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#16A34A] px-6 py-2.5 text-sm font-semibold text-white shadow-[0_10px_24px_-10px_rgba(22,163,74,0.45)] transition-all hover:-translate-y-0.5 hover:bg-[#15803D] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16A34A]"
                >
                  <Send className="h-4 w-4" />
                  <span>Send on WhatsApp</span>
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
