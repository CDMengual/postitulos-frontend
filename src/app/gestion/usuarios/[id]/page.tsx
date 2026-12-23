"use client";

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
    const label = revoke ? "Cerrar todas las sesiones de" : user.activo ? "Desactivar a" : "Activar a";
    if (!window.confirm("¿" + label + " " + user.email + "?")) return;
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
      const message = isAxiosError(error) && error.response?.status === 400
        ? error.response.data?.message : null;
      appToast.error(message || "No se pudo actualizar la cuenta");
    } finally {
      setSaving(false);
    }
  };

  const rolMeta = getRolMeta(user.rol);

  return (
    <>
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

        {actor?.rol === "ADMIN" && typeof user.activo === "boolean" && (
          <Card variant="outlined" sx={panelStyle}>
            <CardContent>
              <Stack spacing={2}>
                <Typography variant="h6">Acceso y sesiones</Typography>
                <Typography>Cuenta {user.activo ? "activa" : "inactiva"}</Typography>
                <Typography>Último inicio de sesión: {user.ultimoAcceso
                  ? new Date(user.ultimoAcceso).toLocaleString("es-AR") : "Sin registro"}</Typography>
                <Stack direction="row" gap={1} flexWrap="wrap">
                  {!ownAccount && (
                    <Button variant="outlined" color={user.activo ? "warning" : "primary"}
                      disabled={saving} onClick={() => changeAccount("estado")}>
                      {user.activo ? "Desactivar cuenta" : "Activar cuenta"}
                    </Button>
                  )}
                  <Button variant="outlined" disabled={saving || !user.activo}
                    onClick={() => changeAccount("revocar")}>Cerrar todas las sesiones</Button>
                </Stack>
              </Stack>
            </CardContent>
          </Card>
        )}

        {user.instituto ? (
          <Card sx={{ mt: 4 }}>
            <CardHeader title={<Typography className="cardTitle">Instituto</Typography>} />
            <Divider />
            <CardContent sx={{ mt: 2 }}>
              <Stack spacing={1}>
                <Typography>
                  <strong>Nombre:</strong> {user.instituto.nombre}
                </Typography>
                <Typography>
                  <strong>Distrito:</strong> {user.instituto.distrito?.nombre || "-"}
                </Typography>
                <Typography>
                  <strong>Región:</strong> {user.instituto.distrito?.region?.id || "-"}
                </Typography>
              </Stack>
            </CardContent>
          </Card>
        ) : null}
      </Stack>
    </>
  );
}
