import type { Metadata } from "next";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v15-appRouter";
import ClientThemeProvider from "@/shared/components/providers/ClientThemeProvider";
import ApiNavigation from "@/shared/components/providers/ApiNavigation";
import "./globals.css";

export const metadata: Metadata = {
  title: "Postítulos Docentes DPES",
  description: "Sistema de inscripción y gestión de postítulos docentes",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body>
        <ApiNavigation />
        <AppRouterCacheProvider>
          <ClientThemeProvider>{children}</ClientThemeProvider>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}
