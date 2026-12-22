import { createTheme } from "@mui/material/styles";

import { esES } from "@mui/x-data-grid/locales";
import base from "./index";

export const panelStyle = {
  borderRadius: "16px",
  border: "1px solid #dfe6ec",
  boxShadow: "0 1px 3px rgba(16,24,40,.06)",
};
const focus = { outline: "2px solid #007c8c", outlineOffset: 2 };
export default createTheme({
  palette: {
    primary: base.palette.primary,
    background: { default: "#f2f5f8", paper: "#fff" },
    text: { primary: "#1d2939", secondary: "#475467" },
    divider: "#e4e9f0",
    DataGrid: { bg: "#fff", headerBg: "#f7f9fb" },
  },
  typography: {
    fontFamily: '"Inter Variable", Roboto, sans-serif',
    body1: { fontSize: "0.875rem" },
    h6: { fontSize: "1.125rem", fontWeight: 600 },
    button: { textTransform: "none", fontWeight: 600 },
  },
  components: {
    ...base.components,
    MuiSkeleton: {
      ...base.components?.MuiSkeleton,
      styleOverrides: {
        ...base.components?.MuiSkeleton?.styleOverrides,
        rounded: { borderRadius: 10 },
        wave: { backgroundColor: "#e9eff4" },
      },
    },
    MuiButtonBase: { styleOverrides: { root: { "&.Mui-focusVisible": focus } } },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { borderRadius: 10, transition: "background-color 160ms, border-color 160ms" },
        containedPrimary: { "&:hover": { backgroundColor: "#007c8c" } },
        textPrimary: { color: "#007c8c" },
        outlinedPrimary: { color: "#007c8c" },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: { borderRadius: 20, padding: 8, boxShadow: "0 16px 40px rgba(16,24,40,.14)" },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          "&.MuiInputBase-sizeSmall": { minHeight: 40 },
          "& .MuiOutlinedInput-notchedOutline": { borderColor: "#cdd5df" },
          "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#98a7b9" },
          "&.Mui-focused:not(.Mui-error)": { boxShadow: "0 0 0 3px rgba(0,174,195,.12)" },
        },
        input: { "&::placeholder": { color: "#667085", opacity: 1 } },
      },
    },
    MuiInputLabel: {
      styleOverrides: {
        root: { color: "#526577", "&.Mui-focused:not(.Mui-error)": { color: "#007c8c" } },
      },
    },
    MuiSelect: { styleOverrides: { icon: { color: "#667085" } } },
    MuiMenu: {
      styleOverrides: {
        paper: {
          borderRadius: 12,
          border: "1px solid #e4e9f0",
          boxShadow: "0 4px 12px rgba(16,24,40,.10)",
        },
        list: { padding: 6 },
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          padding: "9px 12px",
          fontSize: 14,
          "&:hover": { backgroundColor: "#f3f7fa" },
          "&.Mui-selected": { backgroundColor: "#e5f7f9", color: "#006b78" },
          "& .MuiListItemIcon-root": { minWidth: 32 },
        },
      },
    },
    MuiDataGrid: {
      defaultProps: {
        ...base.components?.MuiDataGrid?.defaultProps,
        localeText: esES.components.MuiDataGrid.defaultProps.localeText,
        columnHeaderHeight: 46,
      },
      styleOverrides: {
        root: {
          borderRadius: 12,
          borderColor: "#e4e9f0",
          fontSize: 14,
          "& .MuiDataGrid-columnSeparator": { opacity: 0 },
          "& .MuiDataGrid-columnSeparator:hover, & .MuiDataGrid-columnSeparator--resizing": {
            opacity: 1,
          },
          "& .MuiDataGrid-row:hover": { backgroundColor: "#f0fafb" },
          "& .MuiDataGrid-cell:focus-visible, & .MuiDataGrid-columnHeader:focus-visible": {
            ...focus,
            outlineOffset: -2,
          },
          "& [data-field='acciones'] .MuiIconButton-root": {
            borderRadius: 9,
            color: "#526577",
            backgroundColor: "#f4f6f9",
            "&:hover": { color: "#007c8c", backgroundColor: "#dff4f6" },
          },
          "& .MuiDataGrid-cell[data-field='codigo']": {
            color: "#006b78",
            fontWeight: 600,
            fontVariantNumeric: "tabular-nums",
          },
        },
        columnHeaderTitle: { fontSize: 13, fontWeight: 600, color: "#475467" },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        head: { fontSize: 13, fontWeight: 600, color: "#475467", backgroundColor: "#f7f9fb" },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          ...panelStyle,
          padding: 4,
          "& .cardTitle": { fontSize: "1.125rem !important", fontWeight: 600 },
          "& .MuiCard-root": { borderRadius: 12, boxShadow: "none" },
        },
      },
    },
  },
});
