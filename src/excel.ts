import type { Resumen } from './disponibilidad';

export async function descargarExcel(mes: string, filas: Resumen[]) {
  const { default: ExcelJS } = await import('exceljs'); // se carga solo al exportar
  const libro = new ExcelJS.Workbook();
  const hoja = libro.addWorksheet(mes);
  hoja.columns = [
    { header: 'Equipo', key: 'equipo', width: 24 },
    { header: 'Eventos', key: 'eventos', width: 10 },
    { header: 'Horas fuera', key: 'horasFuera', width: 14, style: { numFmt: '0.00' } },
    { header: 'Disponibilidad %', key: 'disponibilidad', width: 20, style: { numFmt: '0.00' } },
  ];
  hoja.addRows(filas);
  hoja.getRow(1).font = { bold: true };
  const url = URL.createObjectURL(new Blob([await libro.xlsx.writeBuffer()]));
  Object.assign(document.createElement('a'), { href: url, download: `disponibilidad-${mes}.xlsx` }).click();
  URL.revokeObjectURL(url);
}
