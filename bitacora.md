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

## MiniReto 4 · Analítica v0.1: el primer reporte

`node src/reporte.js` muestra cuatro secciones (resumen general, ventas por ciudad, unidades por producto
y top 3 por valor) con pesos en formato `es-CO`, más el resumen de un día con ventas (2026-09-03:
$187.000 en 2 ventas) y de un día sin ventas (2026-09-07: mensaje "Sin ventas registradas", total $0).

### Registro de depuración

Los dos errores se reproducen con las versiones preliminares de la función en `pruebas/depuracion.js`
y se comprueba que el motor no los tiene.

**Error 1 · "Bogotá aparecía dos veces"**

| Paso | Detalle |
|---|---|
| Síntoma | En "ventas por ciudad" aparecen dos filas de Bogotá (y también "Medellín" y "medellín ") |
| Entrada que lo produce | La muestra completa: la venta id 6 tiene `"Bogotá "` (espacio al final) y la id 5 `"medellín "` |
| Hipótesis | La agrupación usa `venta.ciudad` tal cual como clave del objeto; para JavaScript `"Bogotá"` y `"Bogotá "` son claves distintas |
| Prueba realizada | Imprimir las claves con `JSON.stringify`, que muestra las comillas y deja ver el espacio: `"Medellín", "Bogotá", "Cali", "medellín ", "Bogotá ", "Pereira"` (6 grupos) |
| Causa | Falta normalizar la ciudad antes de usarla como clave |
| Corrección | `totalPorCiudad` agrupa con `nombreCiudad(v.ciudad)` (trim + minúsculas + mayúscula inicial) → 4 grupos. La prueba lo verifica |

**Error 2 · "El ticket promedio daba NaN cuando filtraba un día sin ventas"**

| Paso | Detalle |
|---|---|
| Síntoma | Resumen de un día sin ventas muestra `Ticket promedio: NaN` |
| Entrada que lo produce | `ventasDelDia(ventas, "2026-09-07")` → `[]` |
| Hipótesis | Se divide entre la cantidad de ventas, que es 0, y el total también es 0 |
| Prueba realizada | `console.log(total, lista.length)` → `0 0`; en JavaScript `0 / 0` es `NaN` |
| Causa | No se maneja el caso borde de cero ventas válidas (y además contaba la venta con cantidad 0 como válida) |
| Corrección | `ticketPromedio` cuenta solo ventas con `cantidad > 0` y devuelve 0 si no hay ninguna. El reporte muestra "Sin ventas registradas" para un día vacío |

Verificación final: el texto completo del reporte no contiene `NaN`, `undefined` ni ciudades duplicadas.

## MiniReto 5 · ¿Cuánto cuesta cada reporte?

### Herramientas

- `src/generador.js` → `generarVentas(n)`: n ventas con la estructura del Día 1 (id, fecha, cliente, producto,
  ciudad, cantidad, precio). Productos y precios de una lista fija de 8, 6 ciudades, cantidad entre 1 y 5,
  fecha de septiembre y cliente al azar entre `n/3` códigos distintos.
- `src/instrumentadas.js` → versiones de `totalVendido`, `ventaMayor`, `totalPorCiudad` y `primeraVenta` que
  reciben un objeto `contador` (se pasa **por referencia**, así la función puede sumarle aunque no lo devuelva)
  y suman 1 por cada elemento visitado y por cada comparación o búsqueda de clave.

Conteo usado: `totalVendido` = 1 visita por venta; `ventaMayor` = 1 visita + 1 comparación por venta;
`totalPorCiudad` = 1 visita + 1 acceso a la clave del diccionario por venta; `primeraVenta` = 1 acceso.

### Predicción (antes de medir)

