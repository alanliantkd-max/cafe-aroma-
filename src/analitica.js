function limpiarTexto(texto) {
  if (typeof texto !== 'string') return '';
  return texto.normalize('NFC').trim().replace(/\s+/g, ' ');
}

function claveTexto(texto) {
  return limpiarTexto(texto)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function tieneTildes(texto) {
  return /[\u0300-\u036f]/.test(limpiarTexto(texto).normalize('NFD'));
}

function formatearNombreLugar(texto) {
  const conectores = ['de', 'del', 'la', 'las', 'los', 'y', 'e'];
  const limpio = limpiarTexto(texto).toLowerCase();
  if (limpio === '') return '';

  const palabras = [];
  let posicion = 0;
  for (const palabra of limpio.split(' ')) {
    const esConector = posicion > 0 && conectores.includes(palabra);
    palabras.push(esConector ? palabra : palabra.charAt(0).toUpperCase() + palabra.slice(1));
    posicion++;
  }
  return palabras.join(' ');
}

function cantidadDe(venta) {
  if (!venta) return 0;
  const cantidad = Number(venta.cantidad);
  return Number.isFinite(cantidad) ? cantidad : 0;
}

function precioDe(venta) {
  if (!venta) return 0;
  const precio = Number(venta.precio);
  return Number.isFinite(precio) ? precio : 0;
}

function valorVenta(venta) {
  return cantidadDe(venta) * precioDe(venta);
}

function esVentaValida(venta) {
  return cantidadDe(venta) > 0;
}

function contarVentasValidas(ventas) {
  let validas = 0;
  for (const venta of ventas) {
    if (esVentaValida(venta)) validas++;
  }
  return validas;
}

function totalVendido(ventas) {
  let total = 0;
  for (const venta of ventas) {
    total += valorVenta(venta);
  }
  return total;
}

function unidadesVendidas(ventas) {
  let unidades = 0;
  for (const venta of ventas) {
    unidades += cantidadDe(venta);
  }
  return unidades;
}

function ventaMayor(ventas) {
  let mayor = null;
  let valorMayor = 0;
  for (const venta of ventas) {
    if (!esVentaValida(venta)) continue;
    const valor = valorVenta(venta);
    if (mayor === null || valor > valorMayor) {
      mayor = venta;
      valorMayor = valor;
    }
  }
  return mayor;
}

function ticketPromedio(ventas) {
  let total = 0;
  let validas = 0;
  for (const venta of ventas) {
    if (!esVentaValida(venta)) continue;
    total += valorVenta(venta);
    validas++;
  }
  if (validas === 0) return 0;
  return total / validas;
}

function ventasPorCiudad(ventas, ciudad) {
  const buscada = claveTexto(ciudad);
  if (buscada === '') return 0;

  let total = 0;
  for (const venta of ventas) {
    if (venta && claveTexto(venta.ciudad) === buscada) {
      total += valorVenta(venta);
    }
  }
  return total;
}

function totalVendidoM(ventas) {
  return ventas.reduce((total, venta) => total + valorVenta(venta), 0);
}

function unidadesVendidasM(ventas) {
  return ventas.reduce((unidades, venta) => unidades + cantidadDe(venta), 0);
}

function ventasPorCiudadM(ventas, ciudad) {
  const buscada = claveTexto(ciudad);
  if (buscada === '') return 0;

  return ventas
    .filter((venta) => Boolean(venta) && claveTexto(venta.ciudad) === buscada)
    .map((venta) => valorVenta(venta))
    .reduce((total, valor) => total + valor, 0);
}

function totalPorCiudad(ventas) {
  const grupos = ventas.reduce((acumulado, venta) => {
    if (!venta) return acumulado;
    const clave = claveTexto(venta.ciudad);
    const nombre = clave === '' ? 'Sin ciudad' : formatearNombreLugar(venta.ciudad);

    if (!acumulado[clave]) {
      acumulado[clave] = { nombre, total: 0 };
    } else if (!tieneTildes(acumulado[clave].nombre) && tieneTildes(nombre)) {
      acumulado[clave].nombre = nombre;
    }
    acumulado[clave].total += valorVenta(venta);
    return acumulado;
  }, {});

  return Object.fromEntries(Object.entries(grupos).map(([, grupo]) => [grupo.nombre, grupo.total]));
}

function agruparPorProducto(ventas) {
  return ventas.reduce((grupos, venta) => {
    if (!venta) return grupos;
    const clave = claveTexto(venta.producto);
    if (!grupos[clave]) {
      grupos[clave] = {
        producto: limpiarTexto(venta.producto) || 'Sin producto',
        unidades: 0,
        valor: 0,
      };
    }
    grupos[clave].unidades += cantidadDe(venta);
    grupos[clave].valor += valorVenta(venta);
    return grupos;
  }, {});
}

function unidadesPorProducto(ventas) {
  return Object.fromEntries(
    Object.entries(agruparPorProducto(ventas)).map(([, grupo]) => [grupo.producto, grupo.unidades])
  );
}

function topProductosPorValor(ventas, k = 3) {
  const limite = Number(k);
  if (!Number.isInteger(limite) || limite <= 0) return [];

  return Object.entries(agruparPorProducto(ventas))
    .map(([, grupo]) => ({ ...grupo }))
    .sort((a, b) => b.valor - a.valor || a.producto.localeCompare(b.producto, 'es'))
    .slice(0, limite);
}

function ventasOrdenadasPorValor(ventas) {
  return [...ventas].sort((a, b) => valorVenta(b) - valorVenta(a));
}

function esFechaValida(fecha) {
  const texto = limpiarTexto(fecha);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(texto)) return false;
  const fechaReal = new Date(`${texto}T00:00:00Z`);
  return !Number.isNaN(fechaReal.getTime()) && fechaReal.toISOString().slice(0, 10) === texto;
}

