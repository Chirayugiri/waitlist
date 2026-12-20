import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import type { WaitlistCreateResponse } from "../types/waitlist";
import { BrandMark } from "./BrandMark";
import { WaitlistForm } from "./WaitlistForm";

interface WaitlistModalProps {
  open: boolean;
  initialEmail: string;
  onClose: () => void;
  onSuccess: (result: WaitlistCreateResponse) => void;
}

export function WaitlistModal({
  open,
  initialEmail,
  onClose,
  onSuccess,
}: WaitlistModalProps) {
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
      aria-labelledby="waitlist-modal-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) {
          onClose();
        }
      }}
      className="kestrel-dialog m-auto w-[min(92vw,560px)] rounded-2xl border border-line-strong bg-surface p-0 text-ink-primary shadow-2xl"
    >
      <div className="relative p-6 sm:p-8">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close registration modal"
          className="absolute right-4 top-4 rounded-lg p-2 text-ink-muted transition-colors hover:bg-white/[0.06] hover:text-ink-primary"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2.5">
          <BrandMark className="h-6 w-6" />
          <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
            Early Access
          </span>
        </div>

        <h2
          id="waitlist-modal-title"
          className="mt-4 font-display text-2xl font-semibold tracking-tight text-ink-primary"
        >
          Claim your waitlist spot
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
          Tell us who you are so we can prioritize your cohort invite.
        </p>

        <div className="mt-6">
          <WaitlistForm
            initialEmail={initialEmail}
            submitLabel="Complete Registration"
            compact
            onSuccess={onSuccess}
          />
        </div>
      </div>
    </dialog>
  );
}
