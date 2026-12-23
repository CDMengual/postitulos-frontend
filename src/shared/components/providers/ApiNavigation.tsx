"use client";

import { useLayoutEffect } from "react";
import { useRouter } from "next/navigation";
import { installApiNavigation } from "@/shared/api/client";

export default function ApiNavigation() {
  const router = useRouter();
  useLayoutEffect(() => installApiNavigation((path) => router.replace(path)), [router]);
  return null;
}