| Función | Si n se multiplica por 10, las operaciones… | Razón |
|---|---|---|
| `primeraVenta` | no cambian (×1) | solo mira la posición 0 |
| `totalVendido` | se multiplican por 10 | un ciclo que visita cada venta una vez |
| `ventaMayor` | se multiplican por 10 | un ciclo con una comparación por venta |
| `totalPorCiudad` | se multiplican por 10 | un ciclo; acceder a una clave del objeto no depende de n |

### Resultados (`node src/medir.js`)

| n | primeraVenta | totalVendido | ventaMayor | totalPorCiudad |
|---|---|---|---|---|
| 100 | 1 | 100 | 200 | 200 |
| 1.000 | 1 | 1.000 | 2.000 | 2.000 |
| 10.000 | 1 | 10.000 | 20.000 | 20.000 |
| 100.000 | 1 | 100.000 | 200.000 | 200.000 |

Factor de crecimiento en cada salto ×10 de n: `primeraVenta` ×1,0 y las otras tres ×10,0. **Las predicciones se cumplen.**

### Clasificación Big O

| Función | Big O | Justificación con el código | Justificación con los números |
|---|---|---|---|
| `primeraVenta` | **O(1)** | un acceso `ventas[0]`, sin ciclos | siempre 1 operación |
| `totalVendido` | **O(n)** | un `for...of` sin ciclos internos | n operaciones |
| `ventaMayor` | **O(n)** | un `for...of` con una comparación por vuelta | 2n operaciones; el 2 es una constante → O(n) |
| `totalPorCiudad` | **O(n)** | un recorrido; leer/escribir una clave del objeto es O(1) en promedio | 2n operaciones → O(n) |

Ninguna de estas funciones es O(n²): no hay ciclos anidados.

## MiniReto 6 · El reporte que se volvió lento

### Corrección

`clientesRecurrentes(ventas)` con los 12 datos del Día 1 → `["C01", "C02", "C03"]` ✅ (`node pruebas/recurrentes.js`).

### Traza con 5 ventas

Clientes por posición: `[A, B, A, C, B]`. El ciclo externo toma `i` y el interno compara con todos los `j > i`.

| i | compara con j = | comparaciones | coincidencias | recurrentes |
|---|---|---|---|---|
| 0 (A) | 1 (B), 2 (A ✓), 3 (C), 4 (B) | 4 | A=A en j=2 → push A | [A] |
| 1 (B) | 2 (A), 3 (C), 4 (B ✓) | 3 | B=B en j=4 → push B | [A, B] |
| 2 (A) | 3 (C), 4 (B) | 2 | — | [A, B] |
| 3 (C) | 4 (B) | 1 | — | [A, B] |
| 4 (B) | — | 0 | — | [A, B] |

Total: 4 + 3 + 2 + 1 = **10 comparaciones**. Con n ventas: (n−1) + (n−2) + … + 1 = **n(n−1)/2**, que es
O(n²) (al quitar la constante ½ y el término menor).

### Tiempos medidos (`node src/medirRecurrentes.js`, Node 22, este equipo)

| n | tiempo | comparaciones n(n−1)/2 | factor vs. n anterior |
|---|---|---|---|
| 1.000 | ~6 ms | 499.500 | — |
| 2.000 | ~14 ms | 1.999.000 | ×2,4 |
| 4.000 | ~51 ms | 7.998.000 | ×3,7 |
| 8.000 | ~195 ms | 31.996.000 | ×3,9 |
| 16.000 | ~1.180 ms | 127.992.000 | ×6,0 |

### Análisis

Cada vez que n se duplica, el tiempo se multiplica aproximadamente **por 4** (×3,7 y ×3,9 en los saltos
medios), que es exactamente lo que predice O(n²): (2n)² = 4n². En los tamaños pequeños el factor es menor
porque pesan los costos fijos (arranque del motor de JavaScript); en el último salto es mayor que 4 por el
costo oculto de `includes` (ver abajo).

### Estimación

Desde la medición de 16.000 ventas (1,18 s) y crecimiento cuadrático, t(n) ≈ 1,18 s × (n / 16.000)²:

