"use client";
import { Box, Button, Tooltip, type ButtonProps } from "@mui/material";

type Props = ButtonProps & { disabledHint?: string };

export default function ActionButton({ disabledHint, disabled, loading = false, ...props }: Props) {
  const button = (
    <Button {...props} disabled={disabled} loading={loading} aria-busy={loading || undefined} />
  );
  if (!disabled || !disabledHint || loading) return button;
  // Un botón deshabilitado no recibe foco ni eventos de puntero.
  return (
    <Tooltip title={disabledHint} describeChild enterTouchDelay={300}>
      <Box
        component="span"
        tabIndex={0}
        sx={{
          display: "inline-flex",
          maxWidth: "100%",
          cursor: "not-allowed",
          borderRadius: 3,
          "&:focus-visible": { outline: "2px solid #007483", outlineOffset: 2 },
          "& > button": { width: "100%" },
        }}
      >
        {button}
      </Box>
    </Tooltip>
  );
}
