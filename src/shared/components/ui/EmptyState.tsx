import { Button, Stack, Typography } from "@mui/material";
import { Add, InboxOutlined, SearchOffOutlined } from "@mui/icons-material";

export interface EmptyStateProps {
  title: string;
  filtered: boolean;
  action?: { label: string; onClick: () => void };
}

export default function EmptyState({ title, filtered, action }: EmptyStateProps) {
  const Icon = filtered ? SearchOffOutlined : InboxOutlined;
  return (
    <Stack role="status" alignItems="center" spacing={1} sx={{ px: 2, py: 5, textAlign: "center" }}>
      <Icon sx={{ fontSize: 34, color: "primary.dark" }} />
      <Typography fontWeight={600}>{filtered ? "Sin coincidencias" : title}</Typography>
      {filtered ? (
        <Typography variant="body2" color="text.secondary">
          Probá otra búsqueda o cambiá los filtros.
        </Typography>
      ) : (
        action && (
          <Button startIcon={<Add />} onClick={action.onClick}>
            {action.label}
          </Button>
        )
      )}
    </Stack>
  );
}
