"use client";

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
          transition: "width 0.3s ease",
          "& .MuiDrawer-paper": {
            width: mobile ? "min(288px, 88vw)" : sidebarWidth,
            boxSizing: "border-box",
            overflowX: "hidden",
            borderRight: 0,
            boxShadow: "3px 0 12px rgba(15,23,42,.05)",
            transition: "width 0.3s ease",
            borderRadius: mobile ? "0 18px 18px 0" : 0,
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
              height={44}
              priority
            />
          )}
          <IconButton aria-label={toggleLabel} onClick={toggle} sx={{ color: "#526577" }}>
            {mobile ? <Close /> : open ? <MenuOpen /> : <ChevronRight />}
          </IconButton>
        </Toolbar>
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
                          borderRadius: "10px",
                          justifyContent: showLabels ? "flex-start" : "center",
                          color: "#344054",
                          fontSize: 14,
                          fontWeight: 500,
                          whiteSpace: "nowrap",
                          "& svg": { color: "#64748b", fontSize: 22 },
                          "&:hover": { bgcolor: "#f3f7fa" },
                          "&.Mui-selected, &.Mui-selected:hover": {
                            bgcolor: "#e5f7f9",
                            color: "primary.dark",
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
