"use client";

import ActionIconButton from "@/shared/components/ui/ActionIconButton";
import { useState, type FormEvent, type KeyboardEvent } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  InputAdornment,
  Paper,
  Stack,
  TextField,
  ThemeProvider,
  Typography,
} from "@mui/material";
import {
  ArrowForward,
  VisibilityOutlined,
  VisibilityOffOutlined,
  MailOutline,
  LockOutlined,
} from "@mui/icons-material";
import { isAxiosError } from "axios";
import "@fontsource-variable/inter";
import theme from "@/shared/theme/gestionGlass";
import api from "@/shared/api/client";

function Portada() {
  return (
    <Box
      sx={{
        position: "relative",
        overflow: "hidden",
        bgcolor: "#074755",
        backgroundImage: "linear-gradient(150deg,#073946,#006574 83%)",
        px: { xs: 3, md: 6 },
        pt: { xs: 2.5, md: 7 },
        pb: { xs: 2.5, md: 0 },
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <Box>
        <Typography
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1.5,
            color: "#91ebe8",
            fontSize: 12,
            letterSpacing: "0.18em",
            fontWeight: 700,
          }}
        >
          <Box component="span" sx={{ width: 26, height: 2, bgcolor: "currentColor" }} />
          DPES
        </Typography>
        <Typography
          sx={{
            fontSize: { xs: 25, md: 48 },
            lineHeight: 1.08,
            letterSpacing: "-0.04em",
            fontWeight: 700,
            color: "white",
            mt: { xs: 1, md: 2.5 },
          }}
        >
          Postítulos
          <Box component="br" sx={{ display: { xs: "none", md: "block" } }} /> docentes
        </Typography>
        <Typography
          sx={{ display: { xs: "none", md: "block" }, mt: 2, color: "#d2efef", fontSize: 16 }}
        >
          Sistema de inscripción y gestión
        </Typography>
      </Box>
      <Box
        aria-hidden="true"
        sx={{ display: { xs: "none", md: "block" }, mx: -6, mt: 1, lineHeight: 0 }}
      >
        <svg viewBox="0 0 440 298" width="100%" fill="none">
          <defs>
            <linearGradient id="hoja" x2="0" y2="1">
              <stop stopColor="#fff" />
              <stop offset="1" stopColor="#a7ebe5" />
            </linearGradient>
            <linearGradient id="sol" x2="0" y2="1">
              <stop stopColor="#ffde91" />
              <stop offset="1" stopColor="#ffac6a" />
            </linearGradient>
          </defs>
          {[110, 142, 176].map((r) => (
            <circle key={r} cx="220" cy="198" r={r} stroke="#6cdcd7" opacity=".24" />
          ))}
          <circle cx="220" cy="156" r="65" fill="url(#sol)" />
          <path d="M0 171Q85 133 220 206Q351 126 440 165V298H0Z" fill="#008c99" />
          <path d="M0 207Q115 150 220 215Q333 170 440 210V298H0Z" fill="#16b3b6" />
          <path d="M0 230Q125 192 220 245Q324 193 440 218V298H0Z" fill="#085566" />
          <path d="M0 250Q119 216 220 267Q350 216 440 250V298H0Z" fill="#073946" />
          {[false, true].map((flip) => (
            <g key={String(flip)} transform={flip ? "translate(440 0) scale(-1 1)" : undefined}>
              <path d="M220 248Q158 215 59 226L81 155Q170 149 220 211Z" fill="#043441" />
              <path d="M220 241Q161 207 67 218L89 152Q169 149 220 207Z" fill="#5fc7c8" />
              <path d="M220 235Q159 197 78 209L99 139Q171 141 220 204Z" fill="#86dcd8" />
              <path d="M220 232Q172 187 89 198L110 122Q180 126 220 192Z" fill="url(#hoja)" />
              <path d="M220 232Q208 164 133 134Q206 145 220 192Z" fill="#fff" opacity=".72" />
              <path
                d="M102 76v24m-12-12h24M153 48v12m-6-6h12"
                stroke="#b0f6ee"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <circle cx="64" cy="134" r="3" fill="#ffdc87" />
            </g>
          ))}
          <path d="M280 194l19-6-3 38-10-5-10 11Z" fill="#ffb76e" />
        </svg>
      </Box>
    </Box>
  );
}

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [visible, show] = useState(false);
  const [caps, setCaps] = useState(false);
  const [help, setHelp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const checkCaps = (e: KeyboardEvent) => setCaps(e.getModifierState("CapsLock"));

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    show(false);
    setError("");
    try {
      await api.post("/auth/login", { email: email.trim(), password });
      router.replace("/gestion");
    } catch (err) {
      const status = isAxiosError(err) ? err.response?.status : undefined;
      setError(
        status === 401
          ? "El correo o la contraseña son incorrectos."
          : status === 429
            ? "Hubo demasiados intentos. Esperá unos minutos antes de volver a ingresar."
            : "No pudimos iniciar sesión. Intentá nuevamente en unos minutos."
      );
      setLoading(false);
    }
  }

  return (
    <ThemeProvider theme={theme}>
      <Box
        component="main"
        sx={{
          display: "grid",
          placeItems: "center",
          minHeight: "100dvh",
          p: { xs: 1.5, sm: 4 },
          background: "radial-gradient(ellipse at 10% 5%,#def4f3,transparent 56%),#f2f6f9",
        }}
      >
        <Paper
          elevation={0}
          sx={{
            width: "100%",
            maxWidth: { xs: 490, md: 980 },
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "45% 55%" },
            overflow: "hidden",
            borderRadius: "24px",
            boxShadow: "0 20px 70px #113b4c16,0 2px 8px #113b4c0a",
          }}
        >
          <Portada />
          <Stack
            component="form"
            onSubmit={handleSubmit}
            aria-labelledby="login-title"
            aria-busy={loading}
            sx={{
              px: { xs: 2.5, sm: 6, lg: 8 },
              py: { xs: 3, sm: 5, md: 6 },
              gap: { xs: 2.5, md: 3 },
              justifyContent: "center",
              minWidth: 0,
            }}
          >
            <Image
              src="/assets/logos/logo_pba.svg"
              width={166}
              height={65}
              priority
              alt="Gobierno de la Provincia de Buenos Aires"
              style={{ height: "auto", maxWidth: "100%" }}
            />
            <Box>
              <Typography
                id="login-title"
                component="h1"
                sx={{ fontSize: { xs: 26, md: 31 }, fontWeight: 700, letterSpacing: "-.035em" }}
              >
                Iniciar sesión
              </Typography>
              <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                Ingresá con tu cuenta de gestión.
              </Typography>
            </Box>
            {error && <Alert severity="error">{error}</Alert>}
            <TextField
              id="correo"
              name="email"
              fullWidth
              label="Correo electrónico"
              type="email"
              required
              disabled={loading}
              autoComplete="username"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError("");
              }}
              slotProps={{
                htmlInput: { autoCapitalize: "none", spellCheck: false },
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <MailOutline fontSize="small" />
                    </InputAdornment>
                  ),
                },
              }}
            />
            <TextField
              id="clave"
              name="password"
              fullWidth
              label="Contraseña"
              type={visible ? "text" : "password"}
              required
              disabled={loading}
              autoComplete="current-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError("");
              }}
              onKeyDown={checkCaps}
              onKeyUp={checkCaps}
              onBlur={() => setCaps(false)}
              helperText={caps ? "Bloq Mayús está activado." : undefined}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockOutlined fontSize="small" />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <ActionIconButton
                        type="button"
                        disabled={loading}
                        edge="end"
                        aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
                        aria-controls="clave"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => show((v) => !v)}
                      >
                        {visible ? <VisibilityOffOutlined /> : <VisibilityOutlined />}
                      </ActionIconButton>
                    </InputAdornment>
                  ),
                },
              }}
            />
            <Button
              type="submit"
              variant="contained"
              disabled={loading}
              disableElevation
              endIcon={loading ? <CircularProgress color="inherit" size={18} /> : <ArrowForward />}
              sx={{
                minHeight: 50,
                fontSize: 16,
                fontWeight: 600,
              }}
            >
              {loading ? "Ingresando…" : "Ingresar"}
            </Button>
            <Box textAlign="center">
              <Button
                type="button"
                aria-expanded={help}
                aria-controls="ayuda"
                onClick={() => setHelp((v) => !v)}
                sx={{ color: "#006b78", fontWeight: 600 }}
              >
                ¿Olvidaste tu contraseña?
              </Button>
              <Typography
                id="ayuda"
                hidden={!help}
                variant="body2"
                color="text.secondary"
                sx={{ mt: 1 }}
              >
                Pedile al administrador del sistema que restablezca tu contraseña. Indicá el correo
                de tu cuenta.
              </Typography>
            </Box>
          </Stack>
        </Paper>
      </Box>
    </ThemeProvider>
  );
}
