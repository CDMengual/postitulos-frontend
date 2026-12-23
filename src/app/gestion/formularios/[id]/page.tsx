"use client";

import FormularioForm from "@/features/formularios/components/publico/FormularioForm";
import DetailHeader from "@/shared/components/ui/DetailHeader";
import ContentLoading from "@/shared/components/ui/ContentLoading";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useUserContext } from "@/shared/components/providers/UserProvider";
import { Button, Stack } from "@mui/material";
import { FormularioInfoCard, useFormularioDetail } from "@/features/formularios";

export default function FormularioDetailPage() {
  const { user } = useUserContext();
  const params = useParams();
  const id = typeof params.id === "string" ? params.id : undefined;
  const { formulario, loading } = useFormularioDetail(id);

  if (loading && !formulario) return <ContentLoading />;
  if (!formulario) return null;

  return (
    <Stack spacing={2}>
      <DetailHeader
        section="formularios"
        title={formulario.nombre}
        actions={
          user?.rol === "ADMIN" && (
            <>
              <Button component={Link} href={`/gestion/formularios/${formulario.id}/duplicar`}>
                Duplicar
              </Button>
              {!formulario.bloqueado && (
                <Button
                  component={Link}
                  variant="contained"
                  href={`/gestion/formularios/${formulario.id}/editar`}
                >
                  Editar
                </Button>
              )}
            </>
          )
        }
      />
      <FormularioInfoCard formulario={formulario} />
      <FormularioForm formulario={formulario} />
    </Stack>
  );
}
