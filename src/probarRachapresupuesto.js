const catalogo = require("./catalogo.js");
const {
  mejorSemanaBruta,
  mejorSemana,
  parMasCercano
} = require("./analitica.js");

const ventasDiarias = [
  320, 410, 280, 390, 510, 620, 700, 300, 290, 450,
  480, 530, 610, 680, 350, 330, 420, 470, 560, 640,
  710, 380, 360, 440, 500, 590, 650, 720, 400, 370
];

// 1. Prueba con septiembre (k = 7)
const brutaSept = mejorSemanaBruta(ventasDiarias, 7);
const deslSept = mejorSemana(ventasDiarias, 7);

console.log("=== 1. MEJOR SEMANA SEPTIEMBRE (k = 7) ===");
console.log("Fuerza bruta:", brutaSept);
console.log("Ventana desl:", deslSept);
console.log("¿Coinciden?:", brutaSept.total === deslSept.total && brutaSept.inicioIndice === deslSept.inicioIndice);

// 2. Prueba y tiempos con 100.000 días generados al azar
const dias100k = Array.from({ length: 100000 }, () => Math.floor(Math.random() * 600) + 200);

console.log("\n=== 2. TIEMPOS CON 100.000 DÍAS (k = 7) ===");
console.time("mejorSemanaBruta 100k");
const resBruta100k = mejorSemanaBruta(dias100k, 7);
console.timeEnd("mejorSemanaBruta 100k");

console.time("mejorSemana 100k");
const resDesl100k = mejorSemana(dias100k, 7);
console.timeEnd("mejorSemana 100k");

console.log("¿Coinciden en 100.000 días?:", resBruta100k.total === resDesl100k.total && resBruta100k.inicioIndice === resDesl100k.inicioIndice);

// 3. Prueba de parMasCercano con precios del catálogo
const preciosCatalogo = catalogo.map((item) => item.precio);
console.log("\n=== 3. PRESUPUESTO MÁS CERCANO (CATÁLOGO) ===");
for (const p of [100000, 140000, 40000]) {
  console.log(`Presupuesto $${p}:`, parMasCercano(preciosCatalogo, p));
}

// 4. Caso borde: k mayor que el número de días
console.log("\n=== 4. CASO BORDE k > dias.length ===");
console.log("mejorSemana(ventasDiarias, 50):", mejorSemana(ventasDiarias, 50));