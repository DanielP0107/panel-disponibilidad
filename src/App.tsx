import { useMemo, useState } from 'react';
import { calcular, leerCsv, meses } from './disponibilidad';
import { descargarExcel } from './excel';
import ejemplo from './ejemplo.csv?raw';

export default function App() {
  const [texto, setTexto] = useState(ejemplo);
  const [elegido, setElegido] = useState('');
  const [meta, setMeta] = useState(98);
  const { fallas, errores } = useMemo(() => leerCsv(texto), [texto]);
  const lista = meses(fallas);
  const mes = lista.includes(elegido) ? elegido : lista[lista.length - 1];
  const filas = mes ? calcular(fallas, mes) : [];
  const promedio = filas.reduce((s, f) => s + f.disponibilidad, 0) / (filas.length || 1);
  const bajo = filas.filter(f => f.disponibilidad < meta).length;

  return (
    <main>
      <h1>Panel de disponibilidad</h1>
      <p>Sube un CSV con columnas <code>equipo,inicio,fin,causa</code>. Los datos no salen de tu navegador.</p>
      <div className="controles">
        <label>Archivo CSV<input type="file" accept=".csv" onChange={async e => {
          const archivo = e.target.files?.[0];
          if (archivo) setTexto(await archivo.text());
        }} /></label>
        <label>Mes<select value={mes ?? ''} onChange={e => setElegido(e.target.value)}>
          {lista.map(m => <option key={m}>{m}</option>)}
        </select></label>
        <label>Meta %<input type="number" min={0} max={100} step={0.1} value={meta} onChange={e => setMeta(Number(e.target.value))} /></label>
        <button disabled={!filas.length} onClick={() => descargarExcel(mes!, filas)}>Exportar a Excel</button>
      </div>

      {errores.length > 0 && (
        <ul className="errores">{errores.map(e => <li key={e.linea}>Línea {e.linea}: {e.motivo}</li>)}</ul>
      )}

      {filas.length > 0 && <>
        <div className="tarjetas">
          <div><b>{promedio.toFixed(2)}%</b>promedio del mes</div>
          <div><b>{bajo}</b>equipos bajo la meta</div>
          <div><b>{filas.reduce((s, f) => s + f.horasFuera, 0).toFixed(1)}</b>horas fuera</div>
        </div>
        <table>
          <thead><tr><th>Equipo</th><th>Disponibilidad</th><th>%</th><th>Horas fuera</th><th>Eventos</th></tr></thead>
          <tbody>{filas.map(f => (
            <tr key={f.equipo} className={f.disponibilidad < meta ? 'bajo' : ''}>
              <td>{f.equipo}</td>
              <td className="barra"><span style={{ width: `${f.disponibilidad}%` }} /></td>
              <td>{f.disponibilidad.toFixed(2)}</td>
              <td>{f.horasFuera.toFixed(1)}</td>
              <td>{f.eventos}</td>
            </tr>
          ))}</tbody>
        </table>
      </>}
    </main>
  );
}
