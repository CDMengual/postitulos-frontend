"use client";
import { useEffect, useRef } from "react";
import { Card, Skeleton, Stack, Typography, Box, alpha } from "@mui/material";
import type { SummaryMetric } from "./dashboardViewConfig";

interface Props extends Omit<SummaryMetric, "value"> {
  value?: number;
  comparisonYear?: number;
}
const formatter = new Intl.NumberFormat("es-AR");
function Count({ value }: { value: number }) {
  const node = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = node.current;
    if (!el || !value || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const start = performance.now();
    let frame: number;
    function draw(now: number) {
      const progress = Math.min(1, Math.max(0, (now - start) / 360));
      if (el) el.textContent = formatter.format(Math.round(value * (1 - (1 - progress) ** 3)));
      if (progress < 1) frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return (
    <span aria-label={formatter.format(value)} role="img">
      <span aria-hidden ref={node}>
        {formatter.format(value)}
      </span>
    </span>
  );
}
export default function DashboardKpiCard({
  label,
  value,
  icon: Icon,
  color,
  difference,
  comparisonYear,
}: Props) {
  return (
    <Card
      sx={{
        p: { xs: 1.75, sm: 2.5 },
        backgroundImage: "linear-gradient(115deg,#fff 28%," + alpha(color, 0.065) + ")",
      }}
    >
      <Stack spacing={1} height="100%">
        <Stack
          direction={{ xs: "column-reverse", sm: "row" }}
          justifyContent="space-between"
          alignItems={{ xs: "flex-start", sm: "center" }}
          gap={1}
        >
          <Typography
            variant="body2"
            sx={{
              fontWeight: 600,
              color: "text.secondary",
              minHeight: { xs: 40, sm: 0 },
              overflowWrap: "anywhere",
            }}
          >
            {label}
          </Typography>
          <Box
            sx={{
              display: "grid",
              placeItems: "center",
              width: 38,
              height: 38,
              flexShrink: 0,
              borderRadius: "13px",
              backgroundColor: alpha(color, 0.1),
              color,
              boxShadow: "inset 0 1px 0 " + alpha(color, 0.08),
            }}
          >
            <Icon fontSize="small" />
          </Box>
        </Stack>
        <Typography
          component="div"
          sx={{
            fontSize: { xs: 28, sm: 34 },
            fontWeight: 700,
            lineHeight: 1.2,
            letterSpacing: "-.035em",
            fontVariantNumeric: "tabular-nums",
            overflowWrap: "anywhere",
          }}
        >
          {value === undefined ? <Skeleton width={72} /> : <Count value={value} />}
        </Typography>
        {difference !== undefined && comparisonYear !== undefined && (
          <Stack direction="row" alignItems="center" flexWrap="wrap" gap={0.75}>
            <Typography
              variant="caption"
              sx={{ fontWeight: 700, bgcolor: alpha(color, 0.09), color, borderRadius: 8, px: 1 }}
            >
              {difference > 0 ? "+" : ""}
              {formatter.format(difference)}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              vs. {comparisonYear}
            </Typography>
          </Stack>
        )}
      </Stack>
    </Card>
  );
}
