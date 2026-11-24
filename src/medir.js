
const generarVentas = require('./generador.js');
const {
  primeraVenta,
  totalVendidoMedido,
  ventaMayorMedida
} = require('./analitica.js');

const tamanios = [100, 1000, 10000, 100000];
const resultadosMedicion = [];

console.log("=== INICIANDO MEDICIÓN DE RENDIMIENTO (BIG O) ===");

for (const n of tamanios) {
  // Generamos el conjunto de datos de tamaño n
  const datosPrueba = generarVentas(n);

  // 1. Medir primeraVenta (Constante O(1))
  const contadorO1 = { operaciones: 0 };
  primeraVenta(datosPrueba, contadorO1);

  // 2. Medir totalVendidoMedido (Lineal O(n))
  const contadorOn = { operaciones: 0 };
  totalVendidoMedido(datosPrueba, contadorOn);

  // 3. Medir ventaMayorMedida (Lineal O(n))
  const contadorOnMax = { operaciones: 0 };
  ventaMayorMedida(datosPrueba, contadorOnMax);

  resultadosMedicion.push({
    "Tamaño (n)": n,
    "primeraVenta O(1)": contadorO1.operaciones,
    "totalVendido O(n)": contadorOn.operaciones,
    "ventaMayor O(n)": contadorOnMax.operaciones
  });
}

console.log("\nTabla de operaciones por tamaño de entrada:");
console.table(resultadosMedicion);
console.log("=== FIN DE LA MEDICIÓN ===");