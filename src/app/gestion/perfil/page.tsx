"use client";

import AccountCircleOutlined from "@mui/icons-material/AccountCircleOutlined";
import PageHeader from "@/shared/components/ui/PageHeader";
import ContentLoading from "@/shared/components/ui/ContentLoading";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, Divider, Stack, Tab, Tabs } from "@mui/material";
import { useUserContext } from "@/shared/components/providers/UserProvider";
import {
  AssignedAulasTab,
  ProfileEditDialog,
  ProfileSummaryCard,
  SecurityTab,
  usePerfil,
} from "@/features/perfil";

export default function PerfilPage() {
  const router = useRouter();
  const { user, setUser, loading: userLoading } = useUserContext();
  const [tab, setTab] = useState<0 | 1>(0);
  const {
    openEdit,
    setOpenEdit,
    savingProfile,
    savingPassword,
    loadingAulas,
    aulasAsignadas,
    editForm,
    passwordForm,
    isProfilePristine,
    handleEditChange,
    handlePasswordChange,
    handleSaveProfile,
    handleChangePassword,
  } = usePerfil({
    user,
    userLoading,
    setUser,
  });

  useEffect(() => {
    if (userLoading) return;
    if (!user) {
      router.replace("/auth/login");
    }
  }, [router, user, userLoading]);

  if (userLoading) {
    return <ContentLoading />;
  }

  if (!user) return null;

  return (
    <Stack spacing={2}>
      <PageHeader
        icon={<AccountCircleOutlined sx={{ fontSize: 28 }} />}
        title="Mi perfil"
        description="Gestioná tus datos personales y la seguridad de tu cuenta."
      />
      <Stack direction={{ xs: "column", lg: "row" }} spacing={2} alignItems="stretch">
        <ProfileSummaryCard user={user} onEdit={() => setOpenEdit(true)} />

        <Card variant="hoverable" sx={{ flex: 1 }}>
          <CardContent>
            <Tabs
              value={tab}
              onChange={(_, newValue: 0 | 1) => setTab(newValue)}
              variant="fullWidth"
              aria-label="Secciones del perfil"
              sx={{ mb: 2, width: "100%" }}
            >
              <Tab label="Aulas asignadas" />
              <Tab label="Seguridad" />
            </Tabs>

            <Divider sx={{ mb: 2 }} />

            {tab === 0 && <AssignedAulasTab loading={loadingAulas} aulas={aulasAsignadas} />}
            {tab === 1 && (
              <SecurityTab
                form={passwordForm}
                saving={savingPassword}
                onChange={handlePasswordChange}
                onSubmit={handleChangePassword}
              />
            )}
          </CardContent>
        </Card>
      </Stack>

      <ProfileEditDialog
        open={openEdit}
        form={editForm}
        saving={savingProfile}
        disableSubmit={isProfilePristine}
        onClose={() => setOpenEdit(false)}
        onChange={handleEditChange}
        onSubmit={handleSaveProfile}
      />
    </Stack>
  );
}
