"use client";

import {
  CoPresent,
  PendingActions,
  People,
  PersonRemoveAlt1,
  School,
  WorkspacePremium,
} from "@mui/icons-material";
import type { SvgIconComponent } from "@mui/icons-material";
import { DashboardResumen } from "@/features/dashboard/model/types";

export type DashboardTabValue = "current" | "historical";

export interface SummaryMetric {
  label: string;
  color: string;
  difference?: number;
  value: number;
  icon: SvgIconComponent;
}

export function getSummaryMetrics(
  _activeTab: DashboardTabValue,
  resumen: DashboardResumen,
  previous?: DashboardResumen
): SummaryMetric[] {
  function metric(
    key: keyof DashboardResumen,
    label: string,
    icon: SvgIconComponent,
    color: string
  ) {
    const value = resumen[key];
    return { label, icon, color, value, difference: previous ? value - previous[key] : undefined };
  }
  return [
    metric("cohortes", "Cohortes", School, "#007887"),
    metric("cursantesTotales", "Cursantes totales", People, "#5056b8"),
    metric("cursantesActivos", "Cursantes activos", CoPresent, "#087f61"),
    metric("cursantesAdeudan", "Cursantes que adeudan", PendingActions, "#a66008"),
    metric("cursantesBaja", "Cursantes de baja", PersonRemoveAlt1, "#bc4257"),
    metric("cursantesFinalizados", "Cursantes finalizados", WorkspacePremium, "#2269bc"),
  ];
}
