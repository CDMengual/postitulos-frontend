"use client";

import { LinearProgress } from "@mui/material";
export default function LoadingOverlay() {
  return (
    <LinearProgress
      aria-label="Cargando página"
      sx={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 1201, pointerEvents: "none" }}
    />
  );
}
