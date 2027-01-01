# Panel de disponibilidad

[![Pruebas](https://github.com/DanielP0107/panel-disponibilidad/actions/workflows/pruebas.yml/badge.svg)](https://github.com/DanielP0107/panel-disponibilidad/actions/workflows/pruebas.yml)

Aplicación web que calcula la disponibilidad mensual de equipos a partir de un registro de fallas en CSV, marca los que están bajo la meta y exporta el resultado a Excel. Todo se procesa en el navegador. Los datos de ejemplo son inventados.

**[Ver demo en línea](https://danielp0107.github.io/panel-disponibilidad/)**

![Captura del panel](public/captura.png)

## Uso

    npm install
    npm run dev      # desarrollo
    npm test         # pruebas
    npm run build    # versión de producción

## Formato del CSV

    equipo,inicio,fin,causa
    Radar Norte,2026-12-01T08:00,2026-12-01T10:30,Corte de energia

## Decisiones técnicas

- **Fallas superpuestas:** se unen los tramos para no contar dos veces la misma hora.
- **Fallas entre dos meses:** se recortan a los límites del mes consultado.
- **Fechas:** se tratan como UTC para obtener el mismo resultado en cualquier computador; no se ajustan cambios de hora.
- **ExcelJS:** se carga solo al exportar, para que la página abra rápido.

## Limitaciones

- El CSV no admite comas dentro del nombre del equipo ni campos entre comillas.
- Los equipos salen del propio registro: uno que nunca ha fallado no aparece.
