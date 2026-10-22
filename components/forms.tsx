"use client";

import { Check, Star } from "lucide-react";
import Link from "next/link";
import { createContext, useActionState, useContext, useEffect, useRef, useState } from "react";
import type { FormState } from "@/lib/actions";
import { cn, inputClass, signalButton } from "@/lib/utils";

// Server-rendered pages compose these fields; ActionForm shares the action's result with them.
const FormContext = createContext<FormState>({ ok: false });

export function ActionForm({
  action,
  submitLabel,
  children,
  done,
}: {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  submitLabel: string;
  children: React.ReactNode;
  done?: { href: string; label: string };
}) {
  const [state, formAction, pending] = useActionState(action, { ok: false });
  const messageRef = useRef<HTMLDivElement & HTMLParagraphElement>(null);

  // On phones the result can land above the fold: bring it into view after each submit.
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    messageRef.current?.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
  }, [state]);

  if (state.ok) {
    return (
      <div ref={messageRef} role="status" className="bg-grid relative px-6 py-12 text-center text-white">
        <span className="mx-auto flex size-16 items-center justify-center rounded-full border-2 border-cyan text-cyan">
          <Check className="size-8" />
        </span>
        <p className="mt-5 font-mono text-xs tracking-[0.16em] text-cyan uppercase">Received and logged</p>
        <p className="mt-2 text-2xl font-bold">Thank you.</p>
        <p className="mx-auto mt-2 max-w-md text-white/85">{state.message}</p>
        {done && (
          <Link href={done.href} className={cn(signalButton, "mt-7")}>
            {done.label}
          </Link>
        )}
      </div>
    );
  }

  return (
    <FormContext value={state}>
      <form action={formAction} className="spec-form relative space-y-6 border border-ink bg-white p-5 sm:p-8">
        {state.message && (
          <p ref={messageRef} role="alert" className="scroll-mt-28 border-l-4 border-destructive bg-destructive/8 px-4 py-3 text-sm font-semibold text-destructive">
            {state.message}
          </p>
        )}
        {children}
        {/* Spam trap: off-screen and skipped by keyboard; people never fill it, bots usually do. */}
        <div aria-hidden className="absolute -left-[10000px] h-px w-px overflow-hidden">
          <label>
            Fax
            <input type="text" name="fax" tabIndex={-1} autoComplete="off" />
          </label>
        </div>
        <div className="flex flex-wrap items-center gap-4 border-t border-ink/20 pt-6">
          <button type="submit" disabled={pending} className={cn(signalButton, "w-full px-8 py-3.5 sm:w-auto")}>
            {pending ? "Sending…" : submitLabel}
          </button>
          <p className="font-mono text-[11px] tracking-[0.12em] text-muted-foreground uppercase">Checked by a person before anything changes</p>
        </div>
      </form>
    </FormContext>
  );
}

type FieldProps = { name: string; label: string; hint?: string; optional?: boolean };

function useField(name: string) {
  const { errors, values } = useContext(FormContext);
  const error = errors?.[name]?.[0];
  return { error, value: values?.[name], describedBy: error ? `${name}-error` : undefined };
}

function FieldError({ name, error }: { name: string; error?: string }) {
  return error ? (
    <p id={`${name}-error`} className="mt-1.5 text-sm font-semibold text-destructive">
      {error}
    </p>
  ) : null;
}

function Wrapper({ name, label, hint, optional, error, children }: FieldProps & { error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={name} className="field-label block text-sm font-bold">
        {label}
        {optional && <span className="ml-2 border border-ink/20 px-1.5 py-px font-mono text-[10px] font-medium tracking-wider text-muted-foreground uppercase">Optional</span>}
      </label>
      {hint && <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>}
      <div className="mt-2">{children}</div>
      <FieldError name={name} error={error} />
    </div>
  );
}

export function TextField({ name, label, hint, optional, ...input }: FieldProps & React.ComponentProps<"input">) {
  const { error, value, describedBy } = useField(name);
  return (
    <Wrapper name={name} label={label} hint={hint} optional={optional} error={error}>
      <input id={name} name={name} defaultValue={value} required={!optional} aria-invalid={!!error} aria-describedby={describedBy} className={inputClass} {...input} />
    </Wrapper>
  );
}

