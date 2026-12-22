"use client";

import { Box, LinearProgress } from "@mui/material";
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
        overflowX: "hidden",
      }}
    >
      <Sidebar />
      <Box
        sx={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
      >
        <Navbar />

        <Box component="main" sx={{ flex: 1, p: 3, overflow: "auto", position: "relative" }}>
          {children}
        </Box>
      </Box>
    </Box>
  );
}

export default function GestionLayout({ children }: { children: React.ReactNode }) {
  return (
    <UserProvider>
      <SidebarProvider>
        <Shell>{children}</Shell>
      </SidebarProvider>
    </UserProvider>
  );
}
