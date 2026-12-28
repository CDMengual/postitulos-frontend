"use client";

import { useState } from "react";
import { TextField, type TextFieldProps } from "@mui/material";

export default function FormTextField({
  value,
  required,
  error,
  helperText,
  onBlur,
  ...props
}: TextFieldProps) {
  const [touched, setTouched] = useState(false);
  const empty = required && !String(value ?? "").trim();
  const message = touched && empty ? "Completá este campo obligatorio." : helperText;
  return (
    <TextField
      {...props}
      value={value}
      required={required}
      error={error || !!(touched && empty)}
      helperText={message}
      onBlur={(event) => {
        setTouched(true);
        onBlur?.(event);
      }}
    />
  );
}
