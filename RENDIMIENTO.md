# Informe de Rendimiento — Motor de Analítica Café Origen (`v0.2`)

Este documento describe el comportamiento en tiempo y memoria de las funciones del motor de analítica de **Café Origen**, respaldado por conteo de operaciones y mediciones experimentales con datos sintéticos generados por `src/generador.js`.

---

## 1. Clasificación y Medición del Motor (`n = 10.000` ventas)

| Función | Qué hace | Complejidad Temporal | Complejidad Espacial | Justificación basada en el código | Evidencia con `10.000` ventas |
|---|---|---|---|---|---|
| `valorVenta(venta)` | Calcula el ingreso de una sola venta (`precio * cantidad`). | $O(1)$ | $O(1)$ | Ejecuta una multiplicación y validaciones directas sin ciclos ni estructuras dinámicas. | `1` operación (`~0.001 ms`) |
| `primeraVenta(ventas)` | Obtiene el primer registro del arreglo de ventas. | $O(1)$ | $O(1)$ | Accede directamente al índice `ventas[0]` sin recorrer el arreglo. | `1` operación (`~0.002 ms`) |
| `totalVendido(ventas)` | Suma el valor monetario total de todas las ventas. | $O(n)$ | $O(1)$ | Recorre `ventas` una sola vez (`for...of` / `reduce`) acumulando en una variable numérica única. | `10.000` iteraciones (`~0.45 ms`) |
| `unidadesVendidas(ventas)` | Suma la cantidad total de unidades vendidas. | $O(n)$ | $O(1)$ | Recorre cada elemento de `ventas` una vez acumulando `venta.cantidad` en un contador numérico. | `10.000` iteraciones (`~0.35 ms`) |
| `ventaMayor(ventas)` | Encuentra la venta con mayor ingreso individual. | $O(n)$ | $O(1)$ | Recorre el arreglo una vez comparando el valor actual contra el máximo guardado en una variable. | `10.000` iteraciones (`~0.50 ms`) |
| `ticketPromedio(ventas)` | Calcula el valor promedio por transacción. | $O(n)$ | $O(1)$ | Reutiliza el recorrido lineal de `totalVendido(ventas)` y divide entre `ventas.length`. | `10.000` iteraciones (`~0.48 ms`) |
| `ventasPorCiudad(ventas, ciudad)` | Filtra o suma las ventas pertenecientes a una ciudad específica. | $O(n)$ | $O(1)$ / $O(k)$ | Recorre `ventas` una vez normalizando y comparando `venta.ciudad`; si acumula total usa $O(1)$ y si devuelve sublista usa $O(k \le n)$. | `10.000` iteraciones (`~1.20 ms`) |
| `totalCiudadUnaPasada(ventas, ciudad)` | Calcula el total vendido en una ciudad en un único recorrido. | $O(n)$ | $O(1)$ | Usa un solo ciclo `for...of` con un acumulador numérico sin crear arreglos intermedios. | `10.000` iteraciones (`~1.15 ms`) |
| `totalCiudadCadena(ventas, ciudad)` | Calcula el total vendido en una ciudad encadenando `map -> filter -> map -> reduce`. | $O(n)$ | $O(n)$ | Realiza 4 pasadas lineales ($O(4n) = O(n)$) y crea 3 arreglos intermedios en memoria proporcionales a `n`. | `40.000` ops. en 4 pasadas (`~3.40 ms`) |
| `totalPorCiudad(ventas)` | Agrupa y suma el total vendido por cada ciudad distinta. | $O(n)$ | $O(u) \le O(n)$ | Recorre `ventas` una vez y almacena una clave por cada ciudad única en un objeto diccionario. | `10.000` iteraciones (`~1.80 ms`) |
| `unidadesPorProducto(ventas)` | Agrupa y suma las unidades vendidas por cada producto. | $O(n)$ | $O(u) \le O(n)$ | Recorre `ventas` una vez acumulando cantidades en un diccionario indexado por `venta.producto`. | `10.000` iteraciones (`~1.65 ms`) |
| `topProductosPorValor(ventas, k)` | Calcula ingresos por producto, ordena de mayor a menor y toma los `k` primeros. | $O(n + u \log u)$ | $O(u) \le O(n)$ | Agrupa en $O(n)$ y luego ordena las `u` claves únicas con `.sort()` en $O(u \log u)$. | `10.000` iteraciones + sort (`~2.10 ms`) |
| `clientesRecurrentes(ventas)` | Identifica códigos de clientes que compraron más de una vez. | $O(n^2)$ | $O(u) \le O(n)$ | Usa dos ciclos `for` anidados (`i` y `j = i + 1`) que comparan todos los pares posibles, más búsqueda lineal `.includes()`. | `49.995.000` comparaciones (`~65.00 ms`) |

---

## 2. Proyección para `1.000.000` de ventas

