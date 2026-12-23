"use client";

import { panelStyle } from "@/shared/theme/gestion";
import DetailHeader from "@/shared/components/ui/DetailHeader";
import { useParams } from "next/navigation";
import { Box, Button, Card, CardContent, Stack, Typography } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import { useUserContext } from "@/shared/components/providers/UserProvider";
import ContentLoading from "@/shared/components/ui/ContentLoading";
import Pill from "@/shared/components/ui/Pill";
import { getEstadoCohorteMeta } from "@/constants/pillColor";
import { AulaCursanteAddDialog, AulaCursantesTable, useAulaDetail } from "@/features/aulas";
import { useState } from "react";

export default function AulaDetailPage() {
  const { id } = useParams();
  const { user } = useUserContext();
  const aulaId = Number(id);
  const [openAdd, setOpenAdd] = useState(false);
  const { aula, loading, refresh } = useAulaDetail(aulaId);

  if (loading && !aula) return <ContentLoading />;
  if (!aula) return null;

  const estadoMeta = getEstadoCohorteMeta(aula.cohorte?.estado);

  return (
    <>
      <Stack spacing={2}>
        <DetailHeader
          section="aulas"
          title={aula.codigo}
          description={
            <Stack direction="row" alignItems="center" flexWrap="wrap" gap={1}>
              <Pill label={estadoMeta.label} color={estadoMeta.color} />
            </Stack>
          }
          actions={
            user?.rol === "ADMIN" && (
              <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpenAdd(true)}>
                Inscribir cursantes
              </Button>
            )
          }
        />
        <Card variant="outlined" sx={panelStyle}>
          <CardContent>
            <Typography>
              <strong>Postítulo:</strong> {aula.cohorte?.postitulo?.nombre || "-"}
            </Typography>
            <Typography>
              <strong>Cohorte:</strong> {aula.cohorte?.nombre || "-"}
            </Typography>
            <Typography>
              <strong>Instituto:</strong> {aula.instituto?.nombre || "No asignado"}
            </Typography>
            <Typography>
              <strong>Referente(s):</strong>{" "}
              {aula.referentes?.length
                ? aula.referentes
                    .map((referente) => `${referente.nombre} ${referente.apellido}`)
                    .join(", ")
                : "-"}
            </Typography>
          </CardContent>
        </Card>
        <Box mt={2}>
          <AulaCursantesTable
            data={aula.cursantes}
            puedeRevisarDocumentos={aula.puedeRevisarDocumentos}
            aulaId={aulaId}
            aulaNombre={aula.nombre}
            onDeleted={() => void refresh()}
          />
        </Box>

        <AulaCursanteAddDialog
          open={openAdd}
          onClose={() => setOpenAdd(false)}
          aulaId={aulaId}
          onCreated={() => void refresh()}
        />
      </Stack>
    </>
  );
}
