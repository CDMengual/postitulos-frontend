"use client";

import { glass } from "@/shared/theme/gestionGlass";
import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  IconButton,
  ButtonBase,
  ListItemIcon,
  Stack,
  Chip,
  Menu,
  MenuItem,
  Avatar,
  Divider,
} from "@mui/material";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useUserContext } from "@/shared/components/providers/UserProvider";
import api from "@/shared/api/client";
import { isAxiosError } from "axios";
import { appToast } from "@/shared/lib/toast";
import {
  KeyboardArrowDown,
  Logout,
  Menu as MenuIcon,
  PersonOutline,
  QueryStats,
} from "@mui/icons-material";
import { useSidebar } from "@/shared/components/providers/SidebarProvider";
import PersonIcon from "@mui/icons-material/Person";
import { useDashboardDemo } from "@/features/dashboard/demo/mode";

export default function Navbar() {
  const { mobile, toggle, open } = useSidebar();
  const { user, setUser } = useUserContext();
  const { dashboardDemo, canToggle, setDemo } = useDashboardDemo();
  const router = useRouter();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const [loggingOut, setLoggingOut] = useState(false);
  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    handleMenuClose();
    try {
      try {
        await api.post("/auth/logout", null, { timeout: 8000 });
      } catch (error) {
        const apiUrl = new URL(api.defaults.baseURL ?? "/api", window.location.href);
        if (
          !isAxiosError(error) ||
          (error.response && error.response.status < 500) ||
          apiUrl.hostname !== window.location.hostname
        ) {
          throw error;
        }
        const result = await fetch("/auth/clear-session", {
          method: "POST",
          signal: AbortSignal.timeout(8000),
        });
        if (result.status !== 204) throw error;
      }
      setUser(null);
      window.location.replace("/auth/login");
    } catch {
      setLoggingOut(false);
      appToast.error("No se pudo cerrar la sesión. Volvé a intentarlo.");
    }
  };

  const initials =
    user?.nombre && user?.apellido ? `${user.nombre[0]}${user.apellido[0]}`.toUpperCase() : "";

  const role = user?.rol === "ADMIN" ? "Administrador" : "Referente";
  const name = [user?.nombre, user?.apellido].filter(Boolean).join(" ");

  return (
    <AppBar
      position="sticky"
      color="primary"
      elevation={0}
      sx={{
        zIndex: 1100,
        top: "var(--nav-inset)",
        borderRadius: { xs: "16px", md: "20px" },
        backgroundColor: "#007887",
        color: "#fff",
        backgroundImage:
          "linear-gradient(110deg,rgba(0,174,195,.36),rgba(0,149,170,.18) 48%,rgba(0,64,86,.56))",
        ...glass("rgba(0,98,114,.94)", 18),
        boxShadow:
          "inset 0 1px 0 rgba(255,255,255,.48), inset 0 0 0 1px rgba(255,255,255,.16),0 6px 18px rgba(9,69,82,.15)",
      }}
    >
      <Toolbar
        sx={{ gap: { xs: 0.5, sm: 1, lg: 2 }, pl: { xs: 2, sm: 2.5 }, pr: { xs: 1, sm: 1.5 } }}
      >
        {mobile && (
          <IconButton
            color="inherit"
            edge="start"
            aria-label="Abrir menú"
            aria-expanded={open}
            onClick={toggle}
          >
            <MenuIcon />
          </IconButton>
        )}
        <Typography
          variant="h6"
          noWrap
          sx={{ flex: 1, color: "inherit", fontSize: { xs: 16, sm: 20 }, fontWeight: 600 }}
        >
          <Box component="span" sx={{ display: { xs: "none", lg: "inline" } }}>
            Gestión —{" "}
          </Box>
          Postítulos DPES
        </Typography>
        {dashboardDemo && (
          <Chip
            size="small"
            label={mobile ? "Demo" : "Modo demo"}
            sx={{ bgcolor: "#fff4d6", color: "#7b4b04", fontWeight: 600 }}
          />
        )}
        <ButtonBase
          aria-label="Menú de usuario"
          aria-haspopup="menu"
          aria-expanded={Boolean(anchorEl)}
          onClick={handleMenuOpen}
          disabled={loggingOut}
          sx={{
            gap: 1.25,
            py: 0.5,
            pl: { xs: 0.5, sm: 2 },
            pr: { xs: 0.5, sm: 1 },
            borderRadius: "32px",
            bgcolor: anchorEl ? "rgba(255,255,255,.18)" : "rgba(255,255,255,.08)",
            boxShadow: "inset 0 0 0 1px rgba(255,255,255,.23)",
            "@media (prefers-reduced-motion: no-preference)": {
              transition: "background-color 180ms",
            },
            "&:hover, &:focus-visible": { bgcolor: "rgba(255,255,255,.16)" },
          }}
        >
          <Stack
            alignItems="flex-end"
            sx={{ display: { xs: "none", sm: "flex" }, maxWidth: "26vw" }}
          >
            <Typography
              variant="subtitle2"
              noWrap
              sx={{ maxWidth: "100%", fontWeight: 600, color: "inherit" }}
            >
              {name}
            </Typography>
            <Typography variant="caption" sx={{ color: "inherit", opacity: 0.94 }}>
              {role}
            </Typography>
          </Stack>
          <Avatar
            sx={{
              bgcolor: "white",
              color: "primary.dark",
              fontSize: 16,
              fontWeight: 600,
              width: { xs: 34, sm: 38 },
              height: { xs: 34, sm: 38 },
            }}
          >
            {initials || <PersonIcon fontSize="small" />}
          </Avatar>
          <KeyboardArrowDown
            fontSize="small"
            sx={{
              display: { xs: "none", sm: "block" },
              transform: anchorEl ? "rotate(180deg)" : "none",
              "@media (prefers-reduced-motion: no-preference)": { transition: "transform 180ms" },
            }}
          />
        </ButtonBase>
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
          transformOrigin={{ horizontal: "right", vertical: "top" }}
          anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
          slotProps={{
            paper: {
              sx: {
                mt: 1,
                minWidth: 230,
                maxWidth: "calc(100vw - 32px)",
              },
            },
            list: {
              sx: {
                p: 1,
                "& .MuiMenuItem-root": { py: 1.25, px: 1.5, borderRadius: 2, fontSize: 14 },
                "& .MuiListItemIcon-root": { minWidth: 32, color: "inherit" },
              },
            },
          }}
        >
          <Box sx={{ px: 1.5, py: 1, display: { sm: "none" } }}>
            <Typography variant="subtitle2" sx={{ overflowWrap: "anywhere" }}>
              {name}
            </Typography>
            <Typography variant="caption">{role}</Typography>
          </Box>
          <MenuItem
            onClick={() => {
              handleMenuClose();
              router.push("/gestion/perfil");
            }}
          >
            <ListItemIcon>
              <PersonOutline fontSize="small" />
            </ListItemIcon>
            Mi perfil
          </MenuItem>
          {canToggle && (
            <MenuItem
              onClick={() => {
                handleMenuClose();
                setDemo(!dashboardDemo);
                router.replace("/gestion");
              }}
            >
              <ListItemIcon>
                <QueryStats fontSize="small" />
              </ListItemIcon>
              <Box>
                {dashboardDemo ? "Desactivar" : "Activar"} datos ficticios
                <Typography variant="caption" display="block" sx={{ color: "#526577" }}>
                  Dashboard, cohortes, aulas, inscripciones y cursantes
                </Typography>
              </Box>
            </MenuItem>
          )}
          <Divider />
          <MenuItem sx={{ color: "error.dark" }} onClick={handleLogout}>
            <ListItemIcon>
              <Logout fontSize="small" />
            </ListItemIcon>
            Cerrar sesión
          </MenuItem>
        </Menu>
      </Toolbar>
    </AppBar>
  );
}