- **100.000 ventas** → 1,18 × (6,25)² ≈ **46 s**. Como es menos de 2 minutos, se ejecutó: tardó **48,9 s** (estimación muy cercana).
- **1.000.000 de ventas** → 1,18 × (62,5)² ≈ 4.600 s ≈ **1,3 horas**.

### Costo oculto: `recurrentes.includes`

`includes` también recorre el arreglo `recurrentes` de principio a fin. Se ejecuta cada vez que dos ventas
tienen el mismo cliente. Si hay r clientes recurrentes, cada `includes` cuesta hasta O(r). En el peor caso
(muchas coincidencias y r proporcional a n, como en el generador, donde hay n/3 clientes), el trabajo total
puede llegar a O(n² · r) → O(n³) en el peor caso teórico. En la práctica `includes` solo se evalúa cuando
hay coincidencia (por el `&&`), por eso el tiempo sigue cerca de n², pero explica por qué el último salto
fue ×6 y no ×4: al crecer n crece también la lista `recurrentes` que hay que revisar.

### Conclusión para la gerente

El reporte revisa cada venta contra todas las demás para saber si ese cliente ya había comprado. Es como
si, para cada factura del año, alguien leyera una por una todas las otras facturas. Por eso, cuando las
ventas se duplican, el trabajo no se duplica: se multiplica por cuatro. Con 16.000 ventas tarda un segundo,
con 100.000 casi un minuto y con un millón tardaría más de una hora. El problema no es el computador sino
la forma de buscar; se puede arreglar anotando los clientes ya vistos para no volver a buscarlos.

## MiniReto 7 · Tiempo, memoria y cadenas de métodos

### Las dos versiones

- `totalCiudadCadena`: `map` (copia cada venta con la ciudad normalizada) → `filter` (solo la ciudad) →
  `map` (valor de cada venta) → `reduce` (suma).
- `totalCiudadUnaPasada`: un `for...of` que normaliza, compara y acumula en la misma vuelta.

Con 10.000 ventas generadas las dos devuelven exactamente el mismo valor en las 6 ciudades (`node pruebas/memoria.js`).

### Recorridos y arreglos intermedios

| Versión | Recorridos | Arreglos nuevos | Tiempo | Espacio adicional |
|---|---|---|---|---|
| Cadena | 4: `map` sobre n, `filter` sobre n, `map` sobre k, `reduce` sobre k (k = ventas de la ciudad ≤ n). Peor caso 4n | 3: copia normalizada (n objetos nuevos), filtrado (k), valores (k) | **O(n)** | **O(n)** |
| Una pasada | 1 sobre n | 0 | **O(n)** | **O(1)** (solo `total` y `buscada`) |

La prueba lo comprueba con un `Proxy` que cuenta las llamadas: 4 recorridos y 3 arreglos intermedios.
Medido con 100.000 ventas: cadena ≈ 20 ms por llamada, una pasada ≈ 4 ms.

### ¿Por qué ambas son O(n) aunque una recorra cuatro veces?

En el peor caso la cadena hace 4n pasos: O(4n). Big O describe **cómo crece** el trabajo, no cuánto es
exactamente: si n se duplica, 4n también se duplica, igual que n. Las constantes multiplicativas no cambian
la forma del crecimiento, por eso se eliminan: **O(4n) = O(n)**. Lo mismo pasa con O(n + k) cuando k ≤ n.
La diferencia de 4 a 1 sí se nota en el reloj (≈5 veces más lento), pero ambas son lineales.

### Complejidad espacial de las funciones del motor

