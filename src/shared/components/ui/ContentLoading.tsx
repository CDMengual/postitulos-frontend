"use client";

import { Box, Paper, Skeleton, Stack } from "@mui/material";

type Props = { variant?: "detail" | "cards" | "dashboard" | "chart"; label?: string };

export default function ContentLoading({ variant = "detail", label = "Cargando datos" }: Props) {
  const chart = <Skeleton variant="rounded" height={240} />;
  return (
    <Stack
      spacing={3}
      role="status"
      aria-label={label}
      aria-busy="true"
      sx={{
        width: "100%",
        "@media (prefers-reduced-motion: reduce)": { "& .MuiSkeleton-root": { animation: "none" } },
      }}
    >
      <Box aria-hidden="true">
        {variant === "chart" ? (
          chart
        ) : variant === "cards" ? (
          <Stack spacing={3}>
            {Array.from({ length: 3 }, (_, i) => (
              <Paper key={i} variant="outlined" sx={{ p: 3 }}>
                <Skeleton width="55%" height={32} />
                <Skeleton width="30%" />
                <Skeleton width="75%" sx={{ mt: 2 }} />
              </Paper>
            ))}
          </Stack>
        ) : variant === "dashboard" ? (
          <Stack spacing={3}>
            <Skeleton width="35%" height={48} />
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", lg: "repeat(4, 1fr)" },
                gap: 2,
              }}
            >
              {Array.from({ length: 4 }, (_, i) => (
                <Paper variant="outlined" key={i} sx={{ p: 3 }}>
                  <Skeleton width="65%" />
                  <Skeleton width="40%" height={56} />
                </Paper>
              ))}
            </Box>
            {chart}
            <Skeleton variant="rounded" height={200} />
          </Stack>
        ) : (
          <Stack spacing={3}>
            <Skeleton width="45%" height={44} />
            {Array.from({ length: 3 }, (_, i) => (
              <Paper variant="outlined" key={i} sx={{ p: 3 }}>
                <Skeleton width="30%" height={28} />
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)" },
                    gap: 3,
                    mt: 2,
                  }}
                >
                  {Array.from({ length: 4 }, (_, j) => (
                    <Box key={j}>
                      <Skeleton width="35%" />
                      <Skeleton width="75%" height={28} />
                    </Box>
                  ))}
                </Box>
              </Paper>
            ))}
          </Stack>
        )}
      </Box>
    </Stack>
  );
}
