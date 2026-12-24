"use client";

import React, { useState } from "react";
import { UnderlineField } from "./UnderlineField";

interface PasswordFieldProps {
  id: string;
  name: string;
  label: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  autoComplete?: string;
  required?: boolean;
  error?: string;
  disabled?: boolean;
  autoFocus?: boolean;
  showGauge?: boolean;
  onFocus?: () => void;
  onBlur?: () => void;
  inputRef?: React.Ref<HTMLInputElement>;
}

export function PasswordField({
  id,
  name,
  label,
  value,
  onChange,
  placeholder,
  autoComplete = "current-password",
  required,
  error,
  disabled,
  autoFocus,
  showGauge = false,
  onFocus,
  onBlur,
  inputRef,
}: PasswordFieldProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [capsLockActive, setCapsLockActive] = useState(false);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (typeof e.getModifierState === "function") {
      setCapsLockActive(e.getModifierState("CapsLock"));
    }
  };

  const handleKeyUp = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (typeof e.getModifierState === "function") {
      setCapsLockActive(e.getModifierState("CapsLock"));
    }
  };

  const handleBlur = () => {
    setCapsLockActive(false);
    onBlur?.();
  };

  const rightSlot = (
    <button
      type="button"
      onClick={() => setShowPassword(!showPassword)}
      tabIndex={-1}
      className="font-pixel text-[10px] tracking-wider text-[#f7f3e8]/70 hover:text-[#f3cf68] transition-colors focus:outline-none uppercase"
      aria-label={showPassword ? "Hide password" : "Show password"}
    >
      {showPassword ? "HIDE" : "SHOW"}
    </button>
  );

  const bottomSlot = (
    <>
      {showGauge && (
        <div
          aria-hidden="true"
          className="flex items-center gap-1.5 mt-2.5"
        >
          {Array.from({ length: 8 }).map((_, index) => (
            <div
              key={index}
              className={`w-[6px] h-[2px] transition-colors duration-150 ${
                index < value.length ? "bg-[#f3cf68]" : "bg-white/15"
              }`}
            />
          ))}
        </div>
      )}

      {capsLockActive && (
        <span
          role="status"
          className="block font-mono text-[10px] uppercase tracking-wider text-[#c46b6b] mt-1.5"
        >
          CAPS LOCK IS ON
        </span>
      )}
    </>
  );

  return (
    <UnderlineField
      id={id}
      name={name}
      label={label}
      type={showPassword ? "text" : "password"}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      autoComplete={autoComplete}
      required={required}
      error={error}
      disabled={disabled}
      autoFocus={autoFocus}
      onFocus={onFocus}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      onKeyUp={handleKeyUp}
      rightSlot={rightSlot}
      bottomSlot={bottomSlot}
      inputRef={inputRef}
    />
  );
}
