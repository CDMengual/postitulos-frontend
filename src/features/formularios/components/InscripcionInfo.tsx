"use client";

import { panelStyle } from "@/shared/theme/gestion";
import { useId, type ReactNode } from "react";
import { Box, Divider, Paper, Stack, Typography } from "@mui/material";
import type { Postitulo } from "@/features/postitulos/model/types";
import PostituloDocuments, {
  documentItems,
} from "@/features/postitulos/components/PostituloDocuments";
import { formatDate } from "@/shared/lib/date";

import type { CampoFormulario } from "../model/types";

interface Props {
  motivo?: string | null;
  campos?: CampoFormulario[];
  postitulo?: Partial<Postitulo> | null;
  fechaInicioInscripcion?: string | null;
  fechaFinInscripcion?: string | null;
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  const id = useId();
  return (
    <Box component="section" aria-labelledby={id}>
      <Typography id={id} component="h3" variant="h6" fontWeight={600} mb={2}>
        {title}
      </Typography>
      {children}
    </Box>
  );
}

function Requirements({ title, items }: { title: string; items: string[] }) {
  if (!items.length) return null;
  return (
    <Box>
      <Typography component="h4" variant="subtitle1" fontWeight={600} mb={1}>
        {title}
      </Typography>
      <Box component="ul" sx={{ m: 0, pl: 2.5, "& li + li": { mt: 1 } }}>
        {items.map((item, index) => (
          <Typography component="li" key={index} sx={{ lineHeight: 1.8 }}>
            {item}
          </Typography>
        ))}
      </Box>
    </Box>
  );
}

export default function InscripcionInfo({
  motivo,
  postitulo,
  campos,
  fechaInicioInscripcion,
  fechaFinInscripcion,
}: Props) {
  const personalizadas = campos?.some((c) => c.id === "dni" && c.reglas === "formulario");
  const excluyentes = personalizadas
    ? (campos ?? []).filter((c) => c.excluyente).map((c) => c.label)
    : (postitulo?.requisitos?.excluyentes ?? []);
  const prioritarios = personalizadas
    ? (campos ?? []).filter((c) => c.prioritario).flatMap((c) => c.options ?? [])
    : (postitulo?.requisitos?.prioritarios ?? []);
  const date = (value: string) => formatDate(value, "short", { timeZone: "UTC" });
  const periodo =
    fechaInicioInscripcion && fechaFinInscripcion
      ? date(fechaInicioInscripcion) + " al " + date(fechaFinInscripcion)
      : fechaInicioInscripcion
        ? "Desde el " + date(fechaInicioInscripcion)
        : fechaFinInscripcion
          ? "Hasta el " + date(fechaFinInscripcion)
          : null;
  const titulo = postitulo?.tipos?.[0]?.titulo || postitulo?.nombre;

  return (
    <Paper variant="outlined" sx={{ ...panelStyle, p: { xs: 2.5, sm: 4 }, mb: 4 }}>
      <Stack spacing={{ xs: 3, sm: 4 }} divider={<Divider />}>
        <Box component="header">
          <Typography component="h2" variant="h5" fontWeight={700} color="text.primary" mb={1}>
            {motivo ? "Información y requisitos" : "Preinscripción"}
          </Typography>
          <Typography color="text.secondary" sx={{ lineHeight: 1.8 }}>
            {motivo
              ? "Inscripción · " + motivo
              : "Leé la información del postítulo y los requisitos antes de completar tu postulación."}
          </Typography>
        </Box>

        {titulo && (
          <Section title="Postítulo">
            <Typography variant="subtitle1" fontWeight={500} sx={{ lineHeight: 1.6 }}>
              {titulo}
            </Typography>
          </Section>
        )}

        {postitulo?.descripcion?.trim() && (
          <Section title="Descripción">
            <Typography sx={{ whiteSpace: "pre-line", lineHeight: 1.8, overflowWrap: "anywhere" }}>
              {postitulo.descripcion}
            </Typography>
          </Section>
        )}

        {postitulo?.destinatarios?.trim() && (
          <Section title="Destinatarios">
            <Typography sx={{ whiteSpace: "pre-line", lineHeight: 1.8, overflowWrap: "anywhere" }}>
              {postitulo.destinatarios}
            </Typography>
          </Section>
        )}

        {(postitulo?.modalidad?.trim() || postitulo?.cargaHoraria != null) && (
          <Section title="Datos de cursada">
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))" },
                gap: 2.5,
              }}
            >
              {postitulo.modalidad?.trim() && (
                <Box>
                  <Typography variant="body2" color="text.secondary" mb={0.5}>
                    Modalidad
                  </Typography>
                  <Typography fontWeight={500}>{postitulo.modalidad}</Typography>
                </Box>
              )}
              {postitulo.cargaHoraria != null && (
                <Box>
                  <Typography variant="body2" color="text.secondary" mb={0.5}>
                    Carga horaria
                  </Typography>
                  <Typography fontWeight={500}>{postitulo.cargaHoraria} horas</Typography>
                </Box>
              )}
            </Box>
          </Section>
        )}

        {(excluyentes.length > 0 || prioritarios.length > 0) && (
          <Section title="Requisitos">
            <Stack spacing={3}>
              <Requirements title="Excluyentes" items={excluyentes} />
              <Requirements title="Prioritarios" items={prioritarios} />
            </Stack>
          </Section>
        )}

        {documentItems(postitulo).length > 0 && (
          <Section title="Documentos del postítulo">
            <PostituloDocuments postitulo={postitulo} showHeading={false} outlined={false} />
          </Section>
        )}

        {periodo && (
          <Section title="Período de inscripción">
            <Typography fontWeight={500} sx={{ lineHeight: 1.8 }}>
              {periodo}
            </Typography>
            <Typography color="text.secondary" sx={{ lineHeight: 1.8 }}>
              La inscripción puede cerrar antes si se completa el cupo.
            </Typography>
          </Section>
        )}

        {!motivo && (
          <Section title="Importante">
            <Typography sx={{ lineHeight: 1.8 }}>
              Completar este formulario no garantiza la vacante. Una vez procesada la información,
              se te asignará un ISFD/ISFDyT sede y nos comunicaremos a través del correo electrónico
              registrado. Para completar la inscripción, deberás enviar la documentación requerida a
              la sede correspondiente, donde será validada.
            </Typography>
          </Section>
        )}
      </Stack>
    </Paper>
  );
}
