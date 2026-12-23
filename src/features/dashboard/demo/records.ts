import { buildDemo } from "./data";

type Params = Record<string, string | number>;
const nombres = ["Ana", "Juan", "Carla", "Luis", "Lucía", "Pedro", "Paula", "Diego", "Sofía", "Martín"];
const apellidos = ["Prueba", "Ejemplo", "Demo", "Modelo"];
const base = 900_000_000;

function buildRecords() {
  const { dashboard, series } = buildDemo();
  const cohortes = dashboard.porAnio.flatMap(year => year.porPostitulo.map(row => {
    const { anio, postituloId, nombre, codigo, estado } = row;
    const id = base + anio * 100 + postituloId;
    const historic = anio <= 2025 && postituloId <= 2;
    const institutoId = historic ? (postituloId === 1 ? 2 : 1) : 100 + ((postituloId - 1 + anio) % 5);
    const instituto = year.porInstituto?.find(item => item.institutoId === institutoId);
    const espera = Math.min(12, row.inscriptos - row.cursantes);
    return {
      id, anio, estado, nombre: codigo + "-" + anio,
      fechaInicio: anio + "-03-10T12:00:00Z", fechaFin: anio + "-12-31T12:00:00Z",
      fechaInicioInscripcion: anio + "-02-01T12:00:00Z", fechaFinInscripcion: anio + "-03-01T12:00:00Z",
      postitulo: { id: postituloId, nombre, codigo: codigo ?? "" },
      formulario: postituloId <= 2 ? { id: postituloId, nombre: "Formulario " + codigo } : null,
      institutos: [{ id: institutoId, nombre: instituto?.nombre ?? "Instituto Demo", distritoId: 1 }],
      cantidadAulas: row.aulas, cantidadInscriptos: row.inscriptos,
      cupos: row.inscriptos - espera, cuposListaEspera: espera, cuposTotales: row.inscriptos,
      stats: row,
    };
  }));

  const aulas = cohortes.flatMap(cohorte =>
    Array.from({ length: cohorte.cantidadAulas }, (_, i) => ({
      id: base + (cohorte.id - base) * 100 + i + 1,
      numero: i + 1, nombre: "Aula " + (i + 1),
      codigo: cohorte.nombre + "-Aula" + String(i + 1).padStart(2, "0"),
      cohorte, instituto: cohorte.institutos[0], puedeRevisarDocumentos: false,
      referentes: [{ id: base + i, nombre: nombres[i % nombres.length], apellido: "Demo" }],
    }))
  );

  const inscriptos = cohortes.flatMap(cohorte => {
    const { stats } = cohorte;
    const rooms = aulas.filter(item => item.cohorte.id === cohorte.id);
    return Array.from({ length: stats.inscriptos }, (_, i) => {
      const id = base + (cohorte.id - base) * 1000 + i;
      const assigned = i < stats.cursantes;
      const listaEspera = i >= cohorte.cupos;
      const estado = assigned ? "ASIGNADA" : listaEspera ? "LISTA_ESPERA" : "PENDIENTE";
      const cursada = i < stats.cursantesActivos ? "ACTIVO"
        : i < stats.cursantesActivos + stats.cursantesAdeudan ? "ADEUDA"
        : i < stats.cursantesActivos + stats.cursantesAdeudan + stats.cursantesBaja ? "BAJA" : "FINALIZADO";
      const aula = assigned ? rooms[i % rooms.length] : null;
      return {
        id, cohorte, cohorteId: cohorte.id, aula, cursada, estado, listaEspera,
        instituto: cohorte.institutos[0], institutoId: cohorte.institutos[0].id,
        nombre: nombres[i % nombres.length], apellido: apellidos[i % apellidos.length] + " " + (i + 1),
        dni: String(id), email: "demo." + id + "@example.invalid", celular: null,
        prioridad: i % 4, condicionada: false, documentacion: assigned ? "VERIFICADA" : "PENDIENTE",
        createdAt: cohorte.fechaInicioInscripcion, updatedAt: cohorte.fechaInicio,
        datosFormulario: { origen: "Simulación" }, observaciones: "Registro ficticio",
        dniAdjuntoUrl: null, tituloAdjuntoUrl: null, revisionDni: null, revisionTitulo: null,
      };
    });
  });
  const cursantes = inscriptos.flatMap(row => {
    if (!row.aula) return [];
    const { id, nombre, apellido, dni, email, aula, documentacion, createdAt, updatedAt } = row;
    const link = { id, aula, aulaId: aula.id, cursanteId: id, estado: row.cursada,
      documentacion, observaciones: "Registro ficticio", createdAt, updatedAt };
    return [{ id, nombre, apellido, dni, email, celular: null, titulo: "Docente",
      createdAt, updatedAt, estado: row.cursada, documentacion, inscripciones: [link] }];
  });
  return { series, cohortes, aulas, inscriptos, cursantes };
}