export function TextArea({ name, label, hint, optional, minLength, ...input }: FieldProps & React.ComponentProps<"textarea">) {
  const { error, value, describedBy } = useField(name);
  const [length, setLength] = useState(value?.trim().length ?? 0);
  return (
    <Wrapper name={name} label={label} hint={hint} optional={optional} error={error}>
      <textarea
        id={name}
        name={name}
        defaultValue={value}
        required={!optional}
        minLength={minLength}
        aria-invalid={!!error}
        aria-describedby={describedBy}
        onChange={(e) => setLength(e.target.value.trim().length)}
        className={cn(inputClass, "min-h-32")}
        {...input}
      />
      {minLength && (
        <div className="mt-2 flex items-center gap-3" aria-live="polite">
          <span className="ruler h-2 flex-1 overflow-hidden text-ink/25">
            <span className="block h-full bg-signal transition-all" style={{ width: `${Math.min(100, (length / minLength) * 100)}%` }} />
          </span>
          <span className="font-mono text-xs text-muted-foreground">{length >= minLength ? "Enough detail" : `${minLength - length} more characters`}</span>
        </div>
      )}
    </Wrapper>
  );
}

export function SelectField({ name, label, hint, optional, children }: FieldProps & { children: React.ReactNode }) {
  const { error, value, describedBy } = useField(name);
  return (
    <Wrapper name={name} label={label} hint={hint} optional={optional} error={error}>
      <select key={value ?? ""} id={name} name={name} defaultValue={value ?? ""} required={!optional} aria-invalid={!!error} aria-describedby={describedBy} className={inputClass}>
        <option value="" disabled>
          Choose one…
        </option>
        {children}
      </select>
    </Wrapper>
  );
}

export function CheckboxField({ name, label }: { name: string; label: string }) {
  const { error, value, describedBy } = useField(name);
  return (
    <div>
      <label className="flex items-start gap-3 border border-ink/20 bg-tint p-4 text-sm font-semibold">
        <input type="checkbox" name={name} defaultChecked={value === "on"} required aria-invalid={!!error} aria-describedby={describedBy} className="mt-0.5 size-4 accent-blueprint" />
        {label}
      </label>
      <FieldError name={name} error={error} />
    </div>
  );
}

const STAR_LABELS = ["Poor", "Below par", "Acceptable", "Good", "Excellent"];

// Five radio buttons as a ruled gauge of stars; the label below says what each choice means.
export function StarPicker({ name = "rating" }: { name?: string }) {
  const { error, value: initial } = useField(name);
  const [value, setValue] = useState(Number(initial) || 0);
  const [hover, setHover] = useState(0);
  const shown = hover || value;

  return (
    <fieldset aria-describedby={error ? `${name}-error` : undefined}>
      <legend className="field-label text-sm font-bold">Your rating</legend>
      <div className="mt-2 grid grid-cols-5 border border-ink/30" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <label
            key={n}
            onMouseEnter={() => setHover(n)}
            className={cn(
              "flex cursor-pointer flex-col items-center gap-1 border-ink/30 py-3 transition-colors not-last:border-r has-focus-visible:outline-2 has-focus-visible:outline-signal",
              n <= shown ? "bg-blueprint text-signal" : "bg-white text-ink/20 hover:bg-tint",
            )}
          >
            <input key={initial ?? ""} type="radio" name={name} value={n} defaultChecked={Number(initial) === n} onChange={() => setValue(n)} required className="sr-only" />
            <Star className="size-6 fill-current stroke-none" />
            <span aria-hidden className={cn("font-mono text-[11px]", n <= shown ? "text-cyan" : "text-muted-foreground")}>
              {n}
            </span>
            <span className="sr-only">
              {n} {n === 1 ? "star" : "stars"}: {STAR_LABELS[n - 1]}
            </span>
          </label>
        ))}
      </div>
      <p aria-hidden className="mt-2 font-mono text-xs tracking-[0.12em] text-blueprint uppercase">
        {shown ? `${shown} of 5 · ${STAR_LABELS[shown - 1]}` : "Select 1 to 5 stars"}
      </p>
      <FieldError name={name} error={error} />
    </fieldset>
  );
}
