"use client";

import { Box } from "@mui/material";
import type { SummaryMetric } from "./dashboardViewConfig";
import DashboardKpiCard from "./DashboardKpiCard";
interface Props {
  metrics: SummaryMetric[];
  loading?: boolean;
  comparisonYear?: number;
}

export default function DashboardSummaryCards({ metrics, loading, comparisonYear }: Props) {
  return (
    <Box
      aria-busy={loading}
      aria-label={loading ? "Cargando indicadores" : undefined}
      sx={{
        display: "grid",
        gap: { xs: 1.25, sm: 2 },
        gridTemplateColumns: {
          xs: "repeat(2, minmax(0, 1fr))",
          sm: "repeat(2, minmax(0, 1fr))",
          lg: "repeat(3, minmax(0, 1fr))",
        },
      }}
    >
      {metrics.map((metric) => (
        <DashboardKpiCard
          key={metric.label}
          {...metric}
          comparisonYear={comparisonYear}
          value={loading ? undefined : metric.value}
        />
      ))}
    </Box>
  );
}
