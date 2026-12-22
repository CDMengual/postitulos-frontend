"use client";

import DetailTabs from "@/shared/components/ui/DetailTabs";
import { panelStyle } from "@/shared/theme/gestion";
import DetailHeader from "@/shared/components/ui/DetailHeader";
import ContentLoading from "@/shared/components/ui/ContentLoading";

import { useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import { Box, Button, Stack, Typography } from "@mui/material";
import { DataGrid, GridColDef } from "@mui/x-data-grid";
import Pill from "@/shared/components/ui/Pill";
import { getEstadoCohorteMeta } from "@/constants/pillColor";
import { CohorteSnapshotsSection, useCohorteDetail } from "@/features/cohortes";

const formatDate = (value?: string) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("es-AR").format(date);
};

export default function CohorteDetailPage() {
  const params = useParams();
  const id = typeof params.id === "string" ? params.id : undefined;
  const router = useRouter();
  const { cohorte, institutosMeta, loading } = useCohorteDetail(id);

  const institutosRows = useMemo(
    () =>
      [...(cohorte?.institutos ?? [])]
        .map((instituto) => {
          const meta = institutosMeta[instituto.id];

          return {
            id: instituto.id,
            region:
              meta?.regionId !== null && meta?.regionId !== undefined ? String(meta.regionId) : "-",
            regionOrden: meta?.regionId ?? Number.MAX_SAFE_INTEGER,
            distrito: meta?.distritoNombre || `Distrito ${instituto.distritoId}`,
            nombre: instituto.nombre,
          };
        })
        .sort((a, b) => {
          if (a.regionOrden !== b.regionOrden) return a.regionOrden - b.regionOrden;
          const distritoCompare = a.distrito.localeCompare(b.distrito);
          if (distritoCompare !== 0) return distritoCompare;
          return a.nombre.localeCompare(b.nombre);
        }),
    [cohorte?.institutos, institutosMeta]
  );

  const institutosColumns: GridColDef[] = [
    { field: "region", headerName: "Region", width: 110 },
    { field: "distrito", headerName: "Distrito", flex: 1, minWidth: 200 },
    { field: "nombre", headerName: "Instituto", flex: 1.5, minWidth: 260 },
  ];

  if (loading && !cohorte) {
    return <ContentLoading />;
  }

  if (!cohorte) return null;

  const estadoMeta = getEstadoCohorteMeta(cohorte.estado);

  return (
    <>
      <Stack spacing={2}>
        <DetailHeader
          section="cohortes"
          title={cohorte.nombre}
          description={
            <Stack direction="row" alignItems="center" flexWrap="wrap" gap={1}>
              <Pill label={estadoMeta.label} color={estadoMeta.color} variant="filled" />
            </Stack>
          }
          actions={
            <Button
              variant="outlined"
              size="small"
              onClick={() => router.push(`/gestion/inscripciones?cohorteId=${cohorte.id}`)}
            >
              Ver inscripciones
            </Button>
          }
        />
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "repeat(2,1fr)", md: "repeat(4,1fr)" },
            gap: 2,
          }}
        >
          {[
            ["Inscriptos", cohorte.cantidadInscriptos],
            ["Aulas", cohorte.cantidadAulas],
            ["Institutos", institutosRows.length],
            ["Cupos totales", cohorte.cuposTotales],
          ].map(([label, value]) => (
            <Box key={label} sx={{ ...panelStyle, p: 2, bgcolor: "background.paper" }}>
              <Typography variant="body2" color="text.secondary">
                {label}
              </Typography>
              <Typography variant="h5">{value ?? "—"}</Typography>
            </Box>
          ))}
        </Box>
        <DetailTabs
          sections={[
            {
              label: "General",
              content: (
                <>
                  <Stack direction={{ xs: "column", sm: "row" }} spacing={3} flexWrap="wrap" mb={2}>
                    <Box flex={4}>
                      <Typography variant="body2" color="text.secondary">
                        Postitulo
                      </Typography>
                      <Typography fontWeight={500}>{cohorte.postitulo?.nombre || "-"}</Typography>
                    </Box>
                    <Box flex={1}>
                      <Typography variant="body2" color="text.secondary">
                        Año
                      </Typography>
                      <Typography fontWeight={500}>{cohorte.anio}</Typography>
                    </Box>
                  </Stack>
                </>
              ),
            },
            {
              label: "Institutos",
              content: (
                <>
                  {!institutosRows.length ? (
                    <Typography color="text.secondary">No hay institutos asignados.</Typography>
                  ) : (
                    <Box sx={{ width: "100%", minHeight: 420 }}>
                      <DataGrid
                        rows={institutosRows}
                        columns={institutosColumns}
                        disableRowSelectionOnClick
                        initialState={{
                          sorting: {
                            sortModel: [{ field: "region", sort: "asc" }],
                          },
                          pagination: {
                            paginationModel: { pageSize: 10, page: 0 },
                          },
                        }}
                        pageSizeOptions={[10, 25, 50]}
                        localeText={{
                          noRowsLabel: "No hay institutos asignados.",
                        }}
                      />
                    </Box>
                  )}
                </>
              ),
            },
            {
              label: "Evolución mensual",
              content: (
                <>
                  <CohorteSnapshotsSection cohorteId={cohorte.id} />
                </>
              ),
            },
            {
              label: "Fechas",
              content: (
                <>
                  <Stack direction={{ xs: "column", sm: "row" }} spacing={3} flexWrap="wrap">
                    <Box flex={1}>
                      <Typography variant="body2" color="text.secondary">
                        Inicio cohorte
                      </Typography>
                      <Typography fontWeight={500}>{formatDate(cohorte.fechaInicio)}</Typography>
                    </Box>
                    <Box flex={1}>
                      <Typography variant="body2" color="text.secondary">
                        Fin cohorte
                      </Typography>
                      <Typography fontWeight={500}>{formatDate(cohorte.fechaFin)}</Typography>
                    </Box>
                    <Box flex={1}>
                      <Typography variant="body2" color="text.secondary">
                        Inicio inscripcion
                      </Typography>
                      <Typography fontWeight={500}>
                        {formatDate(cohorte.fechaInicioInscripcion)}
                      </Typography>
                    </Box>
                    <Box flex={1}>
                      <Typography variant="body2" color="text.secondary">
                        Fin inscripcion
                      </Typography>
                      <Typography fontWeight={500}>
                        {formatDate(cohorte.fechaFinInscripcion)}
                      </Typography>
                    </Box>
                  </Stack>
                </>
              ),
            },
            {
              label: "Cupos",
              content: (
                <>
                  <Stack direction={{ xs: "column", sm: "row" }} spacing={3} flexWrap="wrap">
                    <Box flex={1}>
                      <Typography variant="body2" color="text.secondary">
                        Cupos
                      </Typography>
                      <Typography fontWeight={500}>{cohorte.cupos ?? "-"}</Typography>
                    </Box>
                    <Box flex={1}>
                      <Typography variant="body2" color="text.secondary">
                        Lista de espera
                      </Typography>
                      <Typography fontWeight={500}>{cohorte.cuposListaEspera ?? "-"}</Typography>
                    </Box>
                    <Box flex={1}>
                      <Typography variant="body2" color="text.secondary">
                        Cupos totales
                      </Typography>
                      <Typography fontWeight={500}>{cohorte.cuposTotales ?? "-"}</Typography>
                    </Box>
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
