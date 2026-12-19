# Bitácora · cafe-origen-analitica

## MiniReto 1 · Primer tueste: el repositorio y los datos

`node src/explorar.js` muestra 12 registros, el primero (id 1), el último (id 12), el producto de la
posición 4 (*Origen Sierra 500 g*, que es el id 5 porque los índices empiezan en 0) y la tabla completa.

### Diccionario de datos

Cada venta es un objeto del arreglo `ventas`.

| Propiedad | Tipo | Significado |
|---|---|---|
| `id` | number (entero) | Identificador único de la venta |
| `fecha` | string `AAAA-MM-DD` | Día de la venta. Es texto, no `Date`: se compara como texto y funciona porque el formato es ISO |
| `cliente` | string | Código del cliente (`C01`…`C08`). Un mismo cliente puede aparecer en varias ventas |
| `producto` | string | Nombre del producto vendido |
| `ciudad` | string | Ciudad de despacho, escrita a mano (puede traer mayúsculas o espacios distintos) |
| `cantidad` | number (entero ≥ 0) | Unidades vendidas en esa venta |
| `precio` | number (pesos) | Precio unitario en el momento de la venta |

Valor de una venta = `cantidad × precio` (no viene en los datos: se calcula).

### Casos borde detectados

| # | Problema | Dónde | Decisión |
|---|---|---|---|
| 1 | Ciudad escrita distinto: `"medellín "` (minúscula y espacio al final) y `"Bogotá "` (espacio al final). En la tabla de Moodle los espacios no se ven, pero el enunciado los menciona | ids 5 y 6 | No se corrigen en `datos.js` (se respeta la exportación). Toda comparación o agrupación por ciudad **normaliza** con `trim()` + `toLowerCase()`, y para mostrar se usa el nombre con mayúscula inicial |
| 2 | Venta con `cantidad: 0` | id 8 (C06, Cali) | Se considera **venta no válida**: aporta $0 al total, no cuenta para el ticket promedio ni para frecuencias de productos |
| 3 | Clientes repetidos: C01 compra 3 veces, C02 y C03 dos veces | ids 1, 4, 11 · 2, 7 · 3, 9 | No es un error, pero significa que **ventas ≠ clientes**: 12 ventas y solo 8 clientes distintos. Cualquier indicador "por cliente" debe agrupar por `cliente` |
| 4 | El mismo producto tiene un solo precio en toda la muestra, pero el precio viaja en cada venta | todas | Se usa siempre el `precio` de la venta (no un catálogo), porque los precios pueden cambiar en el tiempo |
| 5 | Arreglo vacío (por ejemplo, un día sin ventas) | — | Cada función debe definir qué devuelve con `[]` sin fallar (se documenta en el MiniReto 2) |

## MiniReto 2 · Los números del día: recorrer, filtrar y acumular

### Plan en pseudocódigo (antes de programar)

```
valorVenta(venta):            devolver venta.cantidad * venta.precio

totalVendido(ventas):         [acumulador]
  total ← 0
  para cada venta en ventas: total ← total + valorVenta(venta)
  devolver total

unidadesVendidas(ventas):     [acumulador]
  unidades ← 0
  para cada venta: unidades ← unidades + venta.cantidad
  devolver unidades

ventaMayor(ventas):           [máximo]
  mayor ← nulo                       (no hay "mayor" hasta ver la primera venta)
  para cada venta:
    si mayor es nulo o valorVenta(venta) > valorVenta(mayor): mayor ← venta
  devolver mayor                     (el registro completo, o nulo si no hay ventas)

ticketPromedio(ventas):       [acumulador + contador con condición]
  total ← 0 ; validas ← 0
  para cada venta:
    si venta.cantidad > 0: total ← total + valorVenta(venta) ; validas ← validas + 1
  si validas = 0: devolver 0         (evita 0/0 = NaN)
  devolver total / validas

ventasPorCiudad(ventas, ciudad):   [acumulador con filtro]
  buscada ← normalizar(ciudad)       (trim + minúsculas)
  total ← 0
  para cada venta:
    si normalizar(venta.ciudad) = buscada: total ← total + valorVenta(venta)
  devolver total
```

### Decisiones con el arreglo vacío

| Función | `[]` devuelve | Por qué |
|---|---|---|
| `totalVendido` | `0` | No se vendió nada |
| `unidadesVendidas` | `0` | No salió ninguna unidad |
| `ventaMayor` | `null` | No existe un registro que devolver; inventar uno sería engañoso |
| `ticketPromedio` | `0` | Dividir entre 0 ventas daría `NaN`; se devuelve 0 y el reporte lo muestra como "sin ventas" |
| `ventasPorCiudad` | `0` | No hay ventas en ninguna ciudad |

