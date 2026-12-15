"use client";

import { useState, type InputHTMLAttributes, type ReactNode } from "react";
import { ChevronDown, Eye, EyeOff } from "lucide-react";

/*
  Shared form fields: pill-shaped, placeholder only (the label is kept for
  screen readers), with an error message underneath when needed.
*/

export type FieldSize = "md" | "sm";

const shell =
  "flex items-center rounded-full border bg-white px-6 transition-[border-color,box-shadow] duration-200 focus-within:ring-4";

function shellClass(error?: string, size: FieldSize = "md") {
  return `${shell} ${size === "sm" ? "h-12" : "h-14"} ${
    error
      ? "border-danger focus-within:ring-danger/15"
      : "border-line focus-within:border-brand focus-within:ring-brand/15"
  }`;
}

const inputClass =
  "w-full bg-transparent text-[15px] text-ink outline-none placeholder:text-muted focus-visible:outline-none";

export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1.5 px-6 text-xs text-danger">
      {message}
    </p>
  );
}

type TextFieldProps = {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  fieldSize?: FieldSize;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "id" | "size">;

export function TextField({
  id,
  label,
  error,
  hint,
  placeholder,
  fieldSize,
  ...rest
}: TextFieldProps) {
  return (
    <div>
      <label htmlFor={id} className={shellClass(error, fieldSize)}>
        <span className="sr-only">{label}</span>
        <input
          id={id}
          placeholder={placeholder ?? label}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
          className={inputClass}
          {...rest}
        />
      </label>
      {error ? (
        <FieldError id={`${id}-error`} message={error} />
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 px-6 text-xs text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function PasswordField({
  id,
  label,
  error,
  hint,
  fieldSize,
  ...rest
}: Omit<TextFieldProps, "type">) {
  const [show, setShow] = useState(false);
  return (
    <div>
      <div className={`${shellClass(error, fieldSize)} gap-3`}>
        <label htmlFor={id} className="min-w-0 flex-1">
          <span className="sr-only">{label}</span>
          <input
            id={id}
            type={show ? "text" : "password"}
            placeholder={label}
            aria-invalid={!!error}
            aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
            className={inputClass}
            {...rest}
          />
        </label>
        <button
          type="button"
          onClick={() => setShow((v) => !v)}
          aria-label={show ? "Hide password" : "Show password"}
          aria-pressed={show}
          className="-mr-2 rounded-full p-2 text-muted transition-colors hover:bg-mist hover:text-ink"
        >
          {show ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
      {error ? (
        <FieldError id={`${id}-error`} message={error} />
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 px-6 text-xs text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function SelectField({
  id,
  label,
  value,
  onChange,
  options,
  error,
  fieldSize,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  error?: string;
  fieldSize?: FieldSize;
}) {
  return (
    <div>
      <label htmlFor={id} className={`${shellClass(error, fieldSize)} relative`}>
        <span className="sr-only">{label}</span>
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`w-full cursor-pointer appearance-none bg-transparent pr-8 text-[15px] outline-none focus-visible:outline-none ${
            value ? "text-ink" : "text-muted"
          }`}
        >
          <option value="" disabled>
            {label}
          </option>
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown
          size={18}
          className="pointer-events-none absolute right-6 text-faded"
          aria-hidden="true"
        />
      </label>
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
}

/** Large tappable radio cards */
export function ChoiceCards<T extends string>({
  name,
  legend,
  value,
  onChange,
  options,
  error,
  layout = "list",
}: {
  name: string;
  legend: string;
  value: T | "";
  onChange: (v: T) => void;
  options: { value: T; title: string; description: string; icon: ReactNode }[];
  error?: string;
  /** "grid" puts the cards side by side on wider screens */
  layout?: "list" | "grid";
}) {
  const grid = layout === "grid";
  return (
    <fieldset aria-describedby={error ? `${name}-error` : undefined}>
      <legend className="mb-3 text-[15px] font-medium text-ink">{legend}</legend>
      <div className={grid ? "grid gap-2.5 sm:grid-cols-3" : "space-y-2.5"}>
        {options.map((o) => {
          const selected = value === o.value;
          return (
            <label
              key={o.value}
              className={`relative flex cursor-pointer gap-4 rounded-3xl border transition-all duration-200 ${
                grid ? "items-center p-3.5 sm:flex-col sm:items-start sm:gap-2.5" : "items-center p-4"
              } has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-brand/15 ${
                selected
                  ? "border-brand bg-sky/60"
                  : error
                    ? "border-danger/60 hover:bg-sky/50"
                    : "border-line hover:bg-sky/50"
              }`}
            >
              <input
                type="radio"
                name={name}
                value={o.value}
                checked={selected}
                onChange={() => onChange(o.value)}
                className="sr-only"
              />
              <span
                className={`flex shrink-0 items-center justify-center rounded-2xl transition-colors ${
                  grid ? "h-10 w-10 sm:h-9 sm:w-9 sm:rounded-xl" : "h-11 w-11"
                } ${selected ? "bg-brand text-white" : "bg-sky text-brand"}`}
                aria-hidden="true"
              >
                {o.icon}
              </span>
              <span className="min-w-0 flex-1">
                <span
                  className={`block font-medium text-ink ${grid ? "text-[15px] sm:text-sm" : "text-[15px]"}`}
                >
                  {o.title}
                </span>
                <span className={`block text-muted ${grid ? "text-sm sm:text-xs" : "text-sm"}`}>
                  {o.description}
                </span>
              </span>
            </label>
          );
        })}
      </div>
      <FieldError id={`${name}-error`} message={error} />
    </fieldset>
  );
}
