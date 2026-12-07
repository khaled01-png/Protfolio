import {AnimatePresence, motion} from 'motion/react';
import {Check, Copy, ExternalLink, Mail, X} from 'lucide-react';
import {useEffect, useState} from 'react';
import {usePortfolioContent} from '../context/PortfolioContext';
import {SEED_SITE_SETTINGS} from '../db/seedData';
import {copyTextToClipboard} from '../lib/clipboard';

const OPEN_EMAIL_MODAL_EVENT = 'open-email-modal';

export function openEmailModal() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(OPEN_EMAIL_MODAL_EVENT));
  }
}

export function EmailModal() {
  const {settings} = usePortfolioContent();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const handleOpen = () => {
      setCopied(false);
      setOpen(true);
    };
    window.addEventListener(OPEN_EMAIL_MODAL_EVENT, handleOpen);
    return () => window.removeEventListener(OPEN_EMAIL_MODAL_EVENT, handleOpen);
  }, []);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open]);

  const email = settings?.email || SEED_SITE_SETTINGS.email;
  if (!email) return null;

  const gmailComposeUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}`;

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(email);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="email-modal-title"
          initial={{opacity: 0}}
          animate={{opacity: 1}}
          exit={{opacity: 0}}
          transition={{duration: 0.18}}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm no-print"
          onClick={() => setOpen(false)}
        >
          <motion.div
            initial={{opacity: 0, y: 12, scale: 0.98}}
            animate={{opacity: 1, y: 0, scale: 1}}
            exit={{opacity: 0, y: 8, scale: 0.98}}
            transition={{duration: 0.2, ease: [0.16, 1, 0.3, 1]}}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-hairline bg-surface p-5 sm:p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-xs text-accent">Direct Contact</p>
                <h2
                  id="email-modal-title"
                  className="mt-1 font-display text-lg font-semibold tracking-tight text-ink"
                >
                  Send an Email
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close email dialog"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-hairline bg-surface-elevated text-ink-muted hover:text-ink transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-hairline bg-surface-elevated px-3.5 py-2.5">
              <span className="truncate font-mono text-xs sm:text-sm text-ink select-all">
                {email}
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-hairline bg-surface px-2.5 py-1.5 text-xs font-medium text-ink transition-colors hover:border-ink/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>

            <div className="mt-4 flex flex-col gap-2.5">
              <a
                href={gmailComposeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-canvas transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                <span>Compose in Gmail</span>
                <ExternalLink className="h-3.5 w-3.5 opacity-75" aria-hidden="true" />
              </a>

              <a
                href={`mailto:${email}`}
                className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-hairline bg-surface-elevated px-4 py-2 text-xs font-medium text-ink transition-colors hover:border-ink/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <Mail className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
                <span>Open Default Mail App</span>
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
