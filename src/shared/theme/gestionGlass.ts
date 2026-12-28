import { createTheme } from "@mui/material/styles";
import gestionTheme, { panelStyle } from "./gestion";

// Las superficies son opacas cuando el navegador no puede aplicar el desenfoque.
export function glass(tint: string, blur = 16) {
  const filter = "blur(" + blur + "px) saturate(145%)";
  return {
    "@supports ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)))": {
      "@media not (prefers-reduced-transparency: reduce)": {
        backgroundColor: tint,
        backdropFilter: filter,
        WebkitBackdropFilter: filter,
      },
    },
  };
}

const overlayShadow =
  "0 18px 48px rgba(14,53,67,.15), 0 3px 9px rgba(14,53,67,.06), inset 0 1px 0 #fff";
const floating = {
  backgroundColor: "#fff",
  ...glass("rgba(255,255,255,.88)", 20),
  border: "1px solid rgba(210,228,235,.88)",
  borderRadius: 18,
  boxShadow: overlayShadow,
};
const motion = "@media (prefers-reduced-motion: no-preference)";

export default createTheme(gestionTheme, {
  components: {
    MuiTooltip: {
      defaultProps: { arrow: true, enterDelay: 350, enterNextDelay: 100 },
      styleOverrides: {
        tooltip: {
          backgroundColor: "#193b49",
          color: "#fff",
          borderRadius: 11,
          boxShadow: "0 5px 16px rgba(14,53,67,.16)",
          fontSize: 12,
          fontWeight: 500,
          lineHeight: 1.5,
          padding: "7px 12px",
          overflowWrap: "anywhere",
        },
        arrow: { color: "#193b49" },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          [motion]: {
            transition: "color 160ms, background-color 160ms, transform 160ms",
            "&:active:not(.Mui-disabled)": { transform: "scale(.96)" },
          },
          "&.MuiIconButton-colorDefault:hover": { backgroundColor: "#dff4f6", color: "#006875" },
        },
      },
    },
    MuiTabs: {
      styleOverrides: {
        root: {
          ...panelStyle,
          backgroundColor: "#eaf2f6",
          minHeight: 46,
          padding: 4,
          maxWidth: "100%",
          width: "fit-content",
          borderRadius: 15,
          "& .MuiTabs-indicator": { display: "none" },
          "& .MuiTabs-scrollButtons": { width: 28, borderRadius: 10 },
          "& .MuiTabs-scrollButtons.Mui-disabled": { opacity: 0.28 },
          "& .MuiTab-root": {
            minHeight: 38,
            minWidth: 0,
            padding: "6px 16px",
            borderRadius: 12,
            fontSize: 14,
            fontWeight: 600,
            textTransform: "none",
            color: "#475467",
            [motion]: { transition: "background-color 180ms, color 180ms, box-shadow 180ms" },
            "&:hover": { backgroundColor: "rgba(255,255,255,.6)" },
            "&.Mui-selected": {
              backgroundColor: "#fff",
              color: "#006875",
              boxShadow: "0 2px 5px rgba(18,53,72,.12)",
            },
            "&.Mui-focusVisible": { outlineOffset: -2 },
          },
          "@media (max-width:599px)": {
            width: "100%",
            boxSizing: "border-box",
            "& .MuiTab-root": { padding: "6px 10px", fontSize: 13 },
            "& .MuiTabs-list:not(.MuiTabs-vertical) .MuiTab-root": { flexGrow: 1 },
          },
        },
      },
    },
    MuiAccordion: {
      defaultProps: { disableGutters: true, elevation: 0 },
      styleOverrides: {
        root: {
          ...panelStyle,
          "&:first-of-type,&:last-of-type": { borderRadius: 16 },
          "&:before": { display: "none" },
          "& .MuiAccordionSummary-root": { borderRadius: 16, paddingInline: 20 },
          "& .MuiAccordionSummary-content .MuiTypography-root": { fontWeight: 600 },
          "& .MuiAccordionDetails-root": { padding: "4px 20px 20px" },
        },
      },
    },
    MuiAlert: { styleOverrides: { root: { borderRadius: 14, overflowWrap: "anywhere" } } },
    MuiDialogActions: { styleOverrides: { root: { gap: 8, flexWrap: "wrap" } } },
    MuiTableRow: {
      styleOverrides: { root: { "&.MuiTableRow-hover:hover": { backgroundColor: "#f0fafb" } } },
    },
    MuiMenu: { styleOverrides: { paper: floating } },
    MuiAutocomplete: {
      styleOverrides: {
        paper: floating,
        listbox: {
          padding: 6,
          "& .MuiAutocomplete-option": {
            borderRadius: 10,
            fontSize: 14,
            padding: "9px 12px",
            overflowWrap: "anywhere",
            "&.Mui-focused": { backgroundColor: "#eff8fa" },
            "&[aria-selected=true], &[aria-selected=true].Mui-focused": {
              backgroundColor: "#e0f6f8",
              color: "#006875",
            },
          },
        },
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: {
          whiteSpace: "normal",
          overflowWrap: "anywhere",
          borderRadius: 10,
          [motion]: { transition: "background-color 160ms, color 160ms" },
          "&:hover": { backgroundColor: "rgba(0,148,167,.08)" },
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        root: {
          "& .MuiBackdrop-root": {
            backgroundColor: "rgba(16,38,52,.38)",
            ...glass("rgba(16,38,52,.3)", 5),
          },
        },
        paper: {
          backgroundColor: "#fff",
          boxShadow: overlayShadow,
          "@supports (backdrop-filter: blur(1px))": {
            "@media not (prefers-reduced-transparency: reduce)": {
              "&:not(.MuiDialog-paperFullScreen)": { backgroundColor: "rgba(255,255,255,.96)" },
            },
          },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          "&.MuiButton-contained.Mui-disabled:not(.MuiButton-loading)": {
            color: "#536375",
            backgroundColor: "#e8edf2",
            boxShadow: "inset 0 0 0 1px #dbe3eb",
          },
          "&.MuiButton-outlined.Mui-disabled:not(.MuiButton-loading)": {
            color: "#637286",
            borderColor: "#ced8e2",
          },
          transition: "none",
          textTransform: "none",
          "&.MuiButton-containedPrimary:not(.Mui-disabled)": {
            color: "#fff",
            backgroundColor: "#007c8c",
            "&:hover": { backgroundColor: "#006979" },
          },
          [motion]: {
            transition:
              "background-color 180ms, border-color 180ms, box-shadow 180ms, transform 150ms",
            "&:active:not(.Mui-disabled)": { transform: "scale(.98)" },
          },
          "&.MuiButton-outlinedPrimary": {
            backgroundColor: "rgba(255,255,255,.72)",
            "&:hover": { backgroundColor: "#e6f8fa" },
          },
          "&.MuiButton-containedPrimary:hover": { boxShadow: "0 4px 12px rgba(0,115,133,.18)" },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: { root: { [motion]: { transition: "box-shadow 180ms" } } },
    },
  },
});
