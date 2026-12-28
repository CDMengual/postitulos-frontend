"use client";

import CompactBars from "./CompactBars";
import { useMediaQuery } from "@mui/material";
import { chartAnimation, chartTooltip } from "./chartStyles";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Box,
  Card,
  CardContent,
  FormControl,
  MenuItem,
  Select,
  Stack,
  Typography,
} from "@mui/material";
import {
  ArcElement,
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  ChartConfiguration,
  DoughnutController,
  Legend,
  LinearScale,
  Tooltip,
} from "chart.js";
import { DashboardPostituloRow, DashboardResumen } from "@/features/dashboard/model/types";

Chart.register(
  ArcElement,
  BarController,
  BarElement,
  CategoryScale,
  DoughnutController,
  Legend,
  LinearScale,
  Tooltip
);

interface Props {
  postitulos: DashboardPostituloRow[];
  resumen: DashboardResumen;
}

type CursanteMetricKey =
  | "cursantesActivos"
  | "cursantes"
  | "cursantesBaja"
  | "cursantesFinalizados"
  | "cursantesAdeudan";

const estadoPalette = [
  {
    key: "cohortesInscripcion",
    label: "Inscripción",
    valueKey: "cohortesInscripcion",
    color: "#de961e",
  },
  { key: "cohortesActivas", label: "Activas", valueKey: "cohortesActivas", color: "#087f61" },
  { key: "cohortesInactivas", label: "Inactivas", valueKey: "cohortesInactivas", color: "#78909c" },
  {
    key: "cohortesFinalizadas",
    label: "Finalizadas",
    valueKey: "cohortesFinalizadas",
    color: "#2269bc",
  },
  {
    key: "cohortesCanceladas",
    label: "Canceladas",
    valueKey: "cohortesCanceladas",
    color: "#bc4257",
  },
] as const;

const estadoTooltipLabelMap = {
  INSCRIPCION: "Inscripción",
  ACTIVA: "Activas",
  INACTIVA: "Inactivas",
  FINALIZADA: "Finalizadas",
  CANCELADA: "Canceladas",
} as const;

const chartMetricOptions: Array<{
  value: CursanteMetricKey;
  label: string;
  color: string;
}> = [
  { value: "cursantesActivos", label: "Activos", color: "#087f61" },
  { value: "cursantes", label: "Totales", color: "#007c8c" },
  { value: "cursantesBaja", label: "Baja", color: "#bc4257" },
  { value: "cursantesFinalizados", label: "Finalizados", color: "#2269bc" },
  { value: "cursantesAdeudan", label: "Adeudan", color: "#de961e" },
];

function formatPostituloLabel(item: DashboardPostituloRow, includeYear: boolean) {
  const baseLabel = item.codigo ? `${item.nombre} (${item.codigo})` : item.nombre;
  return includeYear ? `${baseLabel} - ${item.anio}` : baseLabel;
}

function formatEstadoDetailLabel(item: DashboardPostituloRow) {
  const baseLabel = item.codigo ? `${item.nombre} (${item.codigo})` : item.nombre;
  return `${baseLabel} - ${item.anio}`;
}

