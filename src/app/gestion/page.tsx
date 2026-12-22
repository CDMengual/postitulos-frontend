"use client";

import DashboardOutlined from "@mui/icons-material/DashboardOutlined";
import PageHeader from "@/shared/components/ui/PageHeader";
import ContentLoading from "@/shared/components/ui/ContentLoading";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button, Card, CardContent, Stack, Typography } from "@mui/material";
import { Refresh } from "@mui/icons-material";
import {
  DashboardHistoricalFilter,
  DashboardSummaryCards,
  DashboardViewHeader,
  DashboardContent,
  createEmptyResumen,
  deriveDashboardView,
  sortDashboardPostitulos,
  DashboardTabValue,
  getSummaryMetrics,
  useDashboard,
} from "@/features/dashboard";
import { useUserContext } from "@/shared/components/providers/UserProvider";
import { appToast } from "@/shared/lib/toast";
import { useDashboardDemo } from "@/features/dashboard/demo/mode";

export default function GestionIndex() {
  const { dashboardDemo, setDemo } = useDashboardDemo();
  return (
    <DashboardPage
      key={dashboardDemo ? "demo" : "real"}
      dashboardDemo={dashboardDemo}
      exitDemo={() => setDemo(false)}
    />
  );
}

function DashboardPage({
  dashboardDemo,
  exitDemo,
}: {
  dashboardDemo: boolean;
  exitDemo: () => void;
}) {
  const router = useRouter();
  const { user, loading: userLoading } = useUserContext();
  const currentYear = new Date().getFullYear();
  const [activeTab, setActiveTab] = useState<DashboardTabValue>("current");
  const [selectedHistoricalYear, setSelectedHistoricalYear] =
    useState<DashboardHistoricalFilter>("all");
  const { dashboard, loading, error, loadDashboard } = useDashboard(dashboardDemo);

  useEffect(() => {
    if (userLoading) return;

    if (!user) {
      router.replace("/auth/login");
      return;
    }

    loadDashboard();
  }, [user, userLoading, router, loadDashboard]);

  const currentView = useMemo(() => {
    if (!dashboard) return null;
    return deriveDashboardView(dashboard, activeTab, selectedHistoricalYear);
  }, [activeTab, dashboard, selectedHistoricalYear]);

  const summaryMetrics = useMemo(() => {
    return getSummaryMetrics(activeTab, currentView?.resumen ?? createEmptyResumen());
  }, [activeTab, currentView]);

  const sortedPostitulos = useMemo(() => {
    if (!currentView) return [];
    return sortDashboardPostitulos(currentView.porPostitulo);
  }, [currentView]);

  const isEmpty =
    !loading &&
    !error &&
    currentView &&
    summaryMetrics.every((metric) => metric.value === 0) &&
    currentView.porPostitulo.length === 0;

  const initialLoading = userLoading || (loading && !dashboard && !error);

  return (
    <Stack spacing={2}>
      <PageHeader
        icon={<DashboardOutlined sx={{ fontSize: 28 }} />}
        title="Dashboard"
        description="Consultá los indicadores de inscripción y cursada por período."
        actions={
          <Button
            variant="contained"
            disableElevation
            sx={{ minHeight: 40 }}
            startIcon={<Refresh />}
            onClick={() => {
              loadDashboard().catch(() => {
                appToast.error("No se pudo actualizar el dashboard.");
              });
            }}
            disabled={loading}
          >
            Actualizar
          </Button>
        }
      />

      {dashboardDemo && (
        <Alert
          severity="warning"
          action={
            <Button color="inherit" size="small" onClick={exitDemo}>
              Salir de la demo
            </Button>
          }
        >
          Modo demo · Estadísticas ficticias. Solo el dashboard usa datos de prueba. Los demás
          módulos operan sobre la base real.
        </Alert>
      )}
      {error ? (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={() => void loadDashboard()}>
              Reintentar
            </Button>
          }
        >
          {error}
        </Alert>
      ) : null}

      <DashboardViewHeader
        activeTab={activeTab}
        currentYear={currentYear}
        availableYears={currentView?.availableYears ?? []}
        selectedHistoricalYear={currentView?.selectedHistoricalYear ?? "all"}
        onChangeTab={(tab) => {
          setActiveTab(tab);
          if (tab === "current") setSelectedHistoricalYear("all");
        }}
        onChangeHistoricalYear={setSelectedHistoricalYear}
      />

      {(dashboard || initialLoading) && (
        <DashboardSummaryCards metrics={summaryMetrics} loading={initialLoading} />
      )}
      {initialLoading && <ContentLoading variant="charts" label="Cargando gráficos" />}

      {isEmpty ? (
        <Card>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
              Sin datos para mostrar
            </Typography>
            <Typography color="text.secondary">
              El endpoint respondio correctamente, pero todavia no hay informacion cargada para este
              alcance.
            </Typography>
          </CardContent>
        </Card>
      ) : null}

      {currentView && !isEmpty ? (
        <DashboardContent
          activeTab={activeTab}
          currentYear={currentYear}
          selectedHistoricalYear={currentView.selectedHistoricalYear}
          view={currentView}
          sortedPostitulos={sortedPostitulos}
        />
      ) : null}
    </Stack>
  );
}