| Función | Espacio adicional | Por qué |
|---|---|---|
| `valorVenta`, `primeraVenta` | O(1) | sin estructuras nuevas |
| `totalVendido`, `unidadesVendidas`, `ventaMayor`, `ticketPromedio`, `ventasPorCiudad` | O(1) | uno o dos acumuladores; `ventaMayor` guarda una referencia, no una copia |
| `totalVendidoM` | O(n) | `map` crea un arreglo de n valores antes del `reduce` |
| `unidadesVendidasM`, `ventaMayorM` | O(1) | `reduce` directo, sin arreglo intermedio |
| `ventasPorCiudadM`, `ticketPromedioM` | O(n) | `filter` crea un arreglo que, en el peor caso, tiene n ventas |
| `totalPorCiudad` | O(c), c = ciudades distintas → **O(n)** en el peor caso | el diccionario tiene una clave por ciudad; si cada venta tuviera una ciudad distinta, tendría n claves |
| `unidadesPorProducto`, `valorPorProducto` | O(p) → O(n) en el peor caso | una clave por producto |
| `topProductosPorValor` | O(p) → O(n) en el peor caso | diccionario + arreglo de entradas + copia ordenada (todas de tamaño p) |
| `ventasDelDia` | O(n) | `filter` devuelve un arreglo nuevo |
| `resumenGeneral` | O(n) | usa `filter` para contar las válidas |
| `clientesRecurrentes` (original) | O(r) → O(n) | arreglo `recurrentes` con hasta n/2 clientes |
| `totalCiudadCadena` | O(n) | 3 arreglos intermedios |
| `totalCiudadUnaPasada` | O(1) | solo acumuladores |

### Decisión: ¿qué versión queda en el motor?

Queda **`totalCiudadUnaPasada`** (exportada como `totalCiudad`).

- *Recursos*: el motor correrá en un servidor del marketplace con memoria limitada. La cadena crea n objetos
  copiados en el primer `map`; con un millón de ventas son un millón de objetos temporales que el recolector
  de basura tiene que limpiar. La versión de una pasada usa memoria constante y es ≈5 veces más rápida.
- *Legibilidad*: la cadena se lee como una receta y es muy clara, pero el ciclo de una pasada tiene 5 líneas y
  sigue siendo fácil de entender. La pérdida de legibilidad es pequeña; la ganancia en recursos crece con los datos.
- Las versiones con métodos (`...M`) se conservan porque sirven para demostrar que dan lo mismo (`verificar.js`).

## MiniReto 8 · Analítica v0.2: el informe de rendimiento

Se creó `RENDIMIENTO.md` con:

- La tabla de todas las funciones del motor (Día 1, clientes recurrentes y las dos versiones de `totalCiudad`)
  con complejidad temporal, espacial, justificación desde el código y tiempo medido con 10.000 ventas
  (`node src/rendimiento.js`).
- **Proyección** a 1.000.000 de ventas: ×100 para las lineales, ×10.000 para la cuadrática. Clientes
  recurrentes: entre 38 min y 1,3 h según el punto de partida; se toma la conservadora (más de una hora).
- **Riesgos** ordenados: clientes recurrentes primero (O(n²), ya incumple el requisito de 1 s con 100.000).
- **Plan de optimización**: el trabajo repetido es volver a buscar el mismo cliente en todo el arreglo;
  la información que conviene guardar son los clientes ya vistos, en un `Set`/`Map` con búsqueda O(1).

### Conclusiones del día

- Las funciones del Día 1 son todas lineales: el motor escala bien… excepto por un solo reporte.
- Las mediciones confirmaron las predicciones (×10 al multiplicar n por 10; ×4 al duplicar n en la cuadrática).
- Big O ignora constantes, pero el reloj no: la cadena de métodos es O(n) y aun así ≈3–5 veces más lenta y
  con memoria O(n). Para el servidor del marketplace se prefirió la versión de una pasada.

### Revisión de un compañero

> **Pendiente para el coder:** este paso exige que una persona real del grupo revise `RENDIMIENTO.md`.
> Pídeselo a un compañero y completa la tabla con su observación y tu respuesta (no la inventes).

