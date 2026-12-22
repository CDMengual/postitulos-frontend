import type { ReactNode } from "react";
import { Box, Button, Stack, Typography } from "@mui/material";
import ClearAllIcon from "@mui/icons-material/ClearAll";

interface Props {
  children: ReactNode;
  summary: string;
  onReset?: () => void;
}

export default function FilterBar({ children, summary, onReset }: Props) {
  return (
    <Box role="group" aria-label="Filtros" sx={{ p: { xs: 2, sm: 2.5 }, pb: { xs: 1, sm: 1 } }}>
      <Stack direction="row" gap={2} alignItems="center" flexWrap="wrap">
        {children}
      </Stack>
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        flexWrap="wrap"
        mt={1}
        minHeight={30}
      >
        <Typography
          role="status"
          variant="body2"
          sx={{ color: "#526577", fontSize: 13, fontWeight: 500 }}
        >
          {summary}
        </Typography>
        {onReset && (
          <Button
            size="small"
            onClick={onReset}
            startIcon={<ClearAllIcon />}
            sx={{ color: "primary.dark" }}
          >
            Limpiar filtros
          </Button>
        )}
      </Stack>
    </Box>
  );
}
