# Informe de rendimiento · Motor de analítica Café Origen v1.0

Documento técnico para el marketplace. Todas las cifras salen de mediciones reales hechas con el
generador de datos (`src/generador.js`) en Node 22. Para reproducirlas:

```bash
node src/rendimiento.js          # tiempo por función con 10.000 ventas + proyección a 1.000.000
node src/medir.js                # operaciones contadas (MiniReto 5)
node src/medirRecurrentes.js     # tiempos de clientes recurrentes duplicando n (MiniReto 6)
node src/medirOptimizacion.js    # original vs. Set y Map (MiniReto 9)
node src/compararVersiones.js    # reporte v0.1 vs. v1.0 (MiniReto 12)
```

Los tiempos varían un poco entre ejecuciones y equipos; lo importante es el orden de magnitud y cómo crecen.

## Clasificación de las funciones

n = número de ventas. c, p = número de ciudades / productos distintos (en el peor caso, n).

| Función | Qué hace | Tiempo | Espacio | Justificación (código) | Medido con 10.000 ventas |
|---|---|---|---|---|---|
| `valorVenta` | cantidad × precio de una venta | O(1) | O(1) | una multiplicación | — |
| `totalVendido` | suma el valor de todas las ventas | O(n) | O(1) | un `for...of`, un acumulador | 0,17 ms (10.000 operaciones) |
| `unidadesVendidas` | suma las cantidades | O(n) | O(1) | un `for...of`, un acumulador | 0,04 ms |
| `ventaMayor` | registro con mayor valor | O(n) | O(1) | un recorrido con una comparación por venta | 0,17 ms (20.000 operaciones) |
| `ticketPromedio` | promedio por venta válida | O(n) | O(1) | un recorrido con contador y acumulador | 0,19 ms |
| `ventasPorCiudad` | total de una ciudad (normalizada) | O(n) | O(1) | un recorrido; `trim`/`toLowerCase` sobre textos cortos | 0,28 ms |
| `totalVendidoM` | igual que `totalVendido` con `map` + `reduce` | O(n) | O(n) | `map` crea un arreglo de n valores | 0,13 ms |
| `unidadesVendidasM` | igual con `reduce` | O(n) | O(1) | `reduce` sin arreglo intermedio | 0,06 ms |
| `ventasPorCiudadM` | igual con `filter` + `reduce` | O(n) | O(n) | `filter` crea un arreglo de hasta n ventas | 0,37 ms |
| `ventaMayorM`, `ticketPromedioM` | versiones con métodos | O(n) | O(1) / O(n) | `reduce` directo / `filter` de válidas | — |
| `totalPorCiudad` | total por cada ciudad | O(n) | O(c) | un recorrido; acceso a clave del objeto O(1) promedio | 1,57 ms (20.000 operaciones) |
| `unidadesPorProducto` | unidades por producto | O(n) | O(p) | un recorrido con diccionario | 0,28 ms |
| `topProductosPorValor` | k productos que más dinero generan | O(n + p log p) → O(n) con p pequeño | O(p) | recorrido para agrupar + `sort` de las p entradas | 0,28 ms |
| `ventasDelDia` | ventas de una fecha | O(n) | O(n) | `filter` | 0,09 ms |
| `resumenGeneral` | resumen para el reporte | O(n) | O(n) | varias funciones O(n) seguidas + `filter` | — |
| `clientesRecurrentes` | clientes con más de una compra | **O(n²)** (peor caso aún mayor por `includes`) | O(n) | dos ciclos anidados: n(n−1)/2 comparaciones, más `includes` sobre `recurrentes` | **228 ms** |
| `totalCiudadCadena` | total de una ciudad con map/filter/map/reduce | O(n) | O(n) | 4 recorridos (O(4n) = O(n)), 3 arreglos intermedios | 0,76 ms |
| `totalCiudadUnaPasada` (`totalCiudad`) | total de una ciudad en un recorrido | O(n) | O(1) | un `for...of` sin arreglos nuevos | 0,29 ms |
| `clientesRecurrentesSet` | clientes con más de una compra | **O(n)** | O(n) | un recorrido; `Set.has`/`add` en O(1) | 2,7 ms |
| `comprasPorCliente` | compras por cliente | O(n) | O(n) | un recorrido; `Map.get`/`set` en O(1) | — |
| `clientesRecurrentesMap` | recurrentes a partir del Map | **O(n)** | O(n) | conteo O(n) + recorrido del Map (≤ n entradas) | 3,9 ms |
| `productoEstrellaPorCiudad` | producto más frecuente de cada ciudad | O(n) | O(c · p) ≤ O(n) | conteo de frecuencias con Map de Maps | — |
| `primerClienteUnico` | primer cliente con una sola compra | O(n) | O(n) | dos recorridos + Map | — |
| `comboRegaloBruto` | par de productos que suman un valor | O(m²) | O(1) | todos los pares del catálogo (m productos) | — |
| `comboRegalo` | igual con patrón del complemento | O(m) | O(m) | un recorrido; Map precio → producto | — |
| `mejorSemanaBruta` | mejor bloque de k días | O(n · k) | O(1) | suma cada ventana desde cero | ≈ 3 ms (100.000 días, k = 7) |
| `mejorSemana` | igual con ventana deslizante | O(n) | O(1) | entra un día y sale otro en cada paso | ≈ 1,5 ms (100.000 días) |
| `parMasCercano` | par más caro que cabe en el presupuesto | O(m log m) | O(m) | ordenar una copia + dos punteros O(m) | — |

