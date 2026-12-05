import { useId } from "react";
import type { InputHTMLAttributes } from "react";

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  hint?: string;
  error?: string;
};

export function Input({
  label,
  hint,
  error,
  className = "",
  ...props
}: InputProps) {
  const id = useId();
  const messageId = `${id}-message`;
  const message = error ?? hint;

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label htmlFor={id} className="text-[13px] font-semibold text-navy">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={message ? messageId : undefined}
        className={`h-[52px] rounded-2xl border bg-card px-4 text-[15px] font-medium text-slate-ink placeholder:text-muted focus:outline-2 focus:outline-offset-2 focus:outline-navy ${
          error ? "border-danger" : "border-field"
        }`}
        {...props}
      />
      {message && (
        <p
          id={messageId}
          className={`text-xs ${error ? "text-danger" : "text-muted"}`}
        >
          {message}
        </p>
      )}
    </div>
  );
}