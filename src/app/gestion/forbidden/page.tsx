"use client";

import { panelStyle } from "@/shared/theme/gestion";
import { Stack, Typography, Button } from "@mui/material";
import { useRouter } from "next/navigation";
import LockIcon from "@mui/icons-material/Lock";

export default function NoAutorizadoPage() {
  const router = useRouter();

  return (
    <Stack
      sx={{ ...panelStyle, bgcolor: "background.paper", px: 2, py: 7, textAlign: "center" }}
      alignItems="center"
      justifyContent="center"
      spacing={2}
    >
      <LockIcon color="error" sx={{ fontSize: 64 }} />
      <Typography component="h1" variant="h5" fontWeight={600}>
        Acceso no permitido
      </Typography>
      <Typography color="text.secondary" textAlign="center" maxWidth={400}>
        No tenés permisos para acceder a este recurso o sección.
      </Typography>
      <Button variant="contained" onClick={() => router.push("/gestion")}>
        Volver al inicio
      </Button>
    </Stack>
  );
}
