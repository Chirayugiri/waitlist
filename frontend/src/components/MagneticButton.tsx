import { useEffect, useRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { attachMagneticHover } from "../animations/motion";

interface MagneticButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  magnetic?: boolean;
  strength?: number;
}

export function MagneticButton({
  children,
  magnetic = true,
  strength = 0.18,
  className = "",
  disabled,
  ...props
}: MagneticButtonProps) {
  const buttonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const el = buttonRef.current;
    if (!el || !magnetic || disabled) return;
    return attachMagneticHover(el, strength);
  }, [magnetic, strength, disabled]);

  return (
    <button
      ref={buttonRef}
      disabled={disabled}
      className={`group relative inline-flex items-center justify-center gap-2 transition-transform duration-200 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
