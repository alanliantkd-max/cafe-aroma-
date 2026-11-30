/**
 * Genera un arreglo de n ventas aleatorias con la misma estructura del Día 1.
 */
function generarVentas(n) {
  const productosDisponibles = [
    "Origen Huila 500 g",
    "Origen Nariño 250 g",
    "Prensa Francesa",
    "Origen Sierra 500 g",
    "Molino manual"
  ];

  const ciudadesDisponibles = ["Medellín", "Bogotá", "Cali", "Pereira"];
  const ventasGeneradas = [];

  for (let i = 1; i <= n; i++) {
    // Generar cliente aleatorio entre C01 y C050
    const numCliente = Math.floor(Math.random() * 50) + 1;
    const clienteStr = "C" + String(numCliente).padStart(2, '0');

    // Seleccionar aleatoriamente producto y ciudad
    const productoAleatorio = productosDisponibles[Math.floor(Math.random() * productosDisponibles.length)];
    const ciudadAleatoria = ciudadesDisponibles[Math.floor(Math.random() * ciudadesDisponibles.length)];
    
    // Cantidad aleatoria entre 1 y 5
    const cantidadAleatoria = Math.floor(Math.random() * 5) + 1;

    // Fecha simulada estandarizada
    const dia = String(Math.floor(Math.random() * 28) + 1).padStart(2, '0');
    const fechaStr = `2026-09-${dia}`;

    ventasGeneradas.push({
      id: i,
      fecha: fechaStr,
      cliente: clienteStr,
      producto: productoAleatorio,
      ciudad: ciudadAleatoria,
      cantidad: cantidadAleatoria
    });
  }

  return ventasGeneradas;
}

console.log(generarVentas(3));

module.exports = generarVentas;