| Compañero | Observación | Respuesta / cambio realizado |
|---|---|---|
| _(nombre)_ | _(qué te dijo)_ | _(qué respondiste o qué cambiaste en el informe)_ |

## MiniReto 9 · Clientes recurrentes en tiempo lineal

### Método de resolución

1. **Entender**
   - Entrada: arreglo de ventas (cada una con `cliente`).
   - Salida: lista de clientes que aparecen en **más de una** venta, cada uno **una sola vez**.
   - Restricciones: responder en menos de 1 s con 100.000 ventas; el orden de la salida no importa.
2. **Ejemplos y casos borde**
   - Día 1 → C01 (3 compras), C02 (2), C03 (2) → `[C01, C02, C03]`.
   - `[]` → `[]`. Todos distintos → `[]`.
   - Un cliente con 3 compras → aparece una sola vez (no tres).
   - Una venta con cantidad 0 cuenta como compra registrada (la función original también la cuenta).
3. **Fuerza bruta** (la versión original): comparar cada venta con todas las siguientes → n(n−1)/2
   comparaciones + `includes` → **O(n²)** en tiempo, O(n) en espacio. Con 100.000 ventas: ≈ 49 s.
4. **Idea de optimización**: el trabajo repetido es volver a preguntar "¿este cliente ya apareció?" recorriendo
   todo. Si guardo los clientes **ya vistos** en un `Set`, esa pregunta cuesta O(1). Un solo recorrido:
   si el cliente ya está en `vistos`, es recurrente (lo agrego a otro `Set`, que evita duplicados); si no, lo
   anoto en `vistos`. Variante: contar compras por cliente en un `Map` y quedarme con los que tienen > 1.
5. **Implementar**: `clientesRecurrentesSet`, `comprasPorCliente` (Map cliente → compras) y `clientesRecurrentesMap`.
6. **Probar**: `node pruebas/optimizacion.js` compara las tres versiones **ordenando** los resultados (el orden
   de salida puede cambiar), con los datos del Día 1 y con 5.000 ventas generadas → todas coinciden.

### Tabla comparativa (`node src/medirOptimizacion.js`)

| n | Original O(n²) | Set O(n) | Map O(n) |
|---|---|---|---|
| 1.000 | 5,4 ms | 0,3 ms | 0,4 ms |
| 10.000 | 327 ms | 2,7 ms | 3,9 ms |
| 100.000 | ≈ 49 s (medido en el MiniReto 6, no se repite) | 25,8 ms | 25,2 ms |

- La original crece ×60 de 1.000 a 10.000 (cuadrático: se esperaría ×100; con tamaños pequeños pesan los costos fijos).
- Set y Map crecen ≈ ×10 en cada salto de ×10: **lineal**.
- Con 100.000 ventas pasamos de ≈ 49 s a ≈ 25 ms: unas **1.900 veces más rápido**, muy por debajo del límite de 1 s.

### Intercambio tiempo ↔ memoria

La nueva solución compra velocidad con memoria: `vistos` guarda un registro por cliente distinto y
`recurrentes` otro por cliente recurrente → memoria adicional **O(n)** en el peor caso (todos los clientes
distintos). Con el generador hay ≈ n/3 clientes: para 100.000 ventas son ≈ 33.000 textos cortos en el `Set`,
unos pocos MB. La versión original también usaba O(n) (el arreglo `recurrentes`), así que en la práctica el
costo extra es pequeño comparado con pasar de minutos a milisegundos. La versión con `Map` guarda además
el número de compras de cada cliente, que sirve para otros reportes (clientes frecuentes, cupones).

## MiniReto 10 · Combos de regalo y frecuencias

### `comboRegalo(catalogo, valor)` — patrón del complemento