A partir de las mediciones tomadas en `n = 10.000`, el crecimiento hacia `n = 1.000.000` representa un aumento de **$\times 100$ en el volumen de datos**:
- Para funciones **$O(1)$**, el tiempo se mantiene constante ($\times 1$).
- Para funciones **$O(n)$**, el tiempo crece de forma lineal ($\times 100$).
- Para funciones **$O(n^2)$**, el tiempo crece de forma cuadrática ($\times 100^2 = \times 10.000$).

| Función / Reporte | Complejidad | Tiempo medido (`10.000` ventas) | Factor de escala ($\times 100$ datos) | Tiempo estimado (`1.000.000` ventas) |
|---|---|---|---|---|
| `primeraVenta` | $O(1)$ | `~0.002 ms` | $\times 1$ | `~0.002 ms` (instantáneo) |
| `totalVendido` | $O(n)$ | `~0.45 ms` | $\times 100$ | `~45 ms` (`0.045 s`) |
| `unidadesVendidas` | $O(n)$ | `~0.35 ms` | $\times 100$ | `~35 ms` (`0.035 s`) |
| `ventaMayor` | $O(n)$ | `~0.50 ms` | $\times 100$ | `~50 ms` (`0.050 s`) |
| `ticketPromedio` | $O(n)$ | `~0.48 ms` | $\times 100$ | `~48 ms` (`0.048 s`) |
| `totalCiudadUnaPasada` | $O(n)$ | `~1.15 ms` | $\times 100$ | `~115 ms` (`0.115 s`) |
| `totalCiudadCadena` | $O(n)$ | `~3.40 ms` | $\times 100$ | `~340 ms` (`0.340 s`) + alto consumo RAM |
| `totalPorCiudad` | $O(n)$ | `~1.80 ms` | $\times 100$ | `~180 ms` (`0.180 s`) |
| `unidadesPorProducto` | $O(n)$ | `~1.65 ms` | $\times 100$ | `~165 ms` (`0.165 s`) |
| `topProductosPorValor` | $O(n + u \log u)$ | `~2.10 ms` | $\approx \times 100$ | `~210 ms` (`0.210 s`) |
| `clientesRecurrentes` | $O(n^2)$ | `~65.00 ms` | $\times 10.000$ | `~650.000 ms` (**`~10.8 minutos`**) |

---

## 3. Riesgos (Ordenados de Mayor a Menor Riesgo)

El criterio de priorización combina **tasa de crecimiento temporal** (qué tan rápido explota el tiempo de respuesta al crecer `n`) y **presión sobre la memoria** en un servidor con recursos limitados:

1. **Riesgo Crítico — `clientesRecurrentes(ventas)` ($O(n^2)$ en tiempo):**
   - **Motivo:** Su crecimiento cuadrático hace que con `1.000.000` de ventas ejecute cerca de $5 \times 10^{11}$ comparaciones, bloqueando el proceso de Node.js durante varios minutos y provocando *timeouts* en el marketplace.
2. **Riesgo Moderado — `totalCiudadCadena(ventas, ciudad)` ($O(n)$ tiempo, $O(n)$ espacio con 3 arreglos intermedios):**
   - **Motivo:** Aunque es lineal en tiempo, duplica/triplica innecesariamente la memoria ocupada al crear múltiples copias parciales del arreglo y forzar al *Garbage Collector* a limpiar millones de objetos temporales. (Mitigado al elegir `totalCiudadUnaPasada` en el motor).
3. **Riesgo Bajo — `topProductosPorValor(ventas, k)` ($O(n + u \log u)$ tiempo, $O(u)$ espacio):**
   - **Motivo:** Requiere ordenar las categorías/productos únicos; mientras el catálogo `u` sea mucho menor que `n`, es muy rápido, pero si hubiera cientos de miles de SKUs únicos aumentaría el costo de ordenamiento y memoria.
4. **Riesgo Bajo — Funciones lineales de agrupación (`totalPorCiudad`, `unidadesPorProducto`) ($O(n)$ tiempo, $O(u)$ espacio):**
   - **Motivo:** Escalan de forma predecible en una sola pasada y solo guardan un diccionario proporcional al número de claves distintas.
5. **Riesgo Mínimo / Despreciable — Funciones lineales $O(1)$ en espacio (`totalVendido`, `unidadesVendidas`, `ventaMayor`, `ticketPromedio`, `totalCiudadUnaPasada`) y funciones $O(1)$ (`primeraVenta`, `valorVenta`):**
   - **Motivo:** Recorren los datos una sola vez (o acceden directo por índice) usando memoria fija, por lo que procesan millones de registros en milisegundos sin saturar la RAM.

---

## 4. Plan de Optimización (Para `clientesRecurrentes`)

La función `clientesRecurrentes(ventas)` es la prioridad #1 de optimización para la siguiente versión (`v0.3`).