## Proyección para 1.000.000 de ventas

Regla: las funciones O(n) se multiplican por 1.000.000 / 10.000 = **100**; las O(n²) por 100² = **10.000**.

| Reporte / función | Medido (10.000) | Proyección (1.000.000) |
|---|---|---|
| Indicadores básicos (total, unidades, mayor, ticket) | 0,04 – 0,19 ms c/u | 4 – 19 ms c/u |
| Ventas de una ciudad (`totalCiudad`) | 0,29 ms | ≈ 29 ms |
| `totalCiudadCadena` | 0,76 ms | ≈ 76 ms (y un millón de objetos temporales) |
| Total por ciudad | 1,57 ms | ≈ 157 ms |
| Unidades por producto / top 3 | 0,28 ms | ≈ 28 ms |
| Reporte v0.1 completo (las 4 secciones) | ≈ 4 ms | ≈ 0,4 s |
| **Clientes recurrentes** | 228 ms | 228 ms × 10.000 ≈ 2.280 s ≈ **38 min** desde 10.000; ≈ **1,3 h** proyectando desde la medición de 16.000 (1,18 s) |

La proyección de clientes recurrentes cambia según el punto de partida porque su costo real crece algo más
rápido que n² (el `includes` interno revisa una lista que también crece). Se toma la estimación más
conservadora: **más de una hora** con un millón de ventas. Con 100.000 ventas se midió: **48,9 s**.

## Riesgos (de mayor a menor cuando crecen los datos)

Criterio: primero el **orden de crecimiento** (cuadrático antes que lineal); entre funciones del mismo orden,
el **tiempo medido** y la **memoria adicional** que exigen.

1. **`clientesRecurrentes`** — O(n²) con costo oculto de `includes`. Ya incumple el requisito del marketplace
   (menos de 1 s con 100.000 ventas): tarda casi un minuto. Riesgo crítico.
2. **`totalCiudadCadena`** — lineal pero crea 3 arreglos intermedios (O(n) de memoria) y es ≈3 veces más lenta
   que la versión de una pasada. Riesgo de memoria en un servidor limitado. (Ya se reemplazó por `totalCiudadUnaPasada`.)
3. **`totalPorCiudad`, `topProductosPorValor`, `unidadesPorProducto`** — lineales; su memoria depende de cuántas
   ciudades/productos distintos haya (pocos en la práctica). `totalPorCiudad` es la más lenta de este grupo por
   normalizar cada nombre.
4. **Versiones con `filter`/`map` (`...M`, `ventasDelDia`, `resumenGeneral`)** — lineales con memoria O(n).
5. **Indicadores con ciclos** (`totalVendido`, `ventaMayor`, `ticketPromedio`, `ventasPorCiudad`, `totalCiudad`) —
   lineales y memoria O(1). Riesgo bajo.
6. **`valorVenta`, `primeraVenta`** — O(1). Sin riesgo.

## Plan de optimización (función de mayor riesgo: `clientesRecurrentes`)

- **¿Qué trabajo se repite?** Para cada venta se vuelve a recorrer todo el resto del arreglo preguntando lo
  mismo: "¿este cliente aparece otra vez?". Además, `recurrentes.includes` vuelve a recorrer la lista de
  recurrentes cada vez que hay una coincidencia. La misma pregunta se responde miles de veces desde cero.
- **¿Qué información se podría guardar?** Los clientes **ya vistos**. Si se anotan en una estructura donde
  preguntar "¿ya lo vi?" cuesta O(1) —un `Set` o un `Map`—, basta un solo recorrido: si el cliente ya estaba,
  es recurrente; si no, se anota. Para no repetir recurrentes, otro `Set`.
- **Costo esperado:** tiempo O(n) en lugar de O(n²); memoria adicional O(n) (un registro por cliente distinto).
  Con 100.000 ventas debería pasar de ~49 s a unos pocos milisegundos.
- Se implementa en el MiniReto 9.

## Comparación v0.1 vs. v1.0 (MiniReto 12)

`node src/compararVersiones.js` — tiempo de construir todo el reporte (sin contar la impresión):

| n | v0.1 (4 secciones) | v0.2 con clientes recurrentes O(n²) | v1.0 (9 secciones, optimizado) |
|---|---|---|---|
| 10.000 | ≈ 23–33 ms | ≈ 315 ms | ≈ 14–16 ms |
| 100.000 | ≈ 52 ms | ≈ 49.000 ms (medido en el MiniReto 6) | ≈ 120–133 ms |

- La v1.0 tiene **más del doble de secciones** que la v0.1 y aun así tarda del mismo orden: todas sus funciones son O(n) u O(m log m) sobre el catálogo.
- Frente al reporte con clientes recurrentes sin optimizar, la v1.0 es ≈ **20 veces** más rápida con 10.000 ventas y ≈ **370 veces** con 100.000 (49 s → 0,13 s).
- En 10.000 la v0.1 aparece más lenta que la v1.0 porque se ejecuta primero y paga el calentamiento del motor de JavaScript.
- `node src/reporte.js 100000` (generar datos + reporte + imprimir) tarda ≈ 0,3 s en total, muy por debajo del límite de 5 s.
- **Ninguna función del reporte final es O(n²)**: la única cuadrática (`clientesRecurrentes`) se reemplazó por `clientesRecurrentesSet`.

## Revisión de un compañero

Ver la sección "MiniReto 8" de `bitacora.md`.
