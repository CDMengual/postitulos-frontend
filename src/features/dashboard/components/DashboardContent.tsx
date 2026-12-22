"use client";

import DashboardCharts from "./DashboardCharts";
import DashboardInstitutosSection from "./DashboardInstitutosSection";
import DashboardDesgranamientoSection from "./DashboardDesgranamientoSection";
import DashboardPostitulosSection from "./DashboardPostitulosSection";
import DashboardSectionCard from "./DashboardSectionCard";
import { DashboardPostituloRow } from "@/features/dashboard/model/types";
import { DashboardHistoricalFilter, DashboardDerivedView } from "./dashboardSelectors";
import { DashboardTabValue } from "./dashboardViewConfig";

interface Props {
  activeTab: DashboardTabValue;
  currentYear: number;
  selectedHistoricalYear: DashboardHistoricalFilter;
  view: DashboardDerivedView;
  sortedPostitulos: DashboardPostituloRow[];
}

export default function DashboardContent({
  activeTab,
  currentYear,
  selectedHistoricalYear,
  view,
  sortedPostitulos,
}: Props) {
  const showYearColumn = activeTab === "historical" && selectedHistoricalYear === "all";

  return (
    <>
      <DashboardSectionCard title="Visualizaciones">
        <DashboardCharts postitulos={sortedPostitulos} resumen={view.resumen} />
      </DashboardSectionCard>

      <DashboardSectionCard
        title="Actividad por instituto"
        subtitle="Cada matrícula corresponde a una cursada en un aula. La barra muestra su participación en el total del período."
      >
        <DashboardInstitutosSection items={view.porInstituto} />
      </DashboardSectionCard>

      <DashboardSectionCard
        title="Desgranamiento por postitulo"
        subtitle={
          activeTab === "current"
            ? `Evolucion mensual de ${currentYear}.`
            : selectedHistoricalYear === "all"
              ? "Evolucion mensual del historico completo."
              : `Evolucion mensual de ${selectedHistoricalYear}.`
        }
      >
        <DashboardDesgranamientoSection
          key={activeTab === "current" ? currentYear : selectedHistoricalYear}
          year={activeTab === "current" ? currentYear : selectedHistoricalYear}
        />
      </DashboardSectionCard>

      <DashboardSectionCard title="Detalle por postitulo">
        <DashboardPostitulosSection items={sortedPostitulos} showYear={showYearColumn} />
      </DashboardSectionCard>
    </>
  );
}
