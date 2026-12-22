import type {
  DashboardData,
  DashboardDesgranamientoRow,
  DashboardHistoricalYear,
} from "../model/types";
import archive from "./historico.json";

const courses = [
  ["EI", "Enseñanza con imágenes"],
  ["EA", "Educación ambiental. Nuevas miradas y propuestas transversales para el aula"],
  ["EyCD", "Escuelas y cultura digital"],
  ["IB", "Identidades bonaerenses"],
  ["DIS", "Perspectiva de discapacidad en el sistema educativo"],
  ["MC", "Análisis y enseñanza del mundo contemporáneo"],
  ["JA", "Educación secundaria de jóvenes y adultos"],
];

export function buildDemo(now = new Date()) {
  const current = now.getFullYear();
  const series: DashboardDesgranamientoRow[] = [...archive.series];
  const porAnio: DashboardHistoricalYear[] = [];

  for (let anio = current; anio >= 2023; anio--) {
    const saved = archive.porAnio.find((y) => y.anio === anio);
    const porInstituto = saved?.porInstituto.map((row) => ({ ...row })) ?? [];
    const porPostitulo: DashboardHistoricalYear["porPostitulo"] = [];
    const ongoing = anio === current;
    const lastMonth = ongoing ? now.getMonth() + 1 : 12;

    courses.forEach(([codigo, nombre], index) => {
      const postituloId = index + 1;
      const original = saved?.porPostitulo.find((row) => row.codigo === codigo);
      if (original) {
        porPostitulo.push({ ...original, estado: "FINALIZADA" });
        return;
      }
      const seed = (anio - 2023) * 31 + index * 47;
      const cursantes = 115 + (seed % 173) + (anio - 2023) * 28;
      const inscriptos = cursantes + 24 + (seed % 63);
      const aulas = Math.ceil(cursantes / 32);
      for (let mes = 1; mes <= lastMonth; mes++) {
        const baja = Math.floor((cursantes * (6 + (seed % 16)) * mes) / 1200);
        const adeuda = Math.floor(((cursantes - baja) * (5 + ((seed + mes) % 12))) / 100);
        const finalizado = !ongoing && mes === 12 ? cursantes - baja - adeuda : 0;
        const activos = cursantes - baja - adeuda - finalizado;
        series.push({
          postituloId,
          postitulo: nombre,
          codigo,
          anio,
          mes,
          fechaCorte: new Date(Date.UTC(anio, mes - 1, 1)).toISOString(),
          totalInicial: cursantes,
          activos,
          adeuda,
          baja,
          finalizado,
          totalFoto: cursantes,
          desgranamientoPct: Number(((100 * baja) / cursantes).toFixed(1)),
        });
        if (mes !== lastMonth) continue;
        porPostitulo.push({
          postituloId,
          nombre,
          codigo,
          anio,
          estado: ongoing ? "ACTIVA" : "FINALIZADA",
          aulas,
          cursantes,
          inscriptos,
          cursantesActivos: activos,
          cursantesAdeudan: adeuda,
          cursantesBaja: baja,
          cursantesFinalizados: finalizado,
        });
        const institutoId = 100 + ((index + anio) % 5);
        let row = porInstituto.find((r) => r.institutoId === institutoId);
        if (!row) {
          row = {
            institutoId,
            nombre: "Instituto Demo " + (institutoId - 99),
            aulas: 0,
            inscriptos: 0,
            ACTIVO: 0,
            ADEUDA: 0,
            BAJA: 0,
            FINALIZADO: 0,
          };
          porInstituto.push(row);
        }
        row.aulas += aulas;
        row.inscriptos += inscriptos;
        row.ACTIVO += activos;
        row.ADEUDA += adeuda;
        row.BAJA += baja;
        row.FINALIZADO += finalizado;
      }
    });
    const sum = (
      key:
        | "cursantes"
        | "inscriptos"
        | "cursantesActivos"
        | "cursantesAdeudan"
        | "cursantesBaja"
        | "cursantesFinalizados"
    ) => porPostitulo.reduce((n, row) => n + row[key], 0);
    const count = porPostitulo.length;
    porAnio.push({
      anio,
      porInstituto,
      porPostitulo,
      resumen: {
        postitulos: count,
        cohortes: count,
        cohortesActivas: ongoing ? count : 0,
        cohortesFinalizadas: ongoing ? 0 : count,
        cohortesCanceladas: 0,
        cohortesInactivas: 0,
        cohortesInscripcion: 0,
        cursantesTotales: sum("cursantes"),
        inscriptosTotales: sum("inscriptos"),
        cursantesActivos: sum("cursantesActivos"),
        cursantesAdeudan: sum("cursantesAdeudan"),
        cursantesBaja: sum("cursantesBaja"),
        cursantesFinalizados: sum("cursantesFinalizados"),
      },
    });
  }
  const dashboard: DashboardData = {
    alcance: { scope: "global", userId: 0, rol: "DEMO" },
    porAnio,
  };
  return { dashboard, series };
}
