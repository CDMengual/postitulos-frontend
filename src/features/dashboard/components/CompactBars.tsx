import { Box, Stack, Typography } from "@mui/material";

interface Row {
  label: string;
  value: number;
  detail?: string;
}
export default function CompactBars({ rows, color }: { rows: Row[]; color: string }) {
  const max = Math.max(1, ...rows.map((row) => row.value));
  return (
    <Stack component="ul" spacing={2} sx={{ listStyle: "none", p: 0, m: 0 }}>
      {rows.map((row, index) => (
        <Stack key={index} component="li" spacing={0.75}>
          <Stack direction="row" gap={1.5} alignItems="baseline" justifyContent="space-between">
            <Typography variant="body2" sx={{ overflowWrap: "anywhere" }}>
              {row.label}
            </Typography>
            <Typography
              variant="body2"
              fontWeight={700}
              sx={{ fontVariantNumeric: "tabular-nums", flexShrink: 0 }}
            >
              {row.detail ?? row.value.toLocaleString("es-AR")}
            </Typography>
          </Stack>
          <Box
            aria-hidden
            sx={{ height: 9, bgcolor: "#ecf1f5", borderRadius: 8, overflow: "hidden" }}
          >
            <Box
              sx={{
                height: "100%",
                width: Math.max(0, (row.value / max) * 100) + "%",
                backgroundImage: "linear-gradient(90deg," + color + "aa," + color + ")",
                borderRadius: 8,
              }}
            />
          </Box>
        </Stack>
      ))}
    </Stack>
  );
}