- **Fuerza bruta** (`comboRegaloBruto`): probar todos los pares i < j → n(n−1)/2 sumas → **O(n²)** tiempo, O(1) espacio.
- **Optimizada** (`comboRegalo`): un `Map` precio → producto con lo ya visto. Para cada producto calculo
  `complemento = valor − precio` y pregunto si ya está en el mapa (O(1)). Si está, devuelvo el par; si no,
  guardo el precio actual. Un solo recorrido → **O(n)** tiempo, O(n) espacio.
  Como solo busca entre los productos *anteriores*, nunca combina un producto consigo mismo
  (84.000 = 2 × 42.000 → null).

Traza para 87.000:

| Producto | precio | complemento (87.000 − precio) | ¿está en el mapa? | mapa después |
|---|---|---|---|---|
| Origen Nariño 250 g | 26.000 | 61.000 | no (mapa vacío) | {26.000} |
| Origen Huila 500 g | 42.000 | 45.000 | no | {26.000, 42.000} |
| Origen Sierra 500 g | 45.000 | 42.000 | **sí → Origen Huila 500 g** | — se detiene |

Resultado: **Origen Huila 500 g + Origen Sierra 500 g** = 87.000 ✅ (revisó 3 de 8 productos).

Pruebas: 87.000 → Huila 500 g + Sierra 500 g · 61.000 → Nariño 250 g + Taza de cerámica · 10.000 → `null`.
Además se compara con la fuerza bruta en 7 valores (misma existencia y misma suma).

### `productoEstrellaPorCiudad(ventas)` — conteo de frecuencias

Un `Map` ciudad (normalizada) → `Map` producto → veces que aparece. Luego, para cada ciudad, el producto con
más apariciones. Solo cuenta ventas válidas (cantidad > 0, decisión del MiniReto 1).

**Regla de desempate:** si dos productos empatan, gana el que **apareció primero** en las ventas de esa
ciudad (el `Map` conserva el orden de inserción y solo se reemplaza el mejor con un conteo *estrictamente* mayor).

| Ciudad | Estrella | Veces | Nota |
|---|---|---|---|
| Medellín | Origen Huila 500 g | 2 | |
| Bogotá | Origen Nariño 250 g | 3 | |
| Cali | Prensa francesa | 1 | empate con Sierra 500 g (1); Prensa apareció primero (id 3). La venta id 8 (cantidad 0) no cuenta |
| Pereira | Origen Huila 500 g | 1 | única venta |

### `primerClienteUnico(ventas)` — dos recorridos y un Map

1. Primer recorrido: `comprasPorCliente` cuenta compras por cliente en un `Map`.
2. Segundo recorrido, en el orden de las ventas: el primer cliente cuyo conteo es 1.

Día 1: C01 (3), C02 (2), C03 (2), C01, **C04 (1)** → **C04** ✅. Sin clientes únicos o arreglo vacío → `null`.

### Complejidad

| Función | Tiempo | Espacio | Justificación |
|---|---|---|---|
| `comboRegaloBruto` | O(n²) | O(1) | dos ciclos anidados |
| `comboRegalo` | **O(n)** | O(n) | un recorrido; `get`/`set` del Map en O(1) |
| `productoEstrellaPorCiudad` | **O(n)** | O(c · p) ≤ O(n) | un recorrido para contar + un recorrido de los conteos (a lo sumo n entradas) |
| `primerClienteUnico` | **O(n)** | O(n) | dos recorridos (O(2n) = O(n)) + Map de clientes |

## MiniReto 11 · La mejor racha y el presupuesto exacto

### Mejor semana: ventana deslizante

- **Fuerza bruta** (`mejorSemanaBruta`): para cada inicio posible suma k días desde cero →
  (n − k + 1) · k sumas → **O(n · k)**; si k crece con n, se acerca a O(n²).
- **Ventana deslizante** (`mejorSemana`): suma la primera ventana una vez y luego, en cada paso,
  `ventana += día que entra − día que sale` → n sumas → **O(n)**, espacio O(1).
  Devuelve `{ total, inicio }` (inicio en índice desde 0; el día del mes es inicio + 1). Si k > días → `null`.

