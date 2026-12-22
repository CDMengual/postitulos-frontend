"use client";

import { LinearProgress } from "@mui/material";
import { useSidebar } from "@/shared/components/providers/SidebarProvider";

export default function LoadingOverlay() {
  const { open } = useSidebar();
  const sidebarWidth = open ? 240 : 72;

  return (
    <LinearProgress
      aria-label="Cargando pagina"
      sx={{
        position: "fixed",
        top: 64,
        left: sidebarWidth,
        right: 0,
        zIndex: 1201,
        transition: "left 0.3s ease",
      }}
    />
  );
}
