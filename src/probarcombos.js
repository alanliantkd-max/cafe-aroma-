const catalogo = require("./catalogo.js");
const ventasDia1 = require("./datos.js");
const {
  comboRegaloFuerzaBruta,
  comboRegalo,
  productoEstrellaPorCiudad,
  primerClienteUnico
} = require("./analitica.js");

console.log("=== 1. COMBO REGALO ===");
for (const monto of [87000, 61000, 50000]) {
  const fb = comboRegaloFuerzaBruta(catalogo, monto);
  const opt = comboRegalo(catalogo, monto);
  console.log(`Monto $${monto}:`);
  console.log("  Fuerza bruta:", fb ? fb.map((p) => `${p.producto} ($${p.precio})`) : null);
  console.log("  Optimizado  :", opt ? opt.map((p) => `${p.producto} ($${p.precio})`) : null);
}

console.log("\n=== 2. PRODUCTO ESTRELLA POR CIUDAD (DÍA 1) ===");
console.log(productoEstrellaPorCiudad(ventasDia1));

console.log("\n=== 3. PRIMER CLIENTE ÚNICO (DÍA 1) ===");
console.log("Primer cliente único:", primerClienteUnico(ventasDia1));

console.log("\n=== 4. CASOS BORDE (ARREGLO VACÍO) ===");
console.log("comboRegalo []:", comboRegalo([], 87000));
console.log("productoEstrellaPorCiudad []:", productoEstrellaPorCiudad([]));
console.log("primerClienteUnico []:", primerClienteUnico([]));