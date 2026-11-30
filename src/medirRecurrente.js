const ventasDia1 = require('./datos.js');
const generarVentas = require('./generador.js');
const { clientesRecurrentes } = require('./analitica.js');

// 1. Verificación con los 12 datos del Día 1 (debe devolver C01, C02, C03)
const recurrentesDia1 = clientesRecurrentes(ventasDia1);
console.log("Clientes recurrentes (Día 1):", recurrentesDia1);

// 2. Medición de tiempos para n = 1.000, 2.000, 4.000, 8.000 y 16.000
const tamanios = [1000, 2000, 4000, 8000, 16000];
const tablaTiempos = [];

console.log("\n=== MEDICIÓN DE TIEMPOS: clientesRecurrentes ===");

for (const n of tamanios) {
  const dataset = generarVentas(n);
  const etiqueta = `clientesRecurrentes n=${n}`;

  console.time(etiqueta);
  const inicio = performance.now();
  clientesRecurrentes(dataset);
  const fin = performance.now();
  console.timeEnd(etiqueta);

  tablaTiempos.push({
    n,
    tiempo_ms: Number((fin - inicio).toFixed(3))
  });
}

console.log("\nTabla resumen de tiempos:");
console.table(tablaTiempos);