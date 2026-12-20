import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { siteConfig } from "../config/site";

interface PrivacyModalProps {
  open: boolean;
  onClose: () => void;
}

export function PrivacyModal({ open, onClose }: PrivacyModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="privacy-modal-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) {
          onClose();
        }
      }}
      className="kestrel-dialog m-auto w-[min(92vw,580px)] rounded-2xl border border-line-strong bg-surface p-0 text-ink-primary shadow-2xl"
    >
      <div className="relative max-h-[85svh] overflow-y-auto p-6 sm:p-8">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close privacy policy"
          className="absolute right-4 top-4 rounded-lg p-2 text-ink-muted transition-colors hover:bg-white/[0.06] hover:text-ink-primary"
        >
          <X className="h-4 w-4" />
        </button>

        <p className="font-mono text-[11px] uppercase tracking-wider text-accent-blue">
          Privacy Policy
        </p>
        <h2
          id="privacy-modal-title"
          className="mt-2 font-display text-2xl font-semibold tracking-tight text-ink-primary"
        >
          {siteConfig.brand.name} Privacy Notice
        </h2>
        <p className="mt-1 text-xs text-ink-muted">
          Last updated {siteConfig.privacyPolicy.updatedAt}
        </p>

        <div className="mt-6 space-y-5 border-t border-line-subtle pt-5">
          {siteConfig.privacyPolicy.sections.map((section) => (
            <section key={section.title}>
              <h3 className="text-sm font-semibold text-ink-primary">{section.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
                {section.body}
              </p>
            </section>
          ))}
        </div>

        <div className="mt-7 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-line-strong bg-white/[0.04] px-4 py-2 text-xs font-medium text-ink-primary transition-colors hover:bg-white/[0.08]"
          >
            Close
          </button>
        </div>
      </div>
    </dialog>
  );
}
