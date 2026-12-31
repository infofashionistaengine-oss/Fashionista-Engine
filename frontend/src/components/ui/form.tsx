"use client";
import { Minus, Plus } from "lucide-react";
import { useId, useState } from "react";

type Base = { label: string; hint?: string; error?: string; className?: string };
type InputProps = Base & Omit<React.ComponentProps<"input">, "className">;

/** Label, input, hint and error, wired together for screen readers */
export function Field({ label, hint, error, className = "", ...input }: InputProps) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block font-medium">{label}{!input.required && <span className="text-dim"> (optional)</span>}</label>
      <input id={id} aria-invalid={!!error} aria-describedby={error || hint ? `${id}-note` : undefined} className="field" {...input} />
      {(error || hint) && <p id={`${id}-note`} className={`mt-1.5 text-sm ${error ? "text-flame" : "text-dim"}`}>{error ?? hint}</p>}
    </div>
  );
}
export function Area({ label, hint, error, className = "", ...input }: Base & Omit<React.ComponentProps<"textarea">, "className">) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block font-medium">{label}{!input.required && <span className="text-dim"> (optional)</span>}</label>
      <textarea id={id} aria-invalid={!!error} aria-describedby={error || hint ? `${id}-note` : undefined} className="field" {...input} />
      {(error || hint) && <p id={`${id}-note`} className={`mt-1.5 text-sm ${error ? "text-flame" : "text-dim"}`}>{error ?? hint}</p>}
    </div>
  );
}
export function Select({ label, options, error, className = "", hideLabel, ...input }: Base & { hideLabel?: boolean; options: (string | [value: string, text: string])[] } & Omit<React.ComponentProps<"select">, "className">) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className={hideLabel ? "sr-only" : "mb-1.5 block font-medium"}>{label}</label>
      <select id={id} aria-invalid={!!error} aria-describedby={error ? `${id}-note` : undefined} className="field" {...input}>
        {options.map((o) => { const [value, text] = typeof o === "string" ? [o, o] : o; return <option key={value} value={value}>{text}</option>; })}
      </select>
      {error && <p id={`${id}-note`} className="mt-1.5 text-sm text-flame">{error}</p>}
    </div>
  );
}

/**
 * Checks a form when it is sent, then keeps each message next to its field until that field is changed.
 * `rules` returns a message, or nothing when the value is fine.
 */
export function useForm<T extends Record<string, string>>(start: T, rules: Partial<Record<keyof T, (value: string, all: T) => string | undefined | false>>) {
  const [values, setValues] = useState(start);
  const [errors, setErrors] = useState<Partial<Record<keyof T, string>>>({});
  const set = (name: keyof T, value: string) => { setValues((v) => ({ ...v, [name]: value })); setErrors((e) => ({ ...e, [name]: undefined })); };
  return {
    values, set, reset: (next: T = start) => { setValues(next); setErrors({}); },
    /** Spread on a Field, Area or Select */
    on: (name: keyof T & string) => ({ name, value: values[name], error: errors[name], onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => set(name, e.target.value) }),
    submit: (then: (values: T) => void) => (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const trimmed = Object.fromEntries(Object.entries(values).map(([k, v]) => [k, v.trim()])) as T;
      const found: Partial<Record<keyof T, string>> = {};
      for (const k of Object.keys(rules) as (keyof T)[]) { const message = rules[k]!(trimmed[k], trimmed); if (message) found[k] = message; }
      setErrors(found);
      const first = Object.keys(trimmed).find((k) => found[k]);
      if (first) (e.currentTarget.elements.namedItem(first) as HTMLElement | null)?.focus();
      else then(trimmed);
    },
  };
}
export const needed = (message: string) => (v: string) => !v && message;
export const isEmail = (v: string) => !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) && "Enter an email address like name@example.com.";
export const isPhone = (v: string) => !/^[6-9]\d{9}$/.test(v) && "Enter a 10-digit mobile number.";
export const isPincode = (v: string) => !/^[1-9]\d{5}$/.test(v) && "Enter a 6-digit PIN code.";

export function Quantity({ value, max, onChange, name }: { value: number; max: number; onChange: (n: number) => void; name: string }) {
  return (
    <div role="group" aria-label={`Quantity of ${name}`} className="inline-flex items-center rounded-[4px] border border-edge">
      <button type="button" aria-label="One less" disabled={value <= 1} onClick={() => onChange(value - 1)} className="icon-btn"><Minus className="size-4" /></button>
      <span aria-live="polite" className="min-w-8 text-center tabular-nums"><span key={value} className="inline-block animate-pop">{value}</span></span>
      <button type="button" aria-label="One more" disabled={value >= max} onClick={() => onChange(value + 1)} className="icon-btn"><Plus className="size-4" /></button>
    </div>
  );
}
