const generarVentas = require("./generador.js");
const { totalCiudadCadena, totalCiudadUnaPasada } = require("./analitica.js");

const ventas10k = generarVentas(10000);
const ciudadPrueba = "Medellín";

const resultadoCadena = totalCiudadCadena(ventas10k, ciudadPrueba);
const resultadoUnaPasada = totalCiudadUnaPasada(ventas10k, ciudadPrueba);

console.log("Ciudad evaluada:", ciudadPrueba);
console.log("Total con cadena (map/filter/map/reduce):", resultadoCadena);
console.log("Total en una pasada (for...of):", resultadoUnaPasada);
console.log("¿Coinciden exactamente?:", resultadoCadena === resultadoUnaPasada ? "SÍ (OK)" : "NO (DIFERENTE)");