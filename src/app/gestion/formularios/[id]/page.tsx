"use client";

import DetailHeader from "@/shared/components/ui/DetailHeader";
import ContentLoading from "@/shared/components/ui/ContentLoading";
import { useParams } from "next/navigation";
import { Stack } from "@mui/material";
import { FormularioInfoCard, FormularioPreview, useFormularioDetail } from "@/features/formularios";

export default function FormularioDetailPage() {
  const params = useParams();
  const id = typeof params.id === "string" ? params.id : undefined;
  const { formulario, loading } = useFormularioDetail(id);

  if (loading && !formulario) return <ContentLoading />;
  if (!formulario) return null;

  return (
    <Stack spacing={2}>
      <DetailHeader section="formularios" title={formulario.nombre} />
      <FormularioInfoCard formulario={formulario} />
      <FormularioPreview formulario={formulario} />
    </Stack>
  );
}
