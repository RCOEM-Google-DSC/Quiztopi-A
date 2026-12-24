"use client";

import React, { useState } from "react";

interface UnderlineFieldProps {
  id: string;
  name: string;
  label: string;
  type?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  autoComplete?: string;
  required?: boolean;
  error?: string;
  disabled?: boolean;
  autoFocus?: boolean;
  onFocus?: () => void;
  onBlur?: () => void;
  onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  onKeyUp?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  rightSlot?: React.ReactNode;
  bottomSlot?: React.ReactNode;
  inputRef?: React.Ref<HTMLInputElement>;
}

export function UnderlineField({
  id,
  name,
  label,
  type = "text",
  value,
  onChange,
  placeholder,
  autoComplete,
  required,
  error,
  disabled,
  autoFocus,
  onFocus,
  onBlur,
  onKeyDown,
  onKeyUp,
  rightSlot,
  bottomSlot,
  inputRef,
}: UnderlineFieldProps) {
  const [isFocused, setIsFocused] = useState(false);

  const handleFocus = () => {
    setIsFocused(true);
    onFocus?.();
  };

  const handleBlur = () => {
    setIsFocused(false);
    onBlur?.();
  };

  return (
    <div className="relative w-full group">
      <label
        htmlFor={id}
        className="font-pixel mb-2 block text-[12px] uppercase tracking-[0.14em] text-[#f7dc84] select-none"
      >
        {label}
      </label>

      <div className="relative flex items-center pb-2">
        <input
          ref={inputRef}
          id={id}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onKeyDown={onKeyDown}
          onKeyUp={onKeyUp}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required={required}
          disabled={disabled}
          autoFocus={autoFocus}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className="w-full border-0 bg-transparent p-0 font-sans text-[18px] text-[#fffdf7] outline-none placeholder:text-[#fffdf7]/85 caret-[#f3cf68] disabled:opacity-50"
        />

        {rightSlot && (
          <div className="ml-2 flex-shrink-0">
            {rightSlot}
          </div>
        )}

        <div
          aria-hidden="true"
          className={`absolute bottom-0 left-0 right-0 h-[1px] transition-colors duration-200 pointer-events-none ${
            error
              ? "bg-[#c46b6b]"
              : "bg-[#f7f3e8]/[0.18] group-hover:bg-[#f7f3e8]/[0.35]"
          }`}
        />

        <div
          aria-hidden="true"
          className={`absolute bottom-0 left-0 right-0 h-[2px] bg-[#f3cf68] origin-left transition-transform duration-350 ease-out pointer-events-none ${
            isFocused && !error ? "scale-x-100" : "scale-x-0"
          }`}
        />
      </div>

      {bottomSlot}

      {error && (
        <span
          id={`${id}-error`}
          role="alert"
          className="block font-mono text-[11px] text-[#c46b6b] mt-2"
        >
          {error}
        </span>
      )}
    </div>
  );
}
