import api from "@/shared/api/client";

export async function changePassword(currentPassword: string, newPassword: string) {
  await api.patch("/auth/change-password", { currentPassword, newPassword });
}
