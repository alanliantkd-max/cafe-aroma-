const { performance } = require("perf_hooks");
const generarVentas = require("./generador.js");
const analitica = require("./analitica.js");

const ventas10k = generarVentas(10000);

function medirTiempo(nombre, fn) {
  const t0 = performance.now();
  fn();
  const t1 = performance.now();
  return { funcion: nombre, tiempo_ms: Number((t1 - t0).toFixed(3)) };
}

const resultados = [
  medirTiempo("primeraVenta", () => analitica.primeraVenta(ventas10k)),
  medirTiempo("totalVendido", () => analitica.totalVendido(ventas10k)),
  medirTiempo("unidadesVendidas", () => analitica.unidadesVendidas(ventas10k)),
  medirTiempo("ventaMayor", () => analitica.ventaMayor(ventas10k)),
  medirTiempo("ticketPromedio", () => analitica.ticketPromedio(ventas10k)),
  medirTiempo("ventasPorCiudad", () => analitica.ventasPorCiudad(ventas10k, "Medellín")),
  medirTiempo("totalPorCiudad", () => analitica.totalPorCiudad(ventas10k)),
  medirTiempo("unidadesPorProducto", () => analitica.unidadesPorProducto(ventas10k)),
  medirTiempo("topProductosPorValor", () => analitica.topProductosPorValor(ventas10k, 3)),
  medirTiempo("totalCiudadCadena", () => analitica.totalCiudadCadena(ventas10k, "Medellín")),
  medirTiempo("totalCiudadUnaPasada", () => analitica.totalCiudadUnaPasada(ventas10k, "Medellín")),
  medirTiempo("clientesRecurrentes", () => analitica.clientesRecurrentes(ventas10k))
];

console.table(resultados);