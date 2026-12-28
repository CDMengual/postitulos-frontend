"use client";

import FormDialog from "@/shared/components/ui/FormDialog";
import ManageAccountsOutlined from "@mui/icons-material/ManageAccountsOutlined";
import { useDashboardDemo } from "@/features/dashboard/demo/mode";
import { institutosDe } from "@/features/usuarios/model/types";
import { panelStyle } from "@/shared/theme/gestion";
import DetailHeader from "@/shared/components/ui/DetailHeader";
import ContentLoading from "@/shared/components/ui/ContentLoading";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button, Card, CardContent, CardHeader, Divider, Stack, Typography } from "@mui/material";
import Pill from "@/shared/components/ui/Pill";
import { getRolMeta } from "@/constants/pillColor";
import { getUsuario, User } from "@/features/usuarios";

import { useUserContext } from "@/shared/components/providers/UserProvider";
import { appToast } from "@/shared/lib/toast";
import api from "@/shared/api/client";
import { isAxiosError } from "axios";

export default function UserDetailPage() {
  const { user: actor, setUser: setActor } = useUserContext();
  const router = useRouter();
  const [pending, setPending] = useState<"estado" | "revocar" | null>(null);
  const [saving, setSaving] = useState(false);
  const params = useParams();
  const id = params.id;
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (typeof id !== "string") return;

    const loadUsuario = async () => {
      try {
        setLoading(true);
        const nextUser = await getUsuario(id);
        setUser(nextUser);
      } catch (err) {
        console.error("Error al obtener usuario:", err);
      } finally {
        setLoading(false);
      }
    };

    void loadUsuario();
  }, [id]);

  if (loading) {
    return <ContentLoading />;
  }

  if (!user) return null;

  const ownAccount = user.id === actor?.id;
  const changeAccount = async (action: "estado" | "revocar") => {
    const revoke = action === "revocar";
    setSaving(true);
    try {
      const url = "/users/" + user.id;
      const result = revoke
        ? await api.post(url + "/revocar-sesiones")
        : await api.patch(url + "/estado", { activo: !user.activo });
      setUser(result.data.data);
      appToast.success(revoke ? "Sesiones cerradas" : "Estado actualizado");
      if (ownAccount) {
        setActor(null);
        router.replace("/auth/login");
      }
    } catch (error) {
      const message =
        isAxiosError(error) && error.response?.status === 400 ? error.response.data?.message : null;
      appToast.error(message || "No se pudo actualizar la cuenta");
    } finally {
      setSaving(false);
      setPending(null);
    }
  };

  const label =
    pending === "revocar"
      ? "Cerrar todas las sesiones"
      : user.activo
        ? "Desactivar cuenta"
        : "Activar cuenta";
  const rolMeta = getRolMeta(user.rol);

  return (
    <>
      <FormDialog
        open={pending !== null}
        icon={<ManageAccountsOutlined />}
        title={label}
        busy={saving}
        maxWidth="xs"
        destructive={pending === "revocar" || user.activo}
        onClose={() => setPending(null)}
        actions={
          <Button
            variant="contained"
            color={pending === "revocar" || user.activo ? "error" : "primary"}
            loading={saving}
            onClick={() => pending && changeAccount(pending)}
          >
            Confirmar
          </Button>
        }
      >
        <Typography>
          ¿Querés {label.toLowerCase()} para <strong>{user.email}</strong>?
        </Typography>
        {ownAccount && <Typography mt={1}>También se cerrará tu sesión actual.</Typography>}
      </FormDialog>
      <Stack spacing={2}>
        <DetailHeader
          section="usuarios"
          title={`${user.apellido}, ${user.nombre}`}
          description={
            <Stack direction="row" alignItems="center" flexWrap="wrap" gap={1}>
              <Pill label={rolMeta.label} color={rolMeta.color} />
              <span>DNI {user.dni}</span>
            </Stack>
          }
        />
        <Card variant="outlined" sx={panelStyle}>
          <CardContent>
            <Stack spacing={1}>
              <Typography>
                <strong>Email:</strong> {user.email}
              </Typography>
              <Typography>
                <strong>Celular:</strong> {user.celular || "-"}
              </Typography>
              <Typography>
                <strong>Creado:</strong> {new Date(user.createdAt).toLocaleDateString("es-AR")}
              </Typography>
              <Typography>
                <strong>Actualizado:</strong> {new Date(user.updatedAt).toLocaleDateString("es-AR")}
              </Typography>
            </Stack>
          </CardContent>
        </Card>

        {actor?.rol === "ADMIN" && <Actividad key={user.id} id={user.id} />}
        {actor?.rol === "ADMIN" && typeof user.activo === "boolean" && (
          <Card variant="outlined" sx={panelStyle}>
            <CardContent>
              <Stack spacing={2}>
                <Typography variant="h6">Acceso y sesiones</Typography>
                <Typography>Cuenta {user.activo ? "activa" : "inactiva"}</Typography>
                <Typography>
                  Último inicio de sesión:{" "}
                  {user.ultimoAcceso
                    ? new Date(user.ultimoAcceso).toLocaleString("es-AR")
                    : "Sin registro"}
                </Typography>
                <Stack direction="row" gap={1} flexWrap="wrap">
                  {!ownAccount && (
                    <Button
                      variant="outlined"
                      color={user.activo ? "warning" : "primary"}
                      disabled={saving}
                      onClick={() => setPending("estado")}
                    >
                      {user.activo ? "Desactivar cuenta" : "Activar cuenta"}
                    </Button>
                  )}
                  <Button
                    variant="outlined"
                    disabled={saving || !user.activo}
                    onClick={() => setPending("revocar")}
                  >
                    Cerrar todas las sesiones
                  </Button>
                </Stack>
              </Stack>
            </CardContent>
          </Card>
        )}

        {institutosDe(user).map((instituto) => (
          <Card key={instituto.id} sx={{ mt: 4 }}>
            <CardHeader title={<Typography className="cardTitle">Instituto</Typography>} />
            <Divider />
            <CardContent sx={{ mt: 2 }}>
              <Stack spacing={1}>
                <Typography>
                  <strong>Nombre:</strong> {instituto.nombre}
                </Typography>
                <Typography>
                  <strong>Distrito:</strong> {instituto.distrito?.nombre || "-"}
                </Typography>
                <Typography>
                  <strong>Región:</strong> {instituto.distrito?.region?.id || "-"}
                </Typography>
              </Stack>
            </CardContent>
          </Card>
        ))}
      </Stack>
    </>
  );
}

