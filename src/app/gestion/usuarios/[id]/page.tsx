"use client";

import { panelStyle } from "@/shared/theme/gestion";
import DetailHeader from "@/shared/components/ui/DetailHeader";
import ContentLoading from "@/shared/components/ui/ContentLoading";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Card, CardContent, CardHeader, Divider, Stack, Typography } from "@mui/material";
import Pill from "@/shared/components/ui/Pill";
import { getRolMeta } from "@/constants/pillColor";
import { getUsuario, User } from "@/features/usuarios";

export default function UserDetailPage() {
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
