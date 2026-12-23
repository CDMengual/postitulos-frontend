"use client";

import { useLayoutEffect } from "react";
import { useDashboardDemo } from "@/features/dashboard/demo/mode";
import { installDemo } from "@/features/dashboard/demo/adapter";
import { Alert, Box, LinearProgress, ThemeProvider } from "@mui/material";
import "@fontsource-variable/inter";
import gestionTheme from "@/shared/theme/gestion";
import Navbar from "@/shared/components/layout/Navbar";
import Sidebar from "@/shared/components/layout/Sidebar";
import UserProvider, { useUserContext } from "@/shared/components/providers/UserProvider";
import { SidebarProvider } from "@/shared/components/providers/SidebarProvider";

function Shell({ children }: { children: React.ReactNode }) {
  const { loading: userLoading } = useUserContext();

  const { dashboardDemo } = useDashboardDemo();
  useLayoutEffect(() => {
    if (dashboardDemo) return installDemo();
  }, [dashboardDemo]);

  if (userLoading) {
    return <LinearProgress aria-label="Cargando sesion" />;
  }

  return (
    <Box
      sx={{
        display: "flex",
        minHeight: "100vh",
        width: "100%",
        bgcolor: "background.default",
        typography: "body1",
        color: "text.primary",
      }}
    >
      <Sidebar />
      <Box
        sx={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          minWidth: 0,
        }}
      >
        <Navbar />

        <Box
          key={dashboardDemo ? "demo" : "real"}
          component="main"
          sx={{
            flex: 1,
            p: { xs: 2, md: 3 },
            overflow: "auto",
            position: "relative",
          }}
        >
          {dashboardDemo && (
            <Alert severity="info" sx={{ mb: 2 }}>
              Demo de solo lectura en cohortes, aulas, inscripciones y cursantes. Los usuarios y
              catálogos siguen conectados a la base real.
            </Alert>
          )}
          {children}
        </Box>
      </Box>
    </Box>
  );
}

export default function GestionLayout({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider theme={gestionTheme}>
      <UserProvider>
        <SidebarProvider>
          <Shell>{children}</Shell>
        </SidebarProvider>
      </UserProvider>
    </ThemeProvider>
  );
}
