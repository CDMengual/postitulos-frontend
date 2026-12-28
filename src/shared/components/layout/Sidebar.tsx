"use client";

import { glass } from "@/shared/theme/gestionGlass";
import { useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  Box,
  Drawer,
  List,
  ListItemButton,
  Toolbar,
  IconButton,
  Divider,
  Tooltip,
  Typography,
} from "@mui/material";
import { MenuOpen, ChevronRight, Close } from "@mui/icons-material";
import Image from "next/image";
import { menuGroups } from "@/constants/menu";
import { useUserContext } from "@/shared/components/providers/UserProvider";
import { useSidebar } from "@/shared/components/providers/SidebarProvider";
import LoadingOverlay from "@/shared/components/ui/LoadingOverlay";

export default function Sidebar() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const { user } = useUserContext();
  const { open, mobile, sidebarWidth, toggle, closeMobile } = useSidebar();
  const pathname = usePathname();
  const showLabels = mobile || open;
  const toggleLabel = mobile ? "Cerrar menú" : open ? "Contraer menú" : "Expandir menú";

  const handleNavigation = (path: string) => {
    closeMobile();
    if (path !== pathname) startTransition(() => router.push(path));
  };

  return (
    <>
      <Drawer
        variant={mobile ? "temporary" : "permanent"}
        open={mobile ? open : true}
        onClose={closeMobile}
        sx={{
          width: mobile ? undefined : sidebarWidth,
          flexShrink: 0,
          "@media (prefers-reduced-motion: no-preference)": { transition: "width 220ms ease" },
          "& .MuiDrawer-paper": {
            width: mobile ? "min(288px, 88vw)" : sidebarWidth,
            boxSizing: "border-box",
            ...(!mobile && {
              left: "var(--nav-inset)",
              top: "var(--nav-inset)",
              height: "calc(100dvh - 2 * var(--nav-inset))",
            }),
            backgroundImage:
              "linear-gradient(160deg,rgba(220,249,252,.44),transparent 32%,rgba(235,244,254,.32))",
            scrollbarWidth: "thin",
            overflowX: "hidden",
            backgroundColor: "#fff",
            ...glass("rgba(255,255,255,.83)", 18),
            border: "1px solid rgba(255,255,255,.85)",
            boxShadow: "0 6px 22px rgba(19,64,80,.09), inset 0 1px 0 #fff",
            "@media (prefers-reduced-motion: no-preference)": { transition: "width 220ms ease" },
            borderRadius: mobile ? "0 18px 18px 0" : "22px",
          },
        }}
      >
        <Toolbar
          disableGutters
          sx={{ px: showLabels ? 2 : 0, justifyContent: showLabels ? "space-between" : "center" }}
        >
          {showLabels && (
            <Image
              src="/assets/logos/logo_pba.svg"
              alt="Gobierno de la Provincia de Buenos Aires"
              width={132}
              height={51}
              style={{ height: "auto" }}
              priority
            />
          )}
          <Tooltip title={toggleLabel}>
            <IconButton aria-label={toggleLabel} onClick={toggle} sx={{ color: "#526577" }}>
              {mobile ? <Close /> : open ? <MenuOpen /> : <ChevronRight />}
            </IconButton>
          </Tooltip>
        </Toolbar>
        <Divider sx={{ mx: 2 }} />
        <Box component="nav" aria-label="Navegación principal" sx={{ p: 1.5 }}>
          {menuGroups.map((group) => {
            const items = group.items.filter((item) => user && item.roles.includes(user.rol));
            if (!items.length) return null;
            return (
              <List
                key={group.title}
                disablePadding
                component="div"
                sx={{ mt: group.title ? 2 : 0 }}
              >
                {group.title &&
                  (showLabels ? (
                    <Typography
                      component="div"
                      sx={{
                        px: 1.5,
                        mb: 0.75,
                        color: "#607287",
                        fontSize: 11,
                        fontWeight: 700,
                        letterSpacing: "0.08em",
                        whiteSpace: "nowrap",
                        textTransform: "uppercase",
                      }}
                    >
                      {group.title}
                    </Typography>
                  ) : (
                    <Divider sx={{ mx: 1, mb: 1.5 }} />
                  ))}
                {items.map(({ icon: Icon, label, path }) => {
                  const selected =
                    pathname === path || (path !== "/gestion" && pathname.startsWith(path + "/"));
                  return (
                    <Tooltip key={path} title={showLabels ? "" : label} placement="right" arrow>
                      <ListItemButton
                        aria-label={label}
                        aria-current={selected ? "page" : undefined}
                        onClick={() => handleNavigation(path)}
                        selected={selected}
                        sx={{
                          gap: 1.5,
                          px: 1.5,
                          mb: 0.5,
                          minHeight: 44,
                          borderRadius: "22px",
                          transition: "none",
                          "@media (prefers-reduced-motion: no-preference)": {
                            transition:
                              "background-color 180ms, color 180ms, box-shadow 180ms, transform 180ms",
                            "@media (hover:hover)": {
                              "&:hover:not(.Mui-selected)": {
                                transform: showLabels ? "translateX(2px)" : "none",
                              },
                            },
                          },
                          justifyContent: showLabels ? "flex-start" : "center",
                          color: "#344054",
                          fontSize: 14,
                          fontWeight: 500,
                          whiteSpace: "nowrap",
                          "& svg": { color: "#64748b", fontSize: 22 },
                          "&:hover": { bgcolor: "#f3f7fa" },
                          "&.Mui-selected, &.Mui-selected:hover": {
                            bgcolor: "#007c8c",
                            backgroundImage: "linear-gradient(110deg,#008091,#006879)",
                            boxShadow:
                              "0 3px 9px rgba(0,112,128,.2),inset 0 1px 0 rgba(255,255,255,.3)",
                            color: "#fff",
                            fontWeight: 600,
                            "& svg": { color: "inherit" },
                          },
                          "&.Mui-focusVisible": {
                            outline: "2px solid",
                            outlineColor: "primary.dark",
                          },
                        }}
                      >
                        <Icon />
                        {showLabels && label}
                      </ListItemButton>
                    </Tooltip>
                  );
                })}
              </List>
            );
          })}
        </Box>
      </Drawer>
      {isPending && <LoadingOverlay />}
    </>
  );
}
