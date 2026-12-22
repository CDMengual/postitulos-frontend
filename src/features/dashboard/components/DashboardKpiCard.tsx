"use client";

import { Card, CardContent, Skeleton, Stack, Typography, Box } from "@mui/material";
import type { SvgIconComponent } from "@mui/icons-material";

interface Props {
  label: string;
  value?: number;
  icon: SvgIconComponent;
}

export default function DashboardKpiCard({ label, value, icon: Icon }: Props) {
  return (
    <Card sx={{ height: "100%" }}>
      <CardContent sx={{ p: 2.5 }}>
        <Stack direction="row">
          <Stack spacing={1}>
            <Typography variant="body2" sx={{ color: "#526577", fontWeight: 500 }}>
              {label}
            </Typography>
            <Stack spacing={2} direction="row" alignItems="center">
              <Box
                sx={{
                  width: 44,
                  height: 44,
                  borderRadius: 2,
                  display: "grid",
                  placeItems: "center",
                  backgroundColor: "#e5f7f9",
                  color: "primary.dark",
                  flexShrink: 0,
                }}
              >
                <Icon fontSize="small" />
              </Box>
              <Typography variant="h4" sx={{ fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>
                {value === undefined ? <Skeleton width={72} /> : value.toLocaleString("es-AR")}
              </Typography>
            </Stack>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
}
