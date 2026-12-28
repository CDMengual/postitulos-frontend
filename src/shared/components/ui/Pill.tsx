"use client";

import { Chip, type ChipProps } from "@mui/material";
import { alpha, darken } from "@mui/material/styles";

interface PillProps extends Omit<ChipProps, "color"> {
  color?: string;
}

const tones: Record<string, { bg: string; text: string }> = {
  primary: { bg: "#e5f7f9", text: "#006b78" },
  secondary: { bg: "#f4f3ff", text: "#5925dc" },
  success: { bg: "#ecfdf3", text: "#067647" },
  info: { bg: "#eff8ff", text: "#175cd3" },
  warning: { bg: "#fffaeb", text: "#b54708" },
  error: { bg: "#fef3f2", text: "#b42318" },
  default: { bg: "#f2f4f7", text: "#475467" },
};

export default function Pill({ color = "default", sx = [], ...props }: PillProps) {
  const tone =
    color.startsWith("#") || color.startsWith("rgb")
      ? { bg: alpha(color, 0.09), text: darken(color, 0.38) }
      : (tones[color] ?? tones.default);
  return (
    <Chip
      size="small"
      {...props}
      sx={[
        {
          fontWeight: 500,
          fontSize: 12,
          borderRadius: "999px",
          border: props.variant === "outlined" ? "1px solid currentColor" : 0,
          bgcolor: props.variant === "outlined" ? "background.paper" : tone.bg,
          color: tone.text,
          boxShadow: "none",
          "& .MuiChip-label": { px: 1.25 },
          "& .MuiChip-label::before": {
            content: '""',
            display: props.variant === "outlined" ? "none" : "inline-block",
            width: 6,
            height: 6,
            borderRadius: "50%",
            bgcolor: "currentColor",
            mr: 0.75,
            verticalAlign: "2px",
          },
          "&.MuiChip-clickable:hover, &.Mui-focusVisible": {
            bgcolor: tone.bg,
            boxShadow: "inset 0 0 0 1px currentColor",
          },
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    />
  );
}