function ventasDelDia(ventas, fecha) {
  const buscada = limpiarTexto(fecha);
  const delDia = ventas.filter((venta) => Boolean(venta) && limpiarTexto(venta.fecha) === buscada);
  const validas = contarVentasValidas(delDia);

  return {
    fecha: buscada,
    fechaValida: esFechaValida(buscada),
    registros: delDia.length,
    ventasValidas: validas,
    unidades: unidadesVendidas(delDia),
    total: totalVendido(delDia),
    ticketPromedio: ticketPromedio(delDia),
    ventaMayor: ventaMayor(delDia),
    hayVentas: validas > 0,
  };
}

  /**
 * Función constante O(1): Devuelve siempre el primer elemento sin importar el tamaño.
 */
function primeraVenta(listaVentas, contador = { operaciones: 0 }) {
  contador.operaciones++; // 1 sola operación de acceso directo por índice
  if (!listaVentas || listaVentas.length === 0) return null;
  return listaVentas[0];
}

/**
 * Versión instrumentada de totalVendido para medir O(n).
 */
function totalVendidoMedido(listaVentas, contador = { operaciones: 0 }) {
  let acumuladorTotal = 0;

  for (const venta of listaVentas) {
    contador.operaciones++; // Cuenta cada vuelta del ciclo
    if (venta && typeof venta.cantidad === 'number' && venta.cantidad > 0) {
      acumuladorTotal += (venta.cantidad * 20000); // Precio base de prueba
    }
  }

  return acumuladorTotal;
}

/**
 * Versión instrumentada de ventaMayor para medir O(n).
 */
function ventaMayorMedida(listaVentas, contador = { operaciones: 0 }) {
  if (!listaVentas || listaVentas.length === 0) return null;

  let mayorRegistro = listaVentas[0];
  let valorMaximo = mayorRegistro.cantidad;

  for (const venta of listaVentas) {
    contador.operaciones++; // Cuenta cada iteración del ciclo
    const valorActual = venta.cantidad;
    
    if (valorActual > valorMaximo) {
      contador.operaciones++; // Cuenta la comparación interna cuando se cumple
      valorMaximo = valorActual;
      mayorRegistro = venta;
    }
  }

  return mayorRegistro;

}

  /**
 * Devuelve un arreglo con los códigos de clientes que aparecen más de una vez
 * en el historial de ventas (ciclos anidados + includes).
 */
function clientesRecurrentes(ventas) {
  const recurrentes = [];

  for (let i = 0; i < ventas.length; i++) {
    for (let j = i + 1; j < ventas.length; j++) {
      if (ventas[i].cliente === ventas[j].cliente && !recurrentes.includes(ventas[i].cliente)) {
        recurrentes.push(ventas[i].cliente);
      }
    }
  }

  return recurrentes;

  
}

/**
 * Versión optimizada en tiempo lineal O(n) usando dos Set:
 * - vistos: registra clientes ya encontrados (búsqueda y adición en O(1)).
 * - recurrentes: guarda clientes que aparecen más de una vez sin duplicados.
 */
function clientesRecurrentesSet(ventas) {
  if (!Array.isArray(ventas) || ventas.length === 0) return [];

  const vistos = new Set();
  const recurrentes = new Set();

  for (const venta of ventas) {
    if (!venta || !venta.cliente) continue;

    const cliente = venta.cliente;
    if (vistos.has(cliente)) {
      recurrentes.add(cliente);
    } else {
      vistos.add(cliente);
    }
  }

  return Array.from(recurrentes);
}

/**
 * Versión encadenada: normaliza ciudad con map, filtra con filter,
 * calcula el valor con map y acumula con reduce.
 */