Las tres primeras posiciones de la ventana (k = 7, totales en miles):

```
días:   320 410 280 390 510 620 700 | 300 290 450 ...
pos 0: [320 410 280 390 510 620 700]                    = 3.230
pos 1:     [410 280 390 510 620 700 300]                = 3.230 − 320 + 300 = 3.210
pos 2:         [280 390 510 620 700 300 290]            = 3.210 − 410 + 290 = 3.090
```

**Mejor semana de septiembre: del día 24 al 30, total 3.670 mil** ($3.670.000).
Coincide con la fuerza bruta en septiembre y en 100.000 días al azar (`node pruebas/ventanas.js`).

Tiempos con 100.000 días al azar:

| k | Fuerza bruta | Ventana deslizante |
|---|---|---|
| 7 | ≈ 3 ms | ≈ 1,5 ms |
| 30 | ≈ 4 ms | ≈ 0,5 ms |
| 365 | ≈ 36 ms | ≈ 0,5 ms |

Con k = 7 la diferencia es pequeña (la fuerza bruta solo hace 7 veces más sumas), pero crece con k: la
ventana no depende de k.

### Presupuesto: dos punteros

`parMasCercano(catalogo, presupuesto)`: ordena una **copia** del catálogo por precio (no modifica el original),
pone un puntero en el más barato (`izq`) y otro en el más caro (`der`):

- si la suma **cabe** en el presupuesto, es candidata; para intentar acercarse más hay que subir la suma → `izq++`;
- si la suma **se pasa**, hay que bajarla → `der--`;
- si es exacta, se detiene.

Traza para 100.000 (precios ordenados: 18, 26, 35, 42, 45, 79, 95, 120 mil):

| izq | der | suma | ¿cabe? | mejor | movimiento y por qué |
|---|---|---|---|---|---|
| Filtros 18.000 | Molino 120.000 | 138.000 | no | — | `der--`: con el más barato ya se pasa, el Molino no sirve con nadie |
| Filtros 18.000 | Prensa 95.000 | 113.000 | no | — | `der--`: igual con la Prensa |
| Filtros 18.000 | Huila 1 kg 79.000 | 97.000 | sí | **97.000** | `izq++`: cabe; para acercarse a 100.000 hay que subir el menor |
| Nariño 26.000 | Huila 1 kg 79.000 | 105.000 | no | 97.000 | `der--`: se pasa |
| Nariño 26.000 | Sierra 45.000 | 71.000 | sí | 97.000 | `izq++` |
| Taza 35.000 | Sierra 45.000 | 80.000 | sí | 97.000 | `izq++` |
| Huila 500 g 42.000 | Sierra 45.000 | 87.000 | sí | 97.000 | `izq++` → los punteros se cruzan, fin |

Resultado: **Filtros de papel x100 + Origen Huila 1 kg = $97.000** (nunca supera 100.000).
140.000 → Origen Sierra 500 g + Prensa francesa = **$140.000** exacto. 40.000 → **null** (el par más barato cuesta 44.000).
La prueba compara además 251 presupuestos contra la fuerza bruta: nunca supera y siempre coincide.

### Complejidad

| Función | Tiempo | Espacio | Justificación |
|---|---|---|---|
| `mejorSemanaBruta` | O(n · k) | O(1) | un ciclo interno de k por cada inicio |
| `mejorSemana` | **O(n)** | O(1) | cada día entra una vez y sale una vez |
| `parMasCercano` | **O(n log n)** | O(n) | ordenar la copia cuesta O(n log n); los dos punteros solo O(n) (cada paso mueve uno de los dos). El orden domina: O(n log n + n) = O(n log n). La copia ordenada ocupa O(n) |

## MiniReto 12 · Analítica Café Origen v1.0: lanzamiento

