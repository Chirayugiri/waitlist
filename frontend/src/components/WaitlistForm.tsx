import { useEffect, useId, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronRight,
  Info,
  Loader2,
} from "lucide-react";
import { animateSuccessReveal } from "../animations/motion";
import { DROP_ITEMS, siteConfig, type DropItem } from "../config/site";
import { ApiClientError, submitWaitlistEntry } from "../services/api";
import type { WaitlistCreateResponse, WaitlistFormValues } from "../types/waitlist";
import { MagneticButton } from "./MagneticButton";

interface WaitlistFormProps {
  selectedItems: DropItem[];
  onToggleItem: (item: DropItem) => void;
  onSuccess?: (result: WaitlistCreateResponse) => void;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_REGEX = /^[+]?[\d\s().-]{7,25}$/;
const INSTAGRAM_REGEX = /^@?[A-Za-z0-9._]{1,30}$/;
const WAIST_SIZES = [26, 28, 30, 32, 34, 36] as const;

export function WaitlistForm({
  selectedItems,
  onToggleItem,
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
    watch,
    setError,
    clearErrors,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<WaitlistFormValues>({
    mode: "onBlur",
    defaultValues: {
      full_name: "",
      email: "",
      instagram_handle: "",
      whatsapp_number: "",
      waist_size_inches: "",
      desired_items: selectedItems,
      drop_consent: "",
      website: "",
    },
  });

  const dropConsent = watch("drop_consent");

  useEffect(() => {
    setValue("desired_items", selectedItems);
    if (selectedItems.length > 0) {
      clearErrors("desired_items");
    }
  }, [selectedItems, setValue, clearErrors]);

  useEffect(() => {
    if (submittedEntry) {
      animateSuccessReveal(successRef.current);
    }
  }, [submittedEntry]);

  const onSubmit = async (values: WaitlistFormValues) => {
    setServerError(null);

    if (selectedItems.length === 0) {
      setError("desired_items", {
        type: "manual",
        message: "Select at least one piece.",
      });
      return;
    }

    const consent = String(values.drop_consent).toLowerCase();
    if (consent !== "yes" && consent !== "no") {
      setError("drop_consent", {
        type: "manual",
        message: "Please select Yes or No.",
      });
      return;
    }

    try {
      const result = await submitWaitlistEntry({
        full_name: values.full_name.trim(),
        email: values.email.trim().toLowerCase(),
        instagram_handle: values.instagram_handle.trim(),
        whatsapp_number: values.whatsapp_number.trim(),
        waist_size_inches: Number(values.waist_size_inches),
        desired_items: selectedItems,
        drop_consent: consent === "yes",
        website: values.website || null,
      });

      setSubmittedEntry(result);
      onSuccess?.(result);
    } catch (error) {
      if (error instanceof ApiClientError) {
        if (error.code === "DUPLICATE_EMAIL" || error.status === 409) {
          setServerError({ message: error.message, isDuplicate: true });
          setError("email", { type: "server", message: "Already registered." });
          return;
        }

        if (error.code === "VALIDATION_ERROR" && error.details.length > 0) {
          const validFields = new Set([
            "full_name",
            "email",
            "instagram_handle",
            "whatsapp_number",
            "waist_size_inches",
            "desired_items",
            "drop_consent",
          ]);
          for (const detail of error.details) {
            if (validFields.has(detail.field)) {
              setError(detail.field as keyof WaitlistFormValues, {
                type: "server",
                message: detail.message,
              });
            }
          }
        }

        setServerError({ message: error.message, isDuplicate: false });
        return;
      }

      setServerError({
        message: "Something went wrong. Please try again.",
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
        className="rounded-xl border border-hot/40 bg-blood/[0.14] px-5 py-7 text-center"
      >
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-hot/55 bg-hot/15">
          <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5 text-mist" aria-hidden="true">
            <path
              d="M5 12.5L9.5 17L19 7.5"
              stroke="currentColor"
              strokeWidth="2.3"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="checkmark-draw"
            />
          </svg>
        </div>

        <h2 className="mt-4 font-display text-xl font-semibold tracking-tight text-mist">
          {siteConfig.form.successTitle}
        </h2>
        <p className="mx-auto mt-1.5 max-w-xs text-xs leading-relaxed text-ash sm:text-sm">
          {siteConfig.form.successBody}
        </p>

        <div className="mx-auto mt-5 grid max-w-xs grid-cols-2 gap-2 text-left font-mono text-[11px]">
          <div className="rounded-lg border border-line-subtle bg-black/50 px-3 py-2">
            <span className="block text-[10px] uppercase text-muted">Spot</span>
            <span className="tabular-nums text-mist">
              #{submittedEntry.position.toLocaleString()}
            </span>
          </div>
          <div className="rounded-lg border border-line-subtle bg-black/50 px-3 py-2">
            <span className="block text-[10px] uppercase text-muted">IG</span>
            <span className="block truncate text-mist">{submittedEntry.instagram_handle}</span>
          </div>
          <div className="col-span-2 rounded-lg border border-line-subtle bg-black/50 px-3 py-2">
            <span className="block text-[10px] uppercase text-muted">Selected</span>
            <span className="text-mist">{submittedEntry.desired_items.join(" · ")}</span>
          </div>
          <div className="col-span-2 rounded-lg border border-line-subtle bg-black/50 px-3 py-2">
            <span className="block text-[10px] uppercase text-muted">Waist</span>
            <span className="text-mist">{submittedEntry.waist_size_inches}&quot;</span>
          </div>
        </div>

        <div className="mt-4 inline-flex items-center gap-1.5 font-mono text-[10px] text-ash">
          <CheckCircle2 className="h-3.5 w-3.5 text-hot" />
          <span className="truncate">{submittedEntry.email}</span>
        </div>

        <div>
          <button
            type="button"
            onClick={() => {
              setSubmittedEntry(null);
              setServerError(null);
              reset({
                full_name: "",
                email: "",
                instagram_handle: "",
                whatsapp_number: "",
                waist_size_inches: "",
                desired_items: selectedItems,
                drop_consent: "",
                website: "",
              });
            }}
            className="mt-4 font-mono text-[10px] uppercase tracking-wider text-muted underline-offset-4 transition-colors hover:text-mist hover:underline"
          >
            Submit another entry
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-3.5">
      {/* Hidden honeypot */}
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
          className={`flex items-start gap-2 rounded-lg border px-3 py-2.5 text-xs sm:text-sm ${
            serverError.isDuplicate
              ? "border-steel/60 bg-steel/20 text-mist"
              : "border-hot/45 bg-hot/15 text-red-100"
          }`}
        >
          {serverError.isDuplicate ? (
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-300" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
          )}
          <span className="leading-snug">{serverError.message}</span>
        </div>
      )}

      {/* Name & Email */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label
            htmlFor={`${formId}-name`}
            className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-ash"
          >
            Name <span className="text-hot">*</span>
          </label>
          <div className="rv-input rounded-lg" data-invalid={Boolean(errors.full_name)}>
            <input
              id={`${formId}-name`}
              type="text"
              autoComplete="name"
              placeholder="Your name"
              aria-invalid={Boolean(errors.full_name)}
              disabled={isSubmitting}
              className="w-full rounded-lg bg-transparent px-3 py-2.5 text-sm text-mist placeholder:text-muted focus:outline-none disabled:opacity-60"
              {...register("full_name", {
                required: "Enter your name.",
                minLength: { value: 2, message: "At least 2 characters." },
                maxLength: { value: 120, message: "Too long." },
                validate: (v) => v.trim().length >= 2 || "Enter your name.",
              })}
            />
          </div>
          {errors.full_name && (
            <p className="mt-1 text-[11px] text-red-400">{errors.full_name.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor={`${formId}-email`}
            className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-ash"
          >
            Email <span className="text-hot">*</span>
          </label>
          <div className="rv-input rounded-lg" data-invalid={Boolean(errors.email)}>
            <input
              id={`${formId}-email`}
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              aria-invalid={Boolean(errors.email)}
              disabled={isSubmitting}
              className="w-full rounded-lg bg-transparent px-3 py-2.5 text-sm text-mist placeholder:text-muted focus:outline-none disabled:opacity-60"
              {...register("email", {
                required: "Enter your email.",
                maxLength: { value: 255, message: "Too long." },
                pattern: { value: EMAIL_REGEX, message: "Invalid email address." },
              })}
            />
          </div>
          {errors.email && (
            <p className="mt-1 text-[11px] text-red-400">{errors.email.message}</p>
          )}
        </div>
      </div>

      {/* Instagram & WhatsApp */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label
            htmlFor={`${formId}-instagram`}
            className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-ash"
          >
            Instagram handle <span className="text-hot">*</span>
          </label>
          <div
            className="rv-input flex items-center rounded-lg"
            data-invalid={Boolean(errors.instagram_handle)}
          >
            <span className="select-none pl-3 font-mono text-sm text-muted">@</span>
            <input
              id={`${formId}-instagram`}
              type="text"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="yourhandle"
              aria-invalid={Boolean(errors.instagram_handle)}
              disabled={isSubmitting}
              className="w-full rounded-lg bg-transparent py-2.5 pl-1 pr-3 text-sm text-mist placeholder:text-muted focus:outline-none disabled:opacity-60"
              {...register("instagram_handle", {
                required: "Enter your Instagram.",
                pattern: {
                  value: INSTAGRAM_REGEX,
                  message: "Letters, numbers, . or _ only.",
                },
              })}
            />
          </div>
          {errors.instagram_handle && (
            <p className="mt-1 text-[11px] text-red-400">{errors.instagram_handle.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor={`${formId}-whatsapp`}
            className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-ash"
          >
            WhatsApp <span className="text-hot">*</span>
          </label>
          <div className="rv-input rounded-lg" data-invalid={Boolean(errors.whatsapp_number)}>
            <input
              id={`${formId}-whatsapp`}
              type="tel"
              autoComplete="tel"
              placeholder="+91 98765 43210"
              aria-invalid={Boolean(errors.whatsapp_number)}
              disabled={isSubmitting}
              className="w-full rounded-lg bg-transparent px-3 py-2.5 text-sm text-mist placeholder:text-muted focus:outline-none disabled:opacity-60"
              {...register("whatsapp_number", {
                required: "Enter your WhatsApp.",
                validate: (val) => {
                  const trimmed = val.trim();
                  if (!PHONE_REGEX.test(trimmed)) {
                    return "Invalid phone number.";
                  }
                  const digits = trimmed.replace(/\D/g, "");
                  if (digits.length < 7 || digits.length > 15) {
                    return "7–15 digits required.";
                  }
                  return true;
                },
              })}
            />
          </div>
          {errors.whatsapp_number && (
            <p className="mt-1 text-[11px] text-red-400">{errors.whatsapp_number.message}</p>
          )}
        </div>
      </div>

      {/* Waist size */}
      <div>
        <label
          htmlFor={`${formId}-waist-size`}
          className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-ash"
        >
          Waist size <span className="text-hot">*</span>
          <span className="ml-1.5 normal-case tracking-normal text-muted">inches</span>
        </label>
        <div className="rv-input flex items-center rounded-lg" data-invalid={Boolean(errors.waist_size_inches)}>
          <select
            id={`${formId}-waist-size`}
            defaultValue=""
            aria-invalid={Boolean(errors.waist_size_inches)}
            aria-describedby={`${formId}-waist-hint${errors.waist_size_inches ? ` ${formId}-waist-error` : ""}`}
            disabled={isSubmitting}
            className="w-full rounded-lg bg-[#0c0c10] px-3 py-2.5 text-sm text-mist [color-scheme:dark] focus:outline-none disabled:opacity-60"
            {...register("waist_size_inches", {
              required: "Choose your waist size in inches.",
              setValueAs: (value: string) => value === "" ? "" : Number(value),
              validate: (value) =>
                (typeof value === "number" && WAIST_SIZES.includes(value as (typeof WAIST_SIZES)[number])) ||
                "Choose one of the listed waist sizes.",
            })}
          >
            <option value="" disabled>Select size</option>
            {WAIST_SIZES.map((size) => (
              <option key={size} value={size}>{size} inches</option>
            ))}
          </select>
        </div>
        <p id={`${formId}-waist-hint`} className="mt-1 text-[10px] text-muted">
          Select your waist size in inches.
        </p>
        {errors.waist_size_inches && (
          <p id={`${formId}-waist-error`} className="mt-1 text-[11px] text-red-400">
            {errors.waist_size_inches.message}
          </p>
        )}
      </div>

      {/* What do you want? */}
      <fieldset>
        <legend className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-ash">
          What do you want? <span className="text-hot">*</span>
        </legend>

        <div className="grid grid-cols-1 gap-2 min-[360px]:grid-cols-3">
          {DROP_ITEMS.map((item) => {
            const active = selectedItems.includes(item);
            return (
              <button
                key={item}
                type="button"
                role="checkbox"
                aria-checked={active}
                disabled={isSubmitting}
                onClick={() => onToggleItem(item)}
                className={`flex items-center justify-between rounded-lg border px-2.5 py-2.5 text-left text-xs font-medium transition-all disabled:opacity-60 sm:px-3 sm:text-sm ${
                  active
                    ? "border-hot/85 bg-blood/30 text-mist"
                    : "border-line-subtle bg-black/60 text-ash hover:border-line-strong hover:text-mist"
                }`}
              >
                <span>{item}</span>
                <span
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                    active ? "border-hot bg-hot text-white" : "border-line-strong"
                  }`}
                >
                  {active && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
                </span>
              </button>
            );
          })}
        </div>
        {errors.desired_items && (
          <p className="mt-1 text-[11px] text-red-400">{errors.desired_items.message}</p>
        )}
      </fieldset>

      {/* Consent */}
      <fieldset>
        <legend className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-ash">
          I agree to get messages about drops <span className="text-hot">*</span>
        </legend>

        <div className="grid grid-cols-2 gap-2">
          {(["Yes", "No"] as const).map((option) => {
            const selected = dropConsent === option;
            return (
              <label
                key={option}
                className={`flex cursor-pointer items-center justify-between rounded-lg border px-3.5 py-2 text-xs font-medium transition-all sm:text-sm ${
                  selected
                    ? "border-hot/85 bg-blood/25 text-mist"
                    : "border-line-subtle bg-black/60 text-ash hover:border-line-strong hover:text-mist"
                }`}
              >
                <span>{option}</span>
                <input
                  type="radio"
                  value={option}
                  checked={selected}
                  onChange={() => {
                    setValue("drop_consent", option, { shouldValidate: true, shouldDirty: true });
                    clearErrors("drop_consent");
                  }}
                  disabled={isSubmitting}
                  className="h-3.5 w-3.5 accent-[#C2141B]"
                />
              </label>
            );
          })}
        </div>
        {errors.drop_consent && (
          <p className="mt-1 text-[11px] text-red-400">{errors.drop_consent.message}</p>
        )}
      </fieldset>

      <MagneticButton
        type="submit"
        disabled={isSubmitting}
        className="rv-cta w-full rounded-lg px-5 py-3 font-display text-xs font-semibold uppercase tracking-[0.1em] text-white"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Joining...</span>
          </>
        ) : (
          <>
            <span>{siteConfig.form.submitLabel}</span>
            <ChevronRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </>
        )}
      </MagneticButton>

      <p className="text-center text-[11px] text-muted">
        Only drop alerts. Never spam.
      </p>
    </form>
  );
}