function totalCiudadCadena(ventas, ciudadBuscada) {
  if (!Array.isArray(ventas) || !ciudadBuscada) return 0;

  const objetivo = ciudadBuscada.trim().toLowerCase();

  return ventas
    .map((venta) => ({
      ...venta,
      ciudadNormalizada: venta && venta.ciudad ? venta.ciudad.trim().toLowerCase() : ""
    }))
    .filter((venta) => venta.ciudadNormalizada === objetivo)
    .map((venta) => valorVenta(venta))
    .reduce((acumulador, monto) => acumulador + monto, 0);
}

/**
 * Versión de una sola pasada: recorre una vez con for...of sin crear arreglos intermedios.
 */
function totalCiudadUnaPasada(ventas, ciudadBuscada) {
  if (!Array.isArray(ventas) || !ciudadBuscada) return 0;

  const objetivo = ciudadBuscada.trim().toLowerCase();
  let total = 0;

  for (const venta of ventas) {
    if (!venta || !venta.ciudad) continue;

    const ciudadNormalizada = venta.ciudad.trim().toLowerCase();
    if (ciudadNormalizada === objetivo) {
      total += valorVenta(venta);
    }
  }

  return total;
}

/**
 * Construye un Map con el número de compras por cliente en tiempo lineal O(n).
 */
function comprasPorCliente(ventas) {
  const conteoClientes = new Map();
  if (!Array.isArray(ventas) || ventas.length === 0) return conteoClientes;

  for (const venta of ventas) {
    if (!venta || !venta.cliente) continue;

    const cliente = venta.cliente;
    const actual = conteoClientes.has(cliente) ? conteoClientes.get(cliente) : 0;
    conteoClientes.set(cliente, actual + 1);
  }

  return conteoClientes;
}

/**
 * Obtiene los clientes recurrentes (compras > 1) a partir del Map de comprasPorCliente.
 */
function recurrentesDesdeMap(ventas) {
  const mapaCompras = comprasPorCliente(ventas);
  const recurrentes = [];

  for (const [cliente, cantidadCompras] of mapaCompras.entries()) {
    if (cantidadCompras > 1) {
      recurrentes.push(cliente);
    }
  }

  return recurrentes;
}

/**
 * Fuerza bruta O(n^2): prueba todos los pares de productos distintos.
 */
function comboRegaloFuerzaBruta(catalogo, valor) {
  if (!Array.isArray(catalogo) || typeof valor !== "number") return null;

  for (let i = 0; i < catalogo.length; i++) {
    for (let j = i + 1; j < catalogo.length; j++) {
      const a = catalogo[i];
      const b = catalogo[j];
      if (a.producto !== b.producto && a.precio + b.precio === valor) {
        return [a, b];
      }
    }
  }

  return null;
}

/**
 * Versión optimizada O(n) con Map: recorre el catálogo una sola vez,
 * consulta si ya vio el complemento (valor - precio) y guarda el precio actual.
 */
function comboRegalo(catalogo, valor) {
  if (!Array.isArray(catalogo) || typeof valor !== "number") return null;

  const vistosPorPrecio = new Map();

  for (const item of catalogo) {
    if (!item || typeof item.precio !== "number") continue;

    const complemento = valor - item.precio;

    if (vistosPorPrecio.has(complemento)) {
      const previo = vistosPorPrecio.get(complemento);
      if (previo.producto !== item.producto) {
        return [previo, item];
      }
    }

    if (!vistosPorPrecio.has(item.precio)) {
      vistosPorPrecio.set(item.precio, item);
    }
  }

  return null;
}

/**
 * Devuelve un objeto { [ciudad]: productoEstrella } con el producto que más veces
 * aparece en las ventas de cada ciudad.
 * Regla de desempate: ante empate en frecuencia, se conserva el que apareció primero.
 */
function productoEstrellaPorCiudad(ventas) {
  const resultado = {};
  if (!Array.isArray(ventas) || ventas.length === 0) return resultado;

  const conteoPorCiudad = new Map();

  for (const venta of ventas) {
    if (!venta || !venta.ciudad || !venta.producto) continue;

    const ciudad = venta.ciudad.trim();
    const producto = venta.producto.trim();

    if (!conteoPorCiudad.has(ciudad)) {
      conteoPorCiudad.set(ciudad, new Map());
    }

    const frecuenciasProducto = conteoPorCiudad.get(ciudad);
    const actual = frecuenciasProducto.has(producto) ? frecuenciasProducto.get(producto) : 0;
    frecuenciasProducto.set(producto, actual + 1);
  }

  for (const [ciudad, frecuenciasProducto] of conteoPorCiudad.entries()) {
    let estrella = null;
    let maxFrecuencia = 0;

    for (const [producto, freq] of frecuenciasProducto.entries()) {
      if (freq > maxFrecuencia) {
        maxFrecuencia = freq;
        estrella = producto;
      }
    }

    resultado[ciudad] = estrella;
  }

  return resultado;
}

