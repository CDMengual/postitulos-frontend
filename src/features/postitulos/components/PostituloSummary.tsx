"use client";

import { Box, Stack, Typography } from "@mui/material";
import ScheduleOutlinedIcon from "@mui/icons-material/ScheduleOutlined";
import SchoolOutlinedIcon from "@mui/icons-material/SchoolOutlined";
import type { Postitulo } from "../model/types";

type Props = { postitulo?: Pick<Postitulo, "descripcion" | "modalidad" | "cargaHoraria"> | null };

export default function PostituloSummary({ postitulo }: Props) {
  if (!postitulo) return null;
  return (
    <Stack spacing={2.5}>
      {postitulo.descripcion?.trim() && (
        <Box>
          <Typography variant="subtitle2" color="text.secondary">
            Descripción
          </Typography>
          <Typography sx={{ whiteSpace: "pre-line", lineHeight: 1.8, overflowWrap: "anywhere" }}>
            {postitulo.descripcion}
          </Typography>
        </Box>
      )}
      {(postitulo.modalidad?.trim() || postitulo.cargaHoraria != null) && (
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))" },
            gap: 2,
            p: { xs: 2, sm: 2.5 },
            bgcolor: "grey.50",
            border: "1px solid",
            borderColor: "divider",
            borderRadius: 2,
          }}
        >
          {postitulo.modalidad?.trim() && (
            <Box>
              <Stack direction="row" spacing={1} alignItems="center" mb={0.5}>
                <SchoolOutlinedIcon sx={{ fontSize: 20, color: "primary.dark" }} />
                <Typography variant="subtitle2" color="text.secondary">
                  Modalidad
                </Typography>
              </Stack>
              <Typography fontWeight={600}>{postitulo.modalidad}</Typography>
            </Box>
          )}
          {postitulo.cargaHoraria != null && (
            <Box>
              <Stack direction="row" spacing={1} alignItems="center" mb={0.5}>
                <ScheduleOutlinedIcon sx={{ fontSize: 20, color: "primary.dark" }} />
                <Typography variant="subtitle2" color="text.secondary">
                  Carga horaria
                </Typography>
              </Stack>
              <Typography fontWeight={600}>{postitulo.cargaHoraria} horas</Typography>
            </Box>
          )}
        </Box>
      )}
    </Stack>
  );
}
