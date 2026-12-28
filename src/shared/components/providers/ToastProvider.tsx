"use client";

import { GlobalStyles } from "@mui/material";
import { Toaster } from "react-hot-toast";

export default function ToastProvider({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <GlobalStyles
        styles={{
          "body .app-toast": {
            maxWidth: "min(440px, calc(100vw - 32px))",
            whiteSpace: "normal",
            overflowWrap: "anywhere",
            boxSizing: "border-box",
            fontSize: 14,
            lineHeight: 1.5,
            padding: "10px 14px",
            color: "#193b49",
            background: "#fff",
            borderRadius: 16,
            border: "1px solid #d6e4eb",
            boxShadow: "0 8px 26px rgba(14,53,67,.16)",
            fontFamily: '"Inter Variable",Roboto,sans-serif',
            "@supports (backdrop-filter: blur(1px))": {
              "@media not (prefers-reduced-transparency: reduce)": {
                background: "rgba(255,255,255,.92)",
                backdropFilter: "blur(16px)",
              },
            },
          },
          "body .app-toast > div:last-child": {
            minWidth: 0,
            whiteSpace: "normal",
            overflowWrap: "anywhere",
          },
        }}
      />
      <Toaster
        position="top-right"
        toastOptions={{
          className: "app-toast",
          duration: 3500,
          error: { duration: 5500 },
          loading: { duration: Infinity },
        }}
      />
    </>
  );
}
