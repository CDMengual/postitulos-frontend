import {
  Box,
  LinearProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import type { DashboardInstitutoRow } from "../model/types";

const percent = new Intl.NumberFormat("es-AR", { style: "percent", maximumFractionDigits: 1 });

export default function DashboardInstitutosSection({ items }: { items: DashboardInstitutoRow[] }) {
  const rows = items
    .map((item) => ({
      ...item,
      matriculas: item.ACTIVO + item.ADEUDA + item.BAJA + item.FINALIZADO,
    }))
    .sort(
      (a, b) =>
        b.matriculas - a.matriculas ||
        b.inscriptos - a.inscriptos ||
        a.nombre.localeCompare(b.nombre, "es")
    );
  const total = rows.reduce((sum, row) => sum + row.matriculas, 0);
  if (!rows.length) {
    return (
      <Typography color="text.secondary">Sin datos por instituto para este período.</Typography>
    );
  }

  return (
    <TableContainer sx={{ maxHeight: 460 }}>
      <Table stickyHeader size="small" aria-label="Actividad por instituto">
        <TableHead>
          <TableRow>
            <TableCell>Instituto</TableCell>
            {[
              "Matrículas",
              "Participación",
              "Aulas",
              "Inscripciones",
              "Activos",
              "Adeudan",
              "Bajas",
              "Finalizados",
            ].map((label) => (
              <TableCell key={label} align="right">
                {label}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((row) => {
            const share = total ? row.matriculas / total : 0;
            return (
              <TableRow
                hover
                key={row.institutoId ?? "unassigned"}
                sx={{ fontVariantNumeric: "tabular-nums" }}
              >
                <TableCell component="th" scope="row" sx={{ minWidth: 170, py: 1.5 }}>
                  {row.nombre}
                </TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>
                  {row.matriculas}
                </TableCell>
                <TableCell align="right">
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <LinearProgress
                      aria-hidden="true"
                      variant="determinate"
                      value={share * 100}
                      sx={{ flex: 1, minWidth: 65, height: 7, borderRadius: 4 }}
                    />
                    <Box sx={{ minWidth: 54 }}>{total ? percent.format(share) : "—"}</Box>
                  </Box>
                </TableCell>
                <TableCell align="right">{row.aulas}</TableCell>
                <TableCell align="right">{row.inscriptos}</TableCell>
                <TableCell align="right">{row.ACTIVO}</TableCell>
                <TableCell align="right">{row.ADEUDA}</TableCell>
                <TableCell align="right">{row.BAJA}</TableCell>
                <TableCell align="right">{row.FINALIZADO}</TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
