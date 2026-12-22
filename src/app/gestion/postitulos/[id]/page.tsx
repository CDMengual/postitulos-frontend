"use client";

import DetailTabs from "@/shared/components/ui/DetailTabs";
import DetailHeader from "@/shared/components/ui/DetailHeader";
import ContentLoading from "@/shared/components/ui/ContentLoading";

import { useParams } from "next/navigation";
import { Box, Divider, Stack, Typography } from "@mui/material";
import { getPostituloTypeMeta } from "@/constants/pillColor";
import { getPostituloColor } from "@/constants/postitulosColors";
import { usePostituloDetail } from "@/features/postitulos";
import PostituloDocuments from "@/features/postitulos/components/PostituloDocuments";
import Pill from "@/shared/components/ui/Pill";

export default function PostituloDetailPage() {
  const params = useParams();
  const id = typeof params.id === "string" ? params.id : undefined;
  const { postitulo, loading } = usePostituloDetail(id);

  if (loading && !postitulo) {
    return <ContentLoading />;
  }

  if (!postitulo) return null;

  const requisitosExcluyentes = postitulo.requisitos?.excluyentes ?? [];
  const requisitosPrioritarios = postitulo.requisitos?.prioritarios ?? [];
  const hasRequisitos = requisitosExcluyentes.length > 0 || requisitosPrioritarios.length > 0;

  return (
    <>
      <Stack spacing={2}>
        <DetailHeader
          section="postitulos"
          title={postitulo.nombre}
          description={
            <Stack direction="row" alignItems="center" flexWrap="wrap" gap={1}>
              {postitulo.tipos?.map((tipo) => {
                const meta = getPostituloTypeMeta(tipo.tipo);
                return (
                  <Pill key={tipo.id} label={meta.label} color={meta.color} variant="filled" />
                );
              })}
              {postitulo.codigo && (
                <Pill
                  label={postitulo.codigo}
                  color={getPostituloColor(postitulo.codigo)}
                  variant="outlined"
                />
              )}
            </Stack>
          }
        />
        <DetailTabs
          sections={[
            {
              label: "General",
              content: (
                <>
                  <Box mb={3}>
                    <PostituloDocuments postitulo={postitulo} />
                  </Box>

                  <Stack
                    direction={{ xs: "column", sm: "row" }}
                    spacing={3}
                    useFlexGap
                    flexWrap="wrap"
                  >
                    <Box flex={1}>
                      <Typography variant="body2" color="text.secondary">
                        Carga horaria
                      </Typography>
                      <Typography fontWeight={500}>
                        {postitulo.cargaHoraria ?? "No disponible"}
                      </Typography>
                    </Box>
                    <Box flex={1}>
                      <Typography variant="body2" color="text.secondary">
                        Horas sincronicas
                      </Typography>
                      <Typography fontWeight={500}>{postitulo.horasSincronicas || "-"}</Typography>
                    </Box>
                    <Box flex={1}>
                      <Typography variant="body2" color="text.secondary">
                        Horas virtuales
                      </Typography>
                      <Typography fontWeight={500}>{postitulo.horasVirtuales || "-"}</Typography>
                    </Box>
                  </Stack>
                </>
              ),
            },
            {
              label: "Título",
              content: (
                <>
                  <Stack direction={{ xs: "column", sm: "row" }} spacing={2} flexWrap="wrap">
                    {postitulo.tipos?.map((tipo) => (
                      <Box key={tipo.id} mb={2}>
                        <Typography variant="body2" color="text.secondary">
                          {getPostituloTypeMeta(tipo.tipo).label}
                        </Typography>
                        <Typography fontWeight={500}>{tipo.titulo}</Typography>
                        <Divider sx={{ mt: 1, mb: 1 }} />
                      </Box>
                    ))}
                  </Stack>
                </>
              ),
            },
            {
              label: "Equipo académico",
              content: (
                <>
                  <Stack direction={{ xs: "column", sm: "row" }} spacing={2} flexWrap="wrap">
                    <Box flex={1}>
                      <Typography variant="body2" color="text.secondary">
                        Coordinadores
                      </Typography>
                      <Typography fontWeight={500}>{postitulo.coordinadores || "-"}</Typography>
                    </Box>
                    <Box flex={1}>
                      <Typography variant="body2" color="text.secondary">
                        Autores
                      </Typography>
                      <Typography fontWeight={500}>{postitulo.autores || "-"}</Typography>
                    </Box>
                  </Stack>
                </>
              ),
            },
            {
              label: "Descripción y destinatarios",
              content: (
                <>
                  <Stack direction={{ xs: "column", sm: "row" }} spacing={0} flexWrap="wrap">
                    <Box mb={2}>
                      <Typography variant="body2" color="text.secondary">
                        Descripcion
                      </Typography>
                      <Typography mb={2}>{postitulo.descripcion || "-"}</Typography>
                    </Box>
                    <Box>
                      <Typography variant="body2" color="text.secondary">
                        Destinatarios
                      </Typography>
                      <Typography mb={2}>{postitulo.destinatarios || "-"}</Typography>
                    </Box>
                  </Stack>
                </>
              ),
            },
            hasRequisitos && {
              label: "Requisitos",
              content: (
                <>
                  <Stack spacing={3}>
                    {requisitosExcluyentes.length > 0 && (
                      <Box>
                        <Typography variant="body2" color="text.secondary" mb={1}>
                          Requisitos excluyentes
                        </Typography>
                        <Stack>
                          {requisitosExcluyentes.map((req, index) => (
                            <Typography key={index}>{req}</Typography>
                          ))}
                        </Stack>
                      </Box>
                    )}

                    {requisitosPrioritarios.length > 0 && (
                      <Box>
                        <Typography variant="body2" color="text.secondary" mb={1}>
                          Requisitos prioritarios
                        </Typography>
                        <Stack>
                          {requisitosPrioritarios.map((req, index) => (
                            <Typography key={index}>{req}</Typography>
                          ))}
                        </Stack>
                      </Box>
                    )}
                  </Stack>
                </>
              ),
            },
          ]}
        />
      </Stack>
    </>
  );
}
