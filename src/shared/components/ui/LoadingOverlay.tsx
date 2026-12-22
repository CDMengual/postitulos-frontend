"use client";

import { Box, LinearProgress } from "@mui/material";
import { useSidebar } from "@/shared/components/providers/SidebarProvider";

export default function LoadingOverlay() {
  const { sidebarWidth } = useSidebar();

  return (
    <Box
      sx={(theme) => ({
        ...theme.mixins.toolbar,
        position: "fixed",
        top: 0,
        left: sidebarWidth,
        right: 0,
        pointerEvents: "none",
        zIndex: 1201,
        transition: "left 0.3s ease",
      })}
    >
      <LinearProgress
        aria-label="Cargando página"
        sx={{ position: "absolute", top: "100%", left: 0, right: 0 }}
      />
    </Box>
  );
}
