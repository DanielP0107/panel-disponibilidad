export interface Falla { equipo: string; inicio: number; fin: number; causa: string }
export interface ErrorFila { linea: number; motivo: string }
export interface Resumen { equipo: string; horasFuera: number; eventos: number; disponibilidad: number }

const HORA = 3_600_000;

/** Fecha "AAAA-MM-DDTHH:mm" tratada como UTC, para que el cálculo no dependa del computador. */
function fecha(texto: string): number {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(texto)) return NaN;
  const ms = Date.parse(texto + 'Z');
  // Date.parse acepta días como 30 de febrero y los corre de mes: se descartan.
  if (Number.isNaN(ms) || new Date(ms).toISOString().slice(0, 16) !== texto) return NaN;
  return ms;
}

export function leerCsv(texto: string): { fallas: Falla[]; errores: ErrorFila[] } {
  const [cabecera = '', ...filas] = texto.replace(/^\uFEFF/, '').split(/\r?\n/);
  if (cabecera.trim().toLowerCase() !== 'equipo,inicio,fin,causa') {
    return { fallas: [], errores: [{ linea: 1, motivo: 'El encabezado debe ser equipo,inicio,fin,causa' }] };
  }
  const fallas: Falla[] = [];
  const errores: ErrorFila[] = [];
  filas.forEach((fila, i) => {
    if (!fila.trim()) return;
    const linea = i + 2;
    const [equipo, ini, fin, ...resto] = fila.split(',').map(c => c.trim());
    const inicio = fecha(ini ?? '');
    const termino = fecha(fin ?? '');
    if (!equipo) errores.push({ linea, motivo: 'Falta el equipo' });
    else if (Number.isNaN(inicio) || Number.isNaN(termino)) errores.push({ linea, motivo: 'Fecha inválida (AAAA-MM-DDTHH:mm)' });
    else if (termino <= inicio) errores.push({ linea, motivo: 'El fin debe ser posterior al inicio' });
    else fallas.push({ equipo, inicio, fin: termino, causa: resto.join(',') || 'Sin causa' });
  });
  return { fallas, errores };
}

export function meses(fallas: Falla[]): string[] {
  return [...new Set(fallas.map(f => new Date(f.inicio).toISOString().slice(0, 7)))].sort();
}

export function calcular(fallas: Falla[], mes: string): Resumen[] {
  const [anio, m] = mes.split('-').map(Number);
  const desde = Date.UTC(anio, m - 1, 1);
  const hasta = Date.UTC(anio, m, 1);
  const equipos = [...new Set(fallas.map(f => f.equipo))];

  return equipos.map(equipo => {
    const tramos = fallas
      .filter(f => f.equipo === equipo && f.fin > desde && f.inicio < hasta)
      .map(f => [Math.max(f.inicio, desde), Math.min(f.fin, hasta)])
      .sort((a, b) => a[0] - b[0]);

    let fuera = 0;
    let cubierto = desde; // hasta dónde ya se contó
    for (const [ini, fin] of tramos) {
      fuera += Math.max(0, fin - Math.max(ini, cubierto));
      cubierto = Math.max(cubierto, fin);
    }
    return {
      equipo,
      eventos: tramos.length,
      horasFuera: fuera / HORA,
      disponibilidad: 100 * (1 - fuera / (hasta - desde)),
    };
  }).sort((a, b) => a.disponibilidad - b.disponibilidad || a.equipo.localeCompare(b.equipo));
}
