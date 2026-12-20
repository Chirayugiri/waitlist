import { useEffect, useId, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { AlertCircle, ArrowRight, CheckCircle2, Info, Loader2 } from "lucide-react";
import { animateSuccessReveal } from "../animations/motion";
import { INTEREST_OPTIONS } from "../config/site";
import { ApiClientError, submitWaitlistEntry } from "../services/api";
import type { WaitlistCreateResponse, WaitlistFormValues } from "../types/waitlist";
import { MagneticButton } from "./MagneticButton";

interface WaitlistFormProps {
  initialEmail?: string;
  submitLabel?: string;
  compact?: boolean;
  onSuccess?: (result: WaitlistCreateResponse) => void;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_REGEX = /^[+]?[\d\s().-]{7,25}$/;

export function WaitlistForm({
  initialEmail = "",
  submitLabel = "Get Early Access",
  compact = false,
  onSuccess,
}: WaitlistFormProps) {
  const formId = useId();
  const successRef = useRef<HTMLDivElement | null>(null);
  const [submittedEntry, setSubmittedEntry] = useState<WaitlistCreateResponse | null>(null);
  const [serverError, setServerError] = useState<{
    message: string;
    isDuplicate: boolean;
  } | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<WaitlistFormValues>({
    mode: "onBlur",
    defaultValues: {
      full_name: "",
      email: initialEmail,
      phone_number: "",
      interest: "",
      website: "",
    },
  });

  useEffect(() => {
    if (initialEmail) {
      setValue("email", initialEmail, { shouldValidate: true });
    }
  }, [initialEmail, setValue]);

  useEffect(() => {
    if (submittedEntry) {
      animateSuccessReveal(successRef.current);
    }
  }, [submittedEntry]);

  const onSubmit = async (values: WaitlistFormValues) => {
    setServerError(null);

    try {
      const result = await submitWaitlistEntry({
        full_name: values.full_name.trim(),
        email: values.email.trim().toLowerCase(),
        phone_number: values.phone_number.trim() || null,
        interest: values.interest || null,
        website: values.website || null,
      });

      setSubmittedEntry(result);
      onSuccess?.(result);
    } catch (error) {
      if (error instanceof ApiClientError) {
        if (error.code === "DUPLICATE_EMAIL" || error.status === 409) {
          setServerError({
            message: error.message,
            isDuplicate: true,
          });
          setError("email", { type: "server", message: "Already registered on the waitlist." });
          return;
        }

        if (error.code === "VALIDATION_ERROR" && error.details.length > 0) {
          for (const detail of error.details) {
            if (
              detail.field === "full_name" ||
              detail.field === "email" ||
              detail.field === "phone_number" ||
              detail.field === "interest"
            ) {
              setError(detail.field, { type: "server", message: detail.message });
            }
          }
        }

        setServerError({
          message: error.message,
          isDuplicate: false,
        });
        return;
      }

      setServerError({
        message: "Something went wrong while submitting. Please try again.",
        isDuplicate: false,
      });
    }
  };

  if (submittedEntry) {
    return (
      <div
        ref={successRef}
        role="status"
        aria-live="polite"
        className="rounded-2xl border border-emerald-400/20 bg-emerald-400/[0.04] p-6 text-center sm:p-8"
      >
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-emerald-400/30 bg-emerald-400/10">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="h-6 w-6 text-emerald-400"
            aria-hidden="true"
          >
            <path
              d="M5 12.5L9.5 17L19 7.5"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="checkmark-draw"
            />
          </svg>
        </div>

        <h3 className="mt-4 font-display text-xl font-semibold tracking-tight text-ink-primary">
          You&apos;re on the list, {submittedEntry.full_name.split(" ")[0]}.
        </h3>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-ink-secondary">
          We registered <span className="font-medium text-ink-primary">{submittedEntry.email}</span>
          . Your invite will arrive as soon as your cohort opens.
        </p>

        <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-line-subtle bg-white/[0.03] px-3.5 py-1.5 font-mono text-xs tabular-nums text-ink-secondary">
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
          Position #{submittedEntry.position.toLocaleString()} in queue
        </div>

        <div className="mt-6">
          <button
            type="button"
            onClick={() => {
              setSubmittedEntry(null);
              setServerError(null);
              reset({
                full_name: "",
                email: "",
                phone_number: "",
                interest: "",
                website: "",
              });
            }}
            className="text-xs font-medium text-ink-muted underline-offset-4 transition-colors hover:text-ink-primary hover:underline"
          >
            Register another email
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className={compact ? "space-y-4" : "space-y-5"}
    >
      {/* Honeypot bot trap — hidden visually and from assistive tech */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-[-9999px] h-px w-px overflow-hidden opacity-0"
      >
        <label htmlFor={`${formId}-website`}>Website</label>
        <input
          id={`${formId}-website`}
          type="text"
          tabIndex={-1}
          autoComplete="off"
          {...register("website")}
        />
      </div>

      {serverError && (
        <div
          role={serverError.isDuplicate ? "status" : "alert"}
          aria-live="polite"
          className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-sm ${
            serverError.isDuplicate
              ? "border-accent-blue/30 bg-accent-blue/[0.08] text-blue-100"
              : "border-red-400/25 bg-red-400/[0.07] text-red-100"
          }`}
        >
          {serverError.isDuplicate ? (
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-accent-blue" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
          )}
          <span className="leading-snug">{serverError.message}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Full name */}
        <div>
          <label
            htmlFor={`${formId}-name`}
            className="mb-1.5 block text-xs font-medium text-ink-secondary"
          >
            Full name <span className="text-accent-blue">*</span>
          </label>
          <div className="input-shell rounded-xl" data-invalid={Boolean(errors.full_name)}>
            <input
              id={`${formId}-name`}
              type="text"
              autoComplete="name"
              placeholder="Maya Lin"
              aria-invalid={Boolean(errors.full_name)}
              aria-describedby={errors.full_name ? `${formId}-name-error` : undefined}
              disabled={isSubmitting}
              className="w-full rounded-xl bg-transparent px-3.5 py-2.5 text-sm text-ink-primary placeholder:text-ink-muted focus:outline-none disabled:opacity-60"
              {...register("full_name", {
                required: "Please enter your full name.",
                minLength: {
                  value: 2,
                  message: "Name must be at least 2 characters.",
                },
                maxLength: {
                  value: 120,
                  message: "Name must be 120 characters or fewer.",
                },
                validate: (val) =>
                  val.trim().length >= 2 || "Please enter your full name.",
              })}
            />
          </div>
          {errors.full_name && (
            <p id={`${formId}-name-error`} className="mt-1.5 text-xs text-red-400">
              {errors.full_name.message}
            </p>
          )}
        </div>

        {/* Email */}
        <div>
          <label
            htmlFor={`${formId}-email`}
            className="mb-1.5 block text-xs font-medium text-ink-secondary"
          >
            Work email <span className="text-accent-blue">*</span>
          </label>
          <div className="input-shell rounded-xl" data-invalid={Boolean(errors.email)}>
            <input
              id={`${formId}-email`}
              type="email"
              autoComplete="email"
              placeholder="maya@company.com"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? `${formId}-email-error` : undefined}
              disabled={isSubmitting}
              className="w-full rounded-xl bg-transparent px-3.5 py-2.5 text-sm text-ink-primary placeholder:text-ink-muted focus:outline-none disabled:opacity-60"
              {...register("email", {
                required: "Please enter your email address.",
                maxLength: {
                  value: 255,
                  message: "Email address is too long.",
                },
                pattern: {
                  value: EMAIL_REGEX,
                  message: "Please enter a valid email address.",
                },
              })}
            />
          </div>
          {errors.email && (
            <p id={`${formId}-email-error`} className="mt-1.5 text-xs text-red-400">
              {errors.email.message}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Optional phone number */}
        <div>
          <label
            htmlFor={`${formId}-phone`}
            className="mb-1.5 flex items-center justify-between text-xs font-medium text-ink-secondary"
          >
            <span>Phone number</span>
            <span className="font-normal text-ink-muted">Optional</span>
          </label>
          <div className="input-shell rounded-xl" data-invalid={Boolean(errors.phone_number)}>
            <input
              id={`${formId}-phone`}
              type="tel"
              autoComplete="tel"
              placeholder="+1 (415) 555-0192"
              aria-invalid={Boolean(errors.phone_number)}
              aria-describedby={errors.phone_number ? `${formId}-phone-error` : undefined}
              disabled={isSubmitting}
              className="w-full rounded-xl bg-transparent px-3.5 py-2.5 text-sm text-ink-primary placeholder:text-ink-muted focus:outline-none disabled:opacity-60"
              {...register("phone_number", {
                validate: (val) => {
                  const trimmed = val.trim();
                  if (!trimmed) return true;
                  if (!PHONE_REGEX.test(trimmed)) {
                    return "Please enter a valid phone number.";
                  }
                  const digits = trimmed.replace(/\D/g, "");
                  if (digits.length < 7 || digits.length > 15) {
                    return "Enter between 7 and 15 digits.";
                  }
                  return true;
                },
              })}
            />
          </div>
          {errors.phone_number && (
            <p id={`${formId}-phone-error`} className="mt-1.5 text-xs text-red-400">
              {errors.phone_number.message}
            </p>
          )}
        </div>

        {/* Optional interest / role */}
        <div>
          <label
            htmlFor={`${formId}-interest`}
            className="mb-1.5 flex items-center justify-between text-xs font-medium text-ink-secondary"
          >
            <span>Role / interest</span>
            <span className="font-normal text-ink-muted">Optional</span>
          </label>
          <div className="input-shell rounded-xl" data-invalid={Boolean(errors.interest)}>
            <select
              id={`${formId}-interest`}
              aria-invalid={Boolean(errors.interest)}
              disabled={isSubmitting}
              className="kestrel-select w-full rounded-xl bg-transparent px-3.5 py-2.5 text-sm text-ink-primary focus:outline-none disabled:opacity-60"
              {...register("interest")}
            >
              <option value="">Select your role</option>
              {INTEREST_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <MagneticButton
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-xl bg-ink-primary px-5 py-3 text-sm font-semibold text-canvas shadow-[0_10px_30px_-10px_rgba(79,124,255,0.45)] transition-colors hover:bg-white"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Reserving your spot...
          </>
        ) : (
          <>
            <span>{submitLabel}</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </>
        )}
      </MagneticButton>
    </form>
  );
}
