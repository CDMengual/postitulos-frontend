"use client";

import { useLayoutEffect } from "react";
import { useDashboardDemo } from "@/features/dashboard/demo/mode";
import { installDemo } from "@/features/dashboard/demo/adapter";
import { Alert, Button, Box, LinearProgress, ThemeProvider } from "@mui/material";
import "@fontsource-variable/inter";
import gestionTheme from "@/shared/theme/gestionGlass";
import Navbar from "@/shared/components/layout/Navbar";
import Sidebar from "@/shared/components/layout/Sidebar";
import UserProvider, { useUserContext } from "@/shared/components/providers/UserProvider";
import { SidebarProvider } from "@/shared/components/providers/SidebarProvider";

function Shell({ children }: { children: React.ReactNode }) {
  const { loading: userLoading } = useUserContext();

  const { dashboardDemo, setDemo } = useDashboardDemo();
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
        minHeight: "100dvh",
        boxSizing: "border-box",
        "--nav-inset": { xs: "8px", md: "12px" },
        padding: "var(--nav-inset)",
        gap: { xs: 0, md: "var(--nav-inset)" },
        width: "100%",
        bgcolor: "background.default",
        backgroundImage:
          "radial-gradient(ellipse at 10% 0%, rgba(0,174,195,.19), transparent 55%), radial-gradient(ellipse at 100% 12%, rgba(94,157,215,.13), transparent 50%)",
        backgroundSize: "100% 620px",
        backgroundRepeat: "no-repeat",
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
            pt: { xs: 1.5, md: 2 },
            pb: 2,
            overflow: "auto",
            position: "relative",
          }}
        >
          {dashboardDemo && (
            <Alert
              action={
                <Button
                  color="inherit"
                  size="small"
                  sx={{ maxWidth: { xs: 76, sm: "none" }, lineHeight: 1.3 }}
                  onClick={() => setDemo(false)}
                >
                  Salir de la demo
                </Button>
              }
              severity="warning"
              sx={{
                mb: 2,
                py: 0,
                px: 1.5,
                alignItems: "center",
                borderRadius: "15px",
                bgcolor: "#fff7e4",
                color: "#734500",
                border: "1px solid #f5dfb1",
                "& .MuiAlert-icon": { display: { xs: "none", sm: "flex" }, color: "#9b6200" },
                "& .MuiAlert-message": { fontSize: { xs: 12, sm: 13 } },
                "& .MuiAlert-action": { py: 0, pl: 1, mr: 0, flexShrink: 0 },
              }}
            >
              Cohortes, aulas, inscripciones y cursantes en modo demo de solo lectura. Usuarios y
              catálogos usan datos reales.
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
