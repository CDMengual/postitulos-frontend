"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { useMediaQuery, useTheme } from "@mui/material";

const key = "postitulos.sidebar.collapsed";
const SidebarContext = createContext<{
  open: boolean;
  mobile: boolean;
  sidebarWidth: number;
  toggle: () => void;
  closeMobile: () => void;
} | null>(null);

export function SidebarProvider({ children }: { children: ReactNode }) {
  const theme = useTheme();
  const mobile = useMediaQuery(theme.breakpoints.down("md"));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [expanded, setExpanded] = useState(() => {
    try {
      return typeof window === "undefined" || localStorage.getItem(key) !== "1";
    } catch {
      return true;
    }
  });

  const toggle = () => {
    if (mobile) {
      setMobileOpen((value) => !value);
      return;
    }
    setExpanded(!expanded);
    try {
      if (expanded) localStorage.setItem(key, "1");
      else localStorage.removeItem(key);
    } catch {
      // La navegación también funciona si el navegador bloquea el almacenamiento.
    }
  };

  return (
    <SidebarContext.Provider
      value={{
        open: mobile ? mobileOpen : expanded,
        mobile,
        sidebarWidth: mobile ? 0 : expanded ? 240 : 72,
        toggle,
        closeMobile: () => setMobileOpen(false),
      }}
    >
      {children}
    </SidebarContext.Provider>
  );
}

export function useSidebar() {
  const context = useContext(SidebarContext);
  if (!context) throw new Error("useSidebar requiere SidebarProvider");
  return context;
}
