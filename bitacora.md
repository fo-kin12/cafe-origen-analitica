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