let records: ReturnType<typeof buildRecords> | undefined;

export function demoRead(path: string, params: Params = {}) {
  const { cohortes, aulas, inscriptos, cursantes, series } = records ??= buildRecords();
  const [, resource, rawId, child, rawChildId] = path.split("/");
  const id = Number(rawId);
  const matches = (filter: string | number | undefined, value: string | number) =>
    !filter || filter === "ALL" || String(filter) === String(value);
  const search = String(params.search ?? "").trim().toLowerCase();
  function paginate<T extends { nombre: string; apellido: string; dni: string; email: string }>(
    rows: T[], key: string
  ) {
    const hits = rows.filter(r => !search ||
      [r.nombre, r.apellido, r.dni, r.email].join(" ").toLowerCase().includes(search));
    const page = Math.max(1, Number(params.page) || 1);
    const limit = Math.max(1, Number(params.limit) || 10);
    return { [key]: hits.slice((page - 1) * limit, page * limit),
      total: hits.length, page, limit, totalPages: Math.ceil(hits.length / limit) };
  }
  switch (resource) {
    case "cohortes":
      return rawId ? cohortes.find(c => c.id === id)
        : cohortes.filter(c => matches(params.estado, c.estado));
    case "inscripciones":
      return rawId ? inscriptos.find(r => r.id === id)
        : paginate(inscriptos.filter(r => matches(params.cohorteId, r.cohorteId) &&
          matches(params.estadoCohorte, r.cohorte.estado) && matches(params.estado, r.estado) &&
          matches(params.documentacion, r.documentacion)), "inscriptos");
    case "cursantes":
      return rawId ? cursantes.find(r => r.id === id) : paginate(cursantes, "cursantes");
    case "aulas": {
      if (rawId === "snapshots-mensuales") {
        const c = cohortes.find(item => item.id === Number(params.cohorteId));
        if (!c) return;
        return { cohorteId: c.id, aulas: aulas.filter(a => a.cohorte.id === c.id),
          serie: series.filter(s => s.anio === c.anio && s.postituloId === c.postitulo.id), snapshots: [] };
      }
      if (!rawId) return aulas.filter(a => matches(params.estado, a.cohorte.estado) &&
        matches(params.postituloId, a.cohorte.postitulo.id));
      const aula = aulas.find(a => a.id === id);
      if (!aula) return;
      const people = cursantes.filter(c => c.inscripciones[0].aulaId === id);
      if (!child) return { ...aula, cursantes: people };
      if (child === "cursantes" && path.split("/").length === 5) {
        const person = people.find(c => c.id === Number(rawChildId));
        if (person) return { cursante: person, inscripcionAula: person.inscripciones[0],
          puedeRevisarDocumentos: false };
      }
    }
  }
}

export function demoAuditCase() {
  return (records ??= buildRecords()).inscriptos[0];
}

export function demoSeguimiento() {
  const { cohortes } = records ??= buildRecords();
  const carga = cohortes.map(c => ({
    institutoId: c.institutos[0].id, instituto: c.institutos[0].nombre, cohorteId: c.id,
    cohorte: c.postitulo.nombre + " · " + c.nombre, verificadas: c.stats.cursantes,
    pendientes: c.stats.inscriptos - c.stats.cursantes, exentas: 0,
  }));
  const institutos = [...new Map(carga.map(c => [c.institutoId,c])).values()];
  const referentes = [...institutos, institutos[0]].map((c,i) => ({
    id: i+2, nombre: "Referente Demo " + (i+1), institutoId: c.institutoId, instituto: c.instituto,
    activo: true, ultimoAcceso: i === 1 ? null : new Date(Date.now() - (i+1)*3600000).toISOString(),
    ingresos: i === 1 ? 0 : i+1, casos: i === 1 ? 0 : i*3+1,
    revisiones: i === 1 ? 0 : i*4+1, verificadas: i === 1 ? 0 : i+1,
  }));
  return { carga, referentes };
}
