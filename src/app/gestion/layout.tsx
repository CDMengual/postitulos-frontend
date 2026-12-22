"use client";

import { Box, LinearProgress, ThemeProvider } from "@mui/material";
import "@fontsource-variable/inter";
import gestionTheme from "@/shared/theme/gestion";
import Navbar from "@/shared/components/layout/Navbar";
import Sidebar from "@/shared/components/layout/Sidebar";
import UserProvider, { useUserContext } from "@/shared/components/providers/UserProvider";
import { SidebarProvider } from "@/shared/components/providers/SidebarProvider";

function Shell({ children }: { children: React.ReactNode }) {
  const { loading: userLoading } = useUserContext();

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
          component="main"
          sx={{
            flex: 1,
            p: { xs: 2, md: 3 },
            overflow: "auto",
            position: "relative",
          }}
        >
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