/**
 * Devuelve el primer cliente (en el orden de ventas) que aparece una sola vez
 * en todo el historial usando un Map y dos recorridos lineales O(n).
 */
function primerClienteUnico(ventas) {
  if (!Array.isArray(ventas) || ventas.length === 0) return null;

  const frecuencias = new Map();

  // Primer recorrido: contar cuántas veces aparece cada cliente
  for (const venta of ventas) {
    if (!venta || !venta.cliente) continue;
    const cliente = venta.cliente;
    frecuencias.set(cliente, (frecuencias.get(cliente) || 0) + 1);
  }

  // Segundo recorrido: devolver el primero en el orden original con frecuencia === 1
  for (const venta of ventas) {
    if (!venta || !venta.cliente) continue;
    if (frecuencias.get(venta.cliente) === 1) {
      return venta.cliente;
    }
  }

  return null;
}

/**
 * Fuerza bruta O(n * k): calcula la suma de cada ventana de k días desde cero.
 */
function mejorSemanaBruta(dias, k) {
  if (!Array.isArray(dias) || typeof k !== "number" || k <= 0 || k > dias.length) {
    return null;
  }

  let mejorTotal = -Infinity;
  let mejorInicio = 0;

  for (let i = 0; i <= dias.length - k; i++) {
    let sumaActual = 0;
    for (let j = i; j < i + k; j++) {
      sumaActual += dias[j];
    }
    if (sumaActual > mejorTotal) {
      mejorTotal = sumaActual;
      mejorInicio = i;
    }
  }

  return {
    total: mejorTotal,
    inicioIndice: mejorInicio,
    diaInicio: mejorInicio + 1
  };
}

/**
 * Ventana deslizante O(n): calcula la primera ventana de k días y luego
 * desliza sumando el día que entra y restando el día que sale.
 */
function mejorSemana(dias, k) {
  if (!Array.isArray(dias) || typeof k !== "number" || k <= 0 || k > dias.length) {
    return null;
  }

  let sumaVentana = 0;
  for (let i = 0; i < k; i++) {
    sumaVentana += dias[i];
  }

  let mejorTotal = sumaVentana;
  let mejorInicio = 0;

  for (let i = k; i < dias.length; i++) {
    sumaVentana = sumaVentana + dias[i] - dias[i - k];
    if (sumaVentana > mejorTotal) {
      mejorTotal = sumaVentana;
      mejorInicio = i - k + 1;
    }
  }

  return {
    total: mejorTotal,
    inicioIndice: mejorInicio,
    diaInicio: mejorInicio + 1
  };
}

/**
 * Dos punteros sobre precios ordenados de menor a mayor:
 * devuelve un objeto { par: [menor, mayor], suma } con la mayor suma <= presupuesto,
 * o null si no existe ningún par válido.
 */
function parMasCercano(precios, presupuesto) {
  if (!Array.isArray(precios) || precios.length < 2 || typeof presupuesto !== "number") {
    return null;
  }

  const ordenados = [...precios].sort((a, b) => a - b);
  let izq = 0;
  let der = ordenados.length - 1;
  let mejorPar = null;
  let mejorSuma = -Infinity;

  while (izq < der) {
    const suma = ordenados[izq] + ordenados[der];

    if (suma <= presupuesto) {
      if (suma > mejorSuma) {
        mejorSuma = suma;
        mejorPar = [ordenados[izq], ordenados[der]];
      }
      izq++;
    } else {
      der--;
    }
  }

  if (!mejorPar) return null;

  return {
    par: mejorPar,
    suma: mejorSuma
  };
}

module.exports = {
  limpiarTexto,
  claveTexto,
  tieneTildes,
  formatearNombreLugar,
  cantidadDe,
  precioDe,
  esVentaValida,
  contarVentasValidas,
  valorVenta,
  totalVendido,
  unidadesVendidas,
  ventaMayor,
  ticketPromedio,
  ventasPorCiudad,
  totalVendidoM,
  unidadesVendidasM,
  ventasPorCiudadM,
  totalPorCiudad,
  unidadesPorProducto,
  topProductosPorValor,
  ventasOrdenadasPorValor,
  esFechaValida,
  ventasDelDia,
  primeraVenta,
  totalVendidoMedido,
  ventaMayorMedida,
  clientesRecurrentes,
  clientesRecurrentesSet,
  totalCiudadCadena,
  totalCiudadUnaPasada,
  comprasPorCliente,
  recurrentesDesdeMap,
  comboRegaloFuerzaBruta,
  comboRegalo,
  productoEstrellaPorCiudad,
  primerClienteUnico,
  mejorSemanaBruta,
  mejorSemana,
  parMasCercano,

};