### Traza 1 · `ventasPorCiudad(ventas, "Medellín")`

buscada = "medellín"

| id | ciudad | normalizada | ¿coincide? | valor | total |
|---|---|---|---|---|---|
| 1 | Medellín | medellín | sí | 84.000 | 84.000 |
| 2 | Bogotá | bogotá | no | — | 84.000 |
| 3 | Cali | cali | no | — | 84.000 |
| 4 | Medellín | medellín | sí | 42.000 | 126.000 |
| 5 | "medellín " | medellín | **sí** | 135.000 | 261.000 |
| 6–10 | … | … | no | — | 261.000 |
| 11 | Medellín | medellín | sí | 95.000 | **356.000** |
| 12 | Bogotá | bogotá | no | — | 356.000 |

Programa: `356000` ✅ (incluye la venta escrita "medellín ").

### Traza 2 · `ventaMayor(ventas)`

| id | valor | mayor hasta ahora |
|---|---|---|
| 1 | 84.000 | id 1 (84.000) |
| 2 | 26.000 | id 1 |
| 3 | 95.000 | id 3 (95.000) |
| 4 | 42.000 | id 3 |
| 5 | 135.000 | id 5 (135.000) |
| 6 | 52.000 | id 5 |
| 7 | 120.000 | id 5 |
| 8 | 0 | id 5 |
| 9 | 90.000 | id 5 |
| 10 | 168.000 | **id 10 (168.000)** |
| 11 | 95.000 | id 10 |
| 12 | 78.000 | id 10 |

Programa: registro id 10 ✅.

### Resultados con la muestra

- `totalVendido` = **$985.000** · `unidadesVendidas` = **21** · `ventaMayor` = id 10 ($168.000)
- `ticketPromedio` = 985.000 / 11 ventas válidas = **$89.545,45**
- Pruebas con muestra completa, un elemento y arreglo vacío: `node pruebas/indicadores.js`.
- No se usan `map`, `filter` ni `reduce`: solo `for...of`.

## MiniReto 3 · Del ciclo al método: rankings y agrupaciones

### Las cinco preguntas aplicadas a cada función

| Función | ¿Qué recorro? | ¿Qué filtro? | ¿Qué transformo? | ¿Qué acumulo? | ¿Cómo agrupo? |
|---|---|---|---|---|---|
| `totalVendidoM` | todas las ventas | nada | cada venta → su valor (`map(valorVenta)`) | suma de valores (`reduce`, inicia en 0) | no agrupa |
| `unidadesVendidasM` | todas las ventas | nada | cada venta → `cantidad` | suma de cantidades (`reduce`, inicia en 0) | no agrupa |
| `ventasPorCiudadM` | todas las ventas | las de la ciudad pedida, normalizada (`filter`) | cada venta → su valor | suma (`reduce`, 0) | no agrupa |
| `totalPorCiudad` | todas las ventas | nada | ciudad → nombre normalizado ("medellín " → "Medellín") | suma de valores por ciudad | objeto diccionario: clave = ciudad normalizada |
| `unidadesPorProducto` | todas las ventas | nada | cada venta → `cantidad` | suma de unidades por producto | diccionario: clave = producto |
| `topProductosPorValor` | el diccionario producto → valor (`Object.entries`) | solo los k primeros (`slice(0, k)`) | par `[producto, valor]` → `{ producto, valor }` | valor por producto | diccionario por producto, luego se ordena una **copia** de mayor a menor |

### Verificación ciclo vs. método (`node src/verificar.js`)

Todos los pares (total, unidades, venta mayor, ticket, arreglo vacío y ventas por ciudad para las 4
ciudades + una escrita con espacios + una inexistente) muestran **OK**.

### Resultados

- `totalPorCiudad` → `{ Medellín: 356.000, Bogotá: 276.000, Cali: 185.000, Pereira: 168.000 }` — 4 ciudades,
  sin "Bogotá" duplicada gracias a `nombreCiudad` (trim + minúsculas + mayúscula inicial).
- `unidadesPorProducto` → Huila 500 g: 7 · Nariño 250 g: 6 · Sierra 500 g: 5 · Prensa: 2 · Molino: 1.
- `topProductosPorValor(ventas, 3)` → Huila 500 g $294.000 · Sierra 500 g $225.000 · Prensa francesa $190.000.

### ¿Por qué no se modifica `ventas`?

`sort` ordena **en el mismo arreglo**. Por eso nunca se ordena `ventas`: se ordena el arreglo nuevo que
crean `Object.entries(...).map(...)`. `map`, `filter` y `reduce` no modifican el arreglo original.
`pruebas/agrupaciones.js` verifica que el orden de los ids sigue siendo 1…12 después de llamar a todo.
