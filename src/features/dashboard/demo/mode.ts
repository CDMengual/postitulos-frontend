import { useSyncExternalStore } from "react";
import { useUserContext } from "@/shared/components/providers/UserProvider";
import { appToast } from "@/shared/lib/toast";

export const dashboardDemoKey = "postitulos.dashboard.demo";

function readDemo() {
  try {
    return localStorage.getItem(dashboardDemoKey) === "1";
  } catch {
    return false;
  }
}

function subscribe(notify: () => void) {
  window.addEventListener("storage", notify);
  window.addEventListener(dashboardDemoKey, notify);
  return () => {
    window.removeEventListener("storage", notify);
    window.removeEventListener(dashboardDemoKey, notify);
  };
}

export function useDashboardDemo() {
  const { user } = useUserContext();
  const enabled = useSyncExternalStore(subscribe, readDemo, () => false);
  const canToggle = user?.rol === "ADMIN";

  function setDemo(active: boolean) {
    if (!canToggle) return;
    try {
      if (active) localStorage.setItem(dashboardDemoKey, "1");
      else localStorage.removeItem(dashboardDemoKey);
      window.dispatchEvent(new Event(dashboardDemoKey));
    } catch {
      appToast.error("El navegador no permitió guardar el modo del dashboard.");
    }
  }

  return { dashboardDemo: canToggle && enabled, canToggle, setDemo };
}