export default function DashboardCharts({ postitulos, resumen }: Props) {
  const [choice, setSelectedMetric] = useState<CursanteMetricKey | null>(null);
  const selectedMetric = choice ?? (resumen.cursantesActivos ? "cursantesActivos" : "cursantes");
  const compact = useMediaQuery("(max-width: 639px)");
  const barChartRef = useRef<HTMLCanvasElement | null>(null);
  const donutChartRef = useRef<HTMLCanvasElement | null>(null);
  const barChartInstanceRef = useRef<Chart<"bar"> | null>(null);
  const donutChartInstanceRef = useRef<Chart<"doughnut"> | null>(null);

  const selectedMetricOption =
    chartMetricOptions.find((item) => item.value === selectedMetric) ?? chartMetricOptions[0];

  const chartRows = useMemo(() => {
    return Array.from(
      postitulos.reduce<
        Map<
          number,
          {
            id: number;
            label: string;
            value: number;
            cursantes: number;
          }
        >
      >((acc, item) => {
        const current = acc.get(item.postituloId);
        if (current) {
          current.value += item[selectedMetric];
          current.cursantes += item.cursantes;
          return acc;
        }

        acc.set(item.postituloId, {
          id: item.postituloId,
          label: formatPostituloLabel(item, false),
          value: item[selectedMetric],
          cursantes: item.cursantes,
        });
        return acc;
      }, new Map())
    )
      .map(([, item]) => item)
      .sort((a, b) => {
        const diff = b.value - a.value;
        if (diff !== 0) return diff;
        if (b.cursantes !== a.cursantes) return b.cursantes - a.cursantes;
        return a.label.localeCompare(b.label);
      })
      .slice(0, 8)
      .map((item) => ({
        id: String(item.id),
        label: item.label,
        value: item.value,
      }));
  }, [postitulos, selectedMetric]);

  useEffect(() => {
    const canvas = barChartRef.current;
    if (!canvas) return;

    barChartInstanceRef.current?.destroy();

    const config: ChartConfiguration<"bar"> = {
      type: "bar",
      data: {
        labels: chartRows.map((item) => item.label),
        datasets: [
          {
            label: selectedMetricOption.label,
            data: chartRows.map((item) => item.value),
            backgroundColor: ({ chart }) => {
              const { ctx, chartArea } = chart;
              const color = selectedMetricOption.color;
              if (!chartArea) return color;
              const gradient = ctx.createLinearGradient(chartArea.left, 0, chartArea.right, 0);
              gradient.addColorStop(0, color + "ad");
              gradient.addColorStop(1, color);
              return gradient;
            },
            borderRadius: 8,
            borderSkipped: false,
            maxBarThickness: 28,
          },
        ],
      },
      options: {
        indexAxis: "y",
        maintainAspectRatio: false,
        animation: chartAnimation(),
        responsive: true,

        plugins: {
          legend: {
            display: false,
          },
          tooltip: {
            ...chartTooltip,
            callbacks: {
              label: (context) =>
                `${selectedMetricOption.label}: ${Number(context.raw).toLocaleString("es-AR")}`,
            },
          },
        },
        scales: {
          x: {
            beginAtZero: true,
            ticks: {
              precision: 0,
            },
            grid: {
              color: "#e5ebef",
            },
            border: {
              display: false,
            },
          },
          y: {
            ticks: {
              color: "#475467",
              callback: function (value) {
                const text = this.getLabelForValue(Number(value));
                const limit = this.chart.width < 360 ? 13 : 23;
                return text.length > limit ? text.slice(0, limit - 1) + "…" : text;
              },
              font: {
                size: 12,
              },
            },
            grid: {
              display: false,
            },
            border: {
              display: false,
            },
          },
        },
      },
    };

    barChartInstanceRef.current = new Chart(canvas, config);

    return () => {
      barChartInstanceRef.current?.destroy();
      barChartInstanceRef.current = null;
    };
  }, [chartRows, selectedMetric, selectedMetricOption, compact]);

  const nonZeroEstadoData = useMemo(
    () =>
      estadoPalette
        .map((item) => ({
          label: item.label,
          color: item.color,
          value: resumen[item.valueKey],
        }))
        .filter((item) => item.value > 0),
    [resumen]
  );
  const totalEstados = nonZeroEstadoData.reduce((acc, item) => acc + item.value, 0);
  const cohortesPorEstado = useMemo(
    () =>
      postitulos.reduce<Record<string, string[]>>((acc, item) => {
        const estado = estadoTooltipLabelMap[item.estado];
        const currentItems = acc[estado] ?? [];
        currentItems.push(formatEstadoDetailLabel(item));
        acc[estado] = currentItems.sort((a, b) => a.localeCompare(b));
        return acc;
      }, {}),
    [postitulos]
  );

  useEffect(() => {
    const canvas = donutChartRef.current;
    if (!canvas) return;

    donutChartInstanceRef.current?.destroy();

    const config: ChartConfiguration<"doughnut"> = {
      type: "doughnut",
      plugins: [
        {
          id: "cohortTotal",
          afterDatasetsDraw(chart) {
            const arc = chart.getDatasetMeta(0).data[0];
            if (!arc) return;
            const ctx = chart.ctx;
            ctx.save();
            ctx.textAlign = "center";
            ctx.fillStyle = "#1d2939";
            ctx.font = '700 30px "Inter Variable", sans-serif';
            ctx.fillText(totalEstados.toLocaleString("es-AR"), arc.x, arc.y, 100);
            ctx.fillStyle = "#475467";
            ctx.font = '14px "Inter Variable", sans-serif';
            ctx.fillText(totalEstados === 1 ? "cohorte" : "cohortes", arc.x, arc.y + 22);
            ctx.restore();
          },
        },
      ],
      data: {
        labels: nonZeroEstadoData.map((item) => item.label),
        datasets: [
          {
            data: nonZeroEstadoData.map((item) => item.value),
            backgroundColor: nonZeroEstadoData.map((item) => item.color),
            borderWidth: 2,
            borderColor: "#fff",
            borderRadius: 5,
            hoverOffset: 8,
          },
        ],
      },
      options: {
        maintainAspectRatio: false,
        animation: chartAnimation(),
        cutout: "72%",
        plugins: {
          legend: {
            display: true,
            position: "bottom",
            labels: {
              usePointStyle: true,
              pointStyle: "circle",
              padding: 16,
              boxWidth: 10,
            },
          },
          tooltip: {
            ...chartTooltip,
            callbacks: {
              label: (context) => [
                `${context.label}: ${Number(context.raw).toLocaleString("es-AR")}`,
                ...(cohortesPorEstado[context.label] ?? []).map((item) => `- ${item}`),
              ],
            },
          },
        },
      },
    };

    donutChartInstanceRef.current = new Chart(canvas, config);

    return () => {
      donutChartInstanceRef.current?.destroy();
      donutChartInstanceRef.current = null;
    };
  }, [cohortesPorEstado, nonZeroEstadoData, totalEstados]);

  return (
    <Stack direction={{ xs: "column", lg: "row" }} spacing={2}>
      <Card sx={{ flex: 1, minWidth: 0 }}>
        <CardContent sx={{ p: 2.5 }}>
          <Stack spacing={2}>
            <Stack
              direction={{ xs: "column", sm: "row" }}
              justifyContent="space-between"
              alignItems={{ xs: "flex-start", sm: "center" }}
              spacing={1.5}
            >
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  Cursantes por postítulo
                </Typography>
              </Box>

              <FormControl size="small" sx={{ minWidth: 135 }}>
                <Select
                  inputProps={{ "aria-label": "Estado de cursantes" }}
                  value={selectedMetric}
                  onChange={(event) => setSelectedMetric(event.target.value as CursanteMetricKey)}
                >
                  {chartMetricOptions.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Stack>

            {chartRows.some((row) => row.value > 0) ? (
              compact ? (
                <CompactBars rows={chartRows} color={selectedMetricOption.color} />
              ) : (
                <Box sx={{ height: Math.max(280, chartRows.length * 54) }}>
                  <canvas
                    role="img"
                    aria-label={chartRows.map((item) => item.label + ": " + item.value).join(", ")}
                    ref={barChartRef}
                  />
                </Box>
              )
            ) : (
              <Typography color="text.secondary">
                No hay cursantes para esta selección. Probá con otro estado o período.
              </Typography>
            )}
          </Stack>
        </CardContent>
      </Card>

      <Card sx={{ flex: 1, minWidth: 0 }}>
        <CardContent sx={{ p: 2.5 }}>
          <Stack spacing={2} alignItems="center">
            <Box sx={{ alignSelf: "stretch" }}>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Estados de cohortes
              </Typography>
            </Box>

            {nonZeroEstadoData.length ? (
              <Box sx={{ position: "relative", width: "100%", maxWidth: 360, height: 360 }}>
                <canvas
                  role="img"
                  aria-label={nonZeroEstadoData
                    .map((item) => item.label + ": " + item.value)
                    .join(", ")}
                  ref={donutChartRef}
                />
              </Box>
            ) : (
              <Typography color="text.secondary">
                No hay datos suficientes para el gráfico.
              </Typography>
            )}
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  );
}
