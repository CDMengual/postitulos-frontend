"use client";

import { panelStyle } from "@/shared/theme/gestion";
import { Stack, Typography, Button } from "@mui/material";
import { useRouter } from "next/navigation";
import SearchOffIcon from "@mui/icons-material/SearchOff";

export default function NotFoundPage() {
  const router = useRouter();

  return (
    <Stack
      sx={{ ...panelStyle, bgcolor: "background.paper", px: 2, py: 7, textAlign: "center" }}
      alignItems="center"
      justifyContent="center"
      spacing={2}
    >
      <SearchOffIcon sx={{ color: "primary.dark", fontSize: 64 }} />
      <Typography component="h1" variant="h5" fontWeight={600}>
        Página no encontrada
      </Typography>
      <Typography color="text.secondary" textAlign="center" maxWidth={400}>
        El recurso al que intentás acceder no existe o fue eliminado.
      </Typography>
      <Button variant="contained" onClick={() => router.push("/gestion")}>
        Volver al inicio
      </Button>
    </Stack>
  );
}