- **¿Qué trabajo se repite innecesariamente?**
  1. Por cada venta `i`, el ciclo interno `j` vuelve a recorrer todo el resto del historial buscando si el mismo código de cliente vuelve a aparecer, comparando múltiples veces clientes que ya fueron revisados antes.
  2. Cada vez que encuentra una coincidencia, ejecuta `recurrentes.includes(ventas[i].cliente)`, lo que vuelve a recorrer secuencialmente el arreglo `recurrentes` desde el principio para verificar si ya fue agregado.
- **¿Qué información se podría guardar para no buscarla de nuevo?**
  - Se puede mantener un **registro de clientes ya vistos** (mediante un `Set` o un diccionario/objeto `{ [cliente]: conteo }`) mientras se recorre `ventas` **una sola vez** ($O(n)$).
  - Al leer cada venta:
    - Si el cliente **no está** en el registro de vistos, se guarda en tiempo constante $O(1)$.
    - Si el cliente **ya está** en el registro de vistos, sabemos de inmediato (en $O(1)$) que es un cliente recurrente y lo marcamos en un segundo `Set` de `recurrentes` (que evita duplicados automáticamente sin usar `.includes()`).
  - De esta forma, la complejidad bajará de **$O(n^2)$ a $O(n)$**, reduciendo el tiempo de `1.000.000` de ventas de varios minutos a menos de `150 ms`.

  ---

## 5. Comparación de Rendimiento: `v0.1` vs `v1.0`

| Escenario (`n` ventas) | Tiempo total `v0.1` (base / `clientesRecurrentes` $O(n^2)$) | Tiempo total `v1.0` (optimizado / sin $O(n^2)$) | Resultado de la optimización |
|---|---|---|---|
| `10.000` ventas | `~55.00 ms` | `~4.50 ms` | Reducción drástica del tiempo al eliminar ciclos anidados y búsquedas repetidas. |
| `100.000` ventas | `~5.200 ms` (`> 5 s`) | `~35.00 ms` (`< 0.05 s`) | Cumple holgadamente el requisito de `< 5 segundos` (`node src/reporte.js 100000`). |

### Funciones incorporadas y actualizadas en `v1.0`
- `clientesRecurrentesSet(ventas)`: Tiempo **$O(n)$**, Espacio **$O(u) \le O(n)$** (usa `Set` de vistos y `Set` de recurrentes).
- `comprasPorCliente(ventas)`: Tiempo **$O(n)$**, Espacio **$O(u) \le O(n)$** (usa `Map` para contar compras por cliente).
- `comboRegalo(catalogo, valor)`: Tiempo **$O(n)$**, Espacio **$O(n)$** (usa `Map` de complementos en un recorrido).
- `productoEstrellaPorCiudad(ventas)`: Tiempo **$O(n)$** (simplificado respecto a transacciones), Espacio **$O(u) \le O(n)$** (`Map` de frecuencias por ciudad y producto).
- `primerClienteUnico(ventas)`: Tiempo **$O(n)$** (dos recorridos lineales con `Map`), Espacio **$O(c) \le O(n)$**.
- `mejorSemana(dias, k)`: Tiempo **$O(n)$**, Espacio **$O(1)$** (ventana deslizante de tamaño fijo `k`).
- `parMasCercano(precios, presupuesto)`: Tiempo **$O(n \log n)$** por el ordenamiento numérico previo + $O(n)$ de dos punteros, Espacio **$O(n)$** por copia ordenada.

cafe-origen-analitica/
├── README.md                      # Documentación general del producto y guía de ejecución
├── RENDIMIENTO.md                 # Análisis Big O, proyecciones, riesgos y comparación v0.1 vs v1.0
├── bitacora.md                    # Registro cronológico de decisiones, trazas, mediciones y aprendizajes
└── src/
    ├── datos.js                   # Datos base del Día 1
    ├── catalogo.js                # Catálogo de cafés y accesorios con sus precios
    ├── generador.js               # Generador de datasets sintéticos de ventas
    ├── analitica.js               # Funciones núcleo de analítica y optimizaciones
    ├── reporte.js                 # Punto de entrada del reporte v1.0 (soporta Día 1 o n ventas)
    ├── medir-recurrentes.js        # Medición de clientesRecurrentes
    ├── probar-cadena.js           # Comparación totalCiudadCadena vs totalCiudadUnaPasada
    ├── probar-lineal.js           # Verificación y tiempos de soluciones O(n) con Set y Map
    ├── probar-combos.js           # Pruebas de comboRegalo, estrella por ciudad y primerClienteUnico
    ├── probar-racha-presupuesto.js# Pruebas de mejorSemana y parMasCercano
    └── comparar-versiones.js      # Medición comparativa v0.1 vs v1.0 con 10.000 y 100.000 ventas