- `src/reporte.js` usa las versiones optimizadas y agrega 5 secciones: clientes recurrentes (con `Set`,
  más los 5 clientes que más compran), producto estrella por ciudad, combo sugerido para la tarjeta de
  $87.000, cliente para cupón y mejor semana de septiembre.
- `node src/reporte.js` usa la muestra real; `node src/reporte.js 100000` genera n ventas (`process.argv`).
  Con 100.000 ventas todo el reporte (generar + calcular + imprimir) tarda ≈ 0,3 s (límite: 5 s).
- `RENDIMIENTO.md` tiene la tabla completa con las funciones nuevas y la comparación v0.1 vs. v1.0
  medida con `node src/compararVersiones.js` (≈ 49 s → 0,13 s con 100.000 ventas frente al reporte con
  clientes recurrentes sin optimizar).
- Ninguna función del reporte final es O(n²).
- `pruebas/todo.js` revisa todo el motor (OK/FALLA) e incluye el límite de 5 s con 100.000 ventas.

### Cierre de la semana: resumen de los 12 MiniRetos

| # | MiniReto | Qué construí | Estrategia aplicada |
|---|---|---|---|
| 1 | Primer tueste | Arreglo de 12 ventas tal como vienen, exploración, diccionario de datos y 5 casos borde | Mirar los datos antes de calcular: ciudades mal escritas, cantidad 0, clientes repetidos |
| 2 | Los números del día | `valorVenta`, total, unidades, venta mayor, ticket promedio y ventas por ciudad con `for...of` | Patrones contador, acumulador y máximo; normalizar textos; decidir qué devolver con `[]` |
| 3 | Del ciclo al método | Versiones con `map`/`filter`/`reduce`, `totalPorCiudad`, `unidadesPorProducto`, top k y `verificar.js` | Objetos como diccionarios; copiar antes de ordenar; demostrar equivalencia ciclo = método |
| 4 | Analítica v0.1 | Reporte por consola en pesos colombianos y resumen por día | Depuración sistemática: síntoma → entrada → hipótesis → prueba → causa → corrección |
| 5 | ¿Cuánto cuesta cada reporte? | Generador de n ventas, funciones instrumentadas y tabla de operaciones | Predecir y luego medir: O(1) no crece, O(n) crece ×10 cuando n crece ×10 |
| 6 | El reporte que se volvió lento | Diagnóstico de clientes recurrentes: traza, tiempos duplicando n, estimaciones | Reconocer O(n²) por ciclos anidados (tiempo ×4 al duplicar n) y el costo oculto de `includes` |
| 7 | Tiempo, memoria y cadenas | Cadena de métodos vs. una pasada; complejidad espacial de todo el motor | O(4n) = O(n), pero la memoria importa: se eligió la versión de una pasada |
| 8 | Analítica v0.2 | `RENDIMIENTO.md` con clasificación, proyección a 1.000.000, riesgos y plan | Priorizar por orden de crecimiento; identificar el trabajo repetido antes de optimizar |
| 9 | Clientes recurrentes en tiempo lineal | Versiones con `Set` y con `Map` | Guardar lo ya visto en una estructura con búsqueda O(1): O(n²) → O(n) pagando memoria O(n) |
| 10 | Combos y frecuencias | `comboRegalo`, producto estrella por ciudad, primer cliente único | Patrón del complemento y conteo de frecuencias con `Map` |
| 11 | Mejor racha y presupuesto | `mejorSemana` y `parMasCercano` | Ventana deslizante (sumar el que entra y restar el que sale) y dos punteros sobre datos ordenados |
| 12 | Analítica v1.0 | Reporte final con 9 secciones, opción de n ventas, comparación de versiones, README de producto | Integrar solo versiones lineales y demostrar la mejora con mediciones reales |

**Idea central de la semana**: primero que funcione y sea correcto (Día 1), luego medir para saber dónde está
el problema (Día 2) y solo entonces optimizar con la estrategia que corresponde al trabajo repetido (Día 3).
