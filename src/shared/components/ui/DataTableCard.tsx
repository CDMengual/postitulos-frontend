import EmptyState, { type EmptyStateProps } from "./EmptyState";
import { panelStyle } from "@/shared/theme/gestion";
import type { ReactNode } from "react";
import { Paper, Divider } from "@mui/material";

export default function DataTableCard({
  filters,
  empty,
  children,
}: {
  filters: ReactNode;
  empty?: EmptyStateProps | false;
  children?: ReactNode;
}) {
  return (
    <Paper
      variant="outlined"
      sx={{
        ...panelStyle,
        overflow: "hidden",
        "& .MuiDataGrid-root": { border: 0, borderRadius: 0 },
      }}
    >
      {filters}
      {(empty || children) && <Divider />}
      {empty ? <EmptyState {...empty} /> : children}
    </Paper>
  );
}
