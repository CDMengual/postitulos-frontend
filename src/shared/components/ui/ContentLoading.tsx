"use client";

import { Box, Card, Paper, Skeleton, Stack } from "@mui/material";

type Props = { variant?: "detail" | "cards" | "charts" | "list" | "chart"; label?: string };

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
        ) : variant === "charts" ? (
          <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
            {["bars", "donut"].map((type) => (
              <Card key={type} sx={{ flex: 1, minWidth: 0, p: 3 }}>
                <Skeleton width="48%" height={32} />
                <Stack height={360} alignItems="center" justifyContent="center" spacing={2} mt={2}>
                  {type === "bars" ? (
                    [88, 76, 64, 56, 43, 32].map((width) => (
                      <Skeleton
                        key={width}
                        variant="rounded"
                        width={width + "%"}
                        height={25}
                        sx={{ alignSelf: "flex-start" }}
                      />
                    ))
                  ) : (
                    <Skeleton
                      variant="circular"
                      sx={{
                        width: "80%",
                        maxWidth: 300,
                        height: "auto",
                        aspectRatio: "1",
                        maskImage: "radial-gradient(circle, transparent 35%, black 36%)",
                      }}
                    />
                  )}
                </Stack>
              </Card>
            ))}
          </Stack>
        ) : variant === "list" ? (
          <Stack spacing={2}>
            {[0, 1, 2].map((index) => (
              <Card key={index} sx={{ p: 2.5 }}>
                <Stack direction="row" alignItems="center" gap={1.5}>
                  <Skeleton width="48%" height={30} sx={{ mr: "auto" }} />
                  <Skeleton
                    variant="rounded"
                    width="16%"
                    height={24}
                    sx={{ borderRadius: "999px" }}
                  />
                  <Skeleton variant="rounded" width={30} height={30} />
                </Stack>
                <Skeleton width="34%" height={24} />
                <Skeleton width="42%" height={22} sx={{ mt: 2 }} />
              </Card>
            ))}
          </Stack>
        ) : (
          <Stack spacing={2}>
            <Skeleton width={90} height={36} />
            {Array.from({ length: 3 }, (_, i) => (
              <Card key={i} sx={{ p: { xs: 2, sm: 3 } }}>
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
              </Card>
            ))}
          </Stack>
        )}
      </Box>
    </Stack>
  );
}
