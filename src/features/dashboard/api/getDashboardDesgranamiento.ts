import api from "@/shared/api/client";
import {
  DashboardDesgranamientoApiResponse,
  DashboardDesgranamientoRow,
} from "@/features/dashboard/model/types";

export async function getDashboardDesgranamiento(dashboardDemo = false): Promise<DashboardDesgranamientoRow[]> {
  if (dashboardDemo) return (await import("../demo/data")).buildDemo().series;
  const response = await api.get<DashboardDesgranamientoApiResponse>("/dashboard/desgranamiento");
  return response.data.data.series;
}
