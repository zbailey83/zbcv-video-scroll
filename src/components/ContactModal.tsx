import { useEffect, useState, type FormEvent } from 'react';
import { ArrowUpRight, Check, X } from 'lucide-react';
import { PROFILE } from '../data/projects';

interface ContactModalProps {
  open: boolean;
  onClose: () => void;
}

const TOPICS = [
  'Local SEO / AEO / GEO',
  'AI Systems & Automation',
  'Digital Media / DistroPixel',
  'Collaboration / Advisory',
];

export function ContactModal({ open, onClose }: ContactModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState(TOPICS[0]);
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSubmitted(true);
  };

  const resetAndClose = () => {
    setSubmitted(false);
    setName('');
    setEmail('');
    setMessage('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Contact Zach Bailey"
      onClick={(e) => {
        if (e.target === e.currentTarget) resetAndClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0a0a0b]/95 p-4 md:p-8"
    >
      <div className="w-full max-w-[640px] border border-[rgba(244,241,234,0.14)] bg-[#0a0a0b] text-[#f4f1ea]">
        <div className="flex items-center justify-between border-b border-[rgba(244,241,234,0.14)] px-6 py-4">
          <span className="font-mono-tech text-[11.5px] tracking-[0.06em] text-[#8d8b86]">
            DIRECT INQUIRY · ZACH BAILEY
          </span>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label="Close contact form"
            className="flex h-8 items-center gap-1.5 rounded-full border border-[rgba(244,241,234,0.45)] px-3.5 text-[11.5px] font-medium tracking-[0.06em] text-[#f4f1ea] transition-colors hover:bg-[#f4f1ea] hover:text-[#0a0a0b] cursor-pointer"
          >
            CLOSE
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="p-6 md:p-8">
          {submitted ? (
            <div className="space-y-5 py-6">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[rgba(244,241,234,0.35)] text-[#f4f1ea]">
                <Check className="h-4 w-4" />
              </div>
              <h2 className="text-[28px] font-normal tracking-[-0.03em]">Note received.</h2>
              <p className="max-w-[44ch] text-[14.5px] leading-[1.6] text-[#8d8b86]">
                Thanks, {name}. Your note regarding <span className="text-[#f4f1ea]">{topic}</span>{' '}
                has been queued. For immediate scheduling, you can also reach Zach directly via{' '}
                <a
                  href="https://zachbcv.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="border-b border-[rgba(244,241,234,0.45)] text-[#f4f1ea]"
                >
                  zachbcv.com
                </a>
                .
              </p>
              <button
                type="button"
                onClick={resetAndClose}
                className="inline-flex h-9 items-center rounded-full bg-[#f4f1ea] px-5 text-[12px] font-medium tracking-[0.06em] text-[#0a0a0b] transition-opacity hover:opacity-85 cursor-pointer"
              >
                RETURN TO STAGE
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <h2 className="text-[clamp(26px,3vw,36px)] font-normal leading-[1.08] tracking-[-0.035em]">
                  Start a project or conversation.
                </h2>
                <p className="mt-2 text-[13.5px] leading-[1.55] text-[#8d8b86]">
                  {PROFILE.location} — Available for search architecture, AI operational systems,
                  and digital media work.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block space-y-1.5">
                  <span className="font-mono-tech text-[10.5px] tracking-[0.07em] text-[#8d8b86]">
                    NAME
                  </span>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full border border-[rgba(244,241,234,0.18)] bg-transparent px-3.5 py-2.5 text-[14px] text-[#f4f1ea] placeholder:text-[#8d8b86]/60 focus:border-[#f4f1ea] focus:outline-none"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="font-mono-tech text-[10.5px] tracking-[0.07em] text-[#8d8b86]">
                    EMAIL
                  </span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full border border-[rgba(244,241,234,0.18)] bg-transparent px-3.5 py-2.5 text-[14px] text-[#f4f1ea] placeholder:text-[#8d8b86]/60 focus:border-[#f4f1ea] focus:outline-none"
                  />
                </label>
              </div>

              <div className="space-y-1.5">
                <span className="font-mono-tech block text-[10.5px] tracking-[0.07em] text-[#8d8b86]">
                  FOCUS
                </span>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {TOPICS.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setTopic(item)}
                      className={`border px-3 py-2 text-left text-[12.5px] transition-colors cursor-pointer ${
                        topic === item
                          ? 'border-[#f4f1ea] bg-[#f4f1ea] text-[#0a0a0b] font-medium'
                          : 'border-[rgba(244,241,234,0.16)] text-[#f4f1ea]/80 hover:border-[rgba(244,241,234,0.45)]'
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              <label className="block space-y-1.5">
                <span className="font-mono-tech text-[10.5px] tracking-[0.07em] text-[#8d8b86]">
                  PROJECT BRIEF
                </span>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share context, timeline, or goals..."
                  className="w-full resize-none border border-[rgba(244,241,234,0.18)] bg-transparent px-3.5 py-2.5 text-[14px] text-[#f4f1ea] placeholder:text-[#8d8b86]/60 focus:border-[#f4f1ea] focus:outline-none"
                />
              </label>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                <a
                  href="https://zachbcv.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono-tech inline-flex items-center gap-1 text-[11px] tracking-[0.05em] text-[#8d8b86] transition-colors hover:text-[#f4f1ea]"
                >
                  ZACHBCV.COM
                  <ArrowUpRight className="h-3 w-3" />
                </a>
                <button
                  type="submit"
                  className="inline-flex h-9 items-center gap-2 rounded-full bg-[#f4f1ea] px-6 text-[12px] font-medium tracking-[0.06em] text-[#0a0a0b] transition-opacity hover:opacity-85 cursor-pointer"
                >
                  SEND MESSAGE →
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
