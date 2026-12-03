const { performance } = require("perf_hooks");
const generarVentas = require("./generador.js");
const catalogo = require("./catalogo.js");
const analitica = require("./analitica.js");

function correrV01(ventas) {
  analitica.totalVendido(ventas);
  analitica.unidadesVendidas(ventas);
  analitica.ventaMayor(ventas);
  analitica.ticketPromedio(ventas);
  analitica.totalPorCiudad(ventas);
  analitica.unidadesPorProducto(ventas);
  analitica.topProductosPorValor(ventas, 3);
  analitica.clientesRecurrentes(ventas);
}

function correrV10(ventas) {
  analitica.totalVendido(ventas);
  analitica.unidadesVendidas(ventas);
  analitica.ventaMayor(ventas);
  analitica.ticketPromedio(ventas);
  analitica.totalPorCiudad(ventas);
  analitica.unidadesPorProducto(ventas);
  analitica.topProductosPorValor(ventas, 3);
  analitica.totalCiudadUnaPasada(ventas, "Medellín");
  analitica.clientesRecurrentesSet(ventas);
  analitica.productoEstrellaPorCiudad(ventas);
  analitica.primerClienteUnico(ventas);
  analitica.comboRegalo(catalogo, 87000);
  analitica.mejorSemana(
    ventas.slice(0, 30).map((v) => Math.max(1, Math.round(v.precio || 100))),
    7
  );
  analitica.parMasCercano(catalogo.map((c) => c.precio), 100000);
}

for (const n of [10000, 100000]) {
  const dataset = generarVentas(n);

  const t0 = performance.now();
  correrV01(dataset);
  const t1 = performance.now();

  const t2 = performance.now();
  correrV10(dataset);
  const t3 = performance.now();

  console.log(`=== n = ${n.toLocaleString("es-CO")} ventas ===`);
  console.log(`  v0.1: ${(t1 - t0).toFixed(2)} ms`);
  console.log(`  v1.0: ${(t3 - t2).toFixed(2)} ms`);
}