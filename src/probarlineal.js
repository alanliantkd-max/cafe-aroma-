const ventasDia1 = require("./datos.js");
const generarVentas = require("./generador.js");
const {
  clientesRecurrentes,
  clientesRecurrentesSet,
  comprasPorCliente,
  recurrentesDesdeMap
} = require("./analitica.js");

function normalizarOrden(lista) {
  return [...lista].sort();
}

function mismosElementos(a, b) {
  const arrA = normalizarOrden(a);
  const arrB = normalizarOrden(b);
  if (arrA.length !== arrB.length) return false;
  return arrA.every((val, idx) => val === arrB[idx]);
}

// 1. Verificación con datos del Día 1
const origDia1 = clientesRecurrentes(ventasDia1);
const setDia1 = clientesRecurrentesSet(ventasDia1);
const mapDia1 = recurrentesDesdeMap(ventasDia1);

console.log("=== VERIFICACIÓN DÍA 1 ===");
console.log("Original (ordenado):", normalizarOrden(origDia1));
console.log("Set      (ordenado):", normalizarOrden(setDia1));
console.log("Map      (ordenado):", normalizarOrden(mapDia1));
console.log("¿Coinciden las 3 versiones en Día 1?:", mismosElementos(origDia1, setDia1) && mismosElementos(setDia1, mapDia1));

// 2. Verificación con 5.000 ventas generadas
const ventas5k = generarVentas(5000);
const orig5k = clientesRecurrentes(ventas5k);
const set5k = clientesRecurrentesSet(ventas5k);
const map5k = recurrentesDesdeMap(ventas5k);

console.log("\n=== VERIFICACIÓN 5.000 VENTAS ===");
console.log("Cantidad recurrentes (Original / Set / Map):", orig5k.length, set5k.length, map5k.length);
console.log("¿Coinciden las 3 versiones en 5.000 ventas?:", mismosElementos(orig5k, set5k) && mismosElementos(set5k, map5k));

// Ejemplo de inspección rápida del Map
const ejemploMap = comprasPorCliente(ventasDia1);
console.log("Total clientes distintos en Día 1 (Map.size):", ejemploMap.size);

// 3. Medición de tiempos con 1.000, 10.000 y 100.000 ventas
console.log("\n=== MEDICIÓN DE TIEMPOS ===");

for (const n of [1000, 10000]) {
  const dataset = generarVentas(n);

  console.time(`Original O(n^2) n=${n}`);
  clientesRecurrentes(dataset);
  console.timeEnd(`Original O(n^2) n=${n}`);

  console.time(`Set O(n)      n=${n}`);
  clientesRecurrentesSet(dataset);
  console.timeEnd(`Set O(n)      n=${n}`);

  console.time(`Map O(n)      n=${n}`);
  recurrentesDesdeMap(dataset);
  console.timeEnd(`Map O(n)      n=${n}`);
}

// Para 100.000 ventas medimos Set y Map (la original O(n^2) se omite por ser lenta)
const dataset100k = generarVentas(100000);

console.time("Set O(n)      n=100000");
clientesRecurrentesSet(dataset100k);
console.timeEnd("Set O(n)      n=100000");

console.time("Map O(n)      n=100000");
recurrentesDesdeMap(dataset100k);
console.timeEnd("Map O(n)      n=100000");