type Resumen = { ingresos: number; casos: number; revisiones: number; verificadas: number };

function Actividad({ id }: { id: number }) {
  const { dashboardDemo } = useDashboardDemo();
  const [data, setData] = useState<Resumen | null>();
  useEffect(() => {
    if (dashboardDemo) return;
    const controller = new AbortController();
    api
      .get<{ data: Resumen }>("/auditoria/actividad/" + id, { signal: controller.signal })
      .then((r) => {
        if (!controller.signal.aborted) setData(r.data.data);
      })
      .catch(() => {
        if (!controller.signal.aborted) setData(null);
      });
    return () => controller.abort();
  }, [dashboardDemo, id]);
  const values = dashboardDemo ? { ingresos: 1, casos: 1, revisiones: 1, verificadas: 1 } : data;
  return (
    <Card sx={panelStyle}>
      <CardHeader
        title="Actividad · últimos 30 días"
        subheader={
          dashboardDemo
            ? "Ejemplo ficticio del Referente Demo. No corresponde a esta cuenta."
            : "Operaciones exitosas registradas desde que se habilitó la auditoría."
        }
      />
      <CardContent>
        {values ? (
          <Stack spacing={2}>
            <Stack direction="row" flexWrap="wrap" gap={3}>
              {(
                [
                  ["ingresos", "Ingresos"],
                  ["casos", "Inscripciones trabajadas"],
                  ["revisiones", "Revisiones de documentos"],
                  ["verificadas", "Inscripciones con documentación verificada"],
                ] as const
              ).map(([field, label]) => (
                <div key={field}>
                  <Typography variant="h5">{values[field]}</Typography>
                  <Typography variant="body2">{label}</Typography>
                </div>
              ))}
            </Stack>
            <Typography variant="caption">
              Las inscripciones se cuentan una vez por usuario. Las revisiones incluyen repeticiones
              y acciones en aulas. Las verificaciones indican cambios a verificada durante el
              período, independientemente del estado actual.
            </Typography>
            <Button
              sx={{ alignSelf: "start" }}
              href={"/gestion/auditoria?usuario=" + (dashboardDemo ? 2 : id)}
            >
              Ver actividad detallada
            </Button>
          </Stack>
        ) : (
          <Typography>
            {values === null ? "No se pudo cargar la actividad." : "Cargando actividad…"}
          </Typography>
        )}
      </CardContent>
    </Card>
  );
}
