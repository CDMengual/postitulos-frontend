import { panelStyle } from "@/shared/theme/gestion";
import type { ReactNode } from "react";
import { Box, Paper, Stack, Typography } from "@mui/material";

interface Props {
  title: string;
  icon?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  breadcrumbs?: ReactNode;
}

export default function PageHeader({ title, icon, description, actions, breadcrumbs }: Props) {
  return (
    <Paper
      component="header"
      variant="outlined"
      sx={{
        p: { xs: 2, sm: 2.5 },
        ...panelStyle,
      }}
    >
      <Stack spacing={1.5}>
        {breadcrumbs}
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          flexWrap="wrap"
          gap={2}
        >
          <Stack
            direction="row"
            alignItems="center"
            gap={2}
            sx={{ flex: "1 1 300px", minWidth: 0, overflowWrap: "anywhere" }}
          >
            {icon && (
              <Box
                sx={{
                  display: "grid",
                  placeItems: "center",
                  flexShrink: 0,
                  width: 52,
                  height: 52,
                  borderRadius: 3,
                  bgcolor: "#e5f7f9",
                  color: "primary.dark",
                }}
              >
                {icon}
              </Box>
            )}
            <Box minWidth={0}>
              <Typography component="h1" sx={{ fontSize: 26, lineHeight: 1.25, fontWeight: 700 }}>
                {title}
              </Typography>
              {description && (
                <Typography component="div" variant="body2" sx={{ mt: 0.5, color: "#526577" }}>
                  {description}
                </Typography>
              )}
            </Box>
          </Stack>
          {actions && (
            <Stack direction="row" gap={1} flexWrap="wrap">
              {actions}
            </Stack>
          )}
        </Stack>
      </Stack>
    </Paper>
  );
}
