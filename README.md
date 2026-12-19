# ☕ cafe-origen-analitica · v1.0

Motor de analítica de ventas para **Café Origen**, tostadora de cafés de origen colombiano que vende en
un marketplace. Responde las preguntas de negocio de la gerente a partir del historial de ventas y lo hace
en menos de un segundo incluso con 100.000 ventas.

> Proyecto de Algoritmia 2 · Semana 1 (arreglos, Big O y estrategias de resolución) · Riwi.

## Requisitos

- [Node.js](https://nodejs.org) 18 o superior (sin dependencias externas)
- Git
- (Opcional) Visual Studio Code: trae configuraciones de ejecución en `.vscode/launch.json`

## Cómo ejecutarlo

```bash
git clone https://github.com/fo-kin12/cafe-origen-analitica.git
cd cafe-origen-analitica
node src/reporte.js           # reporte v1.0 con los datos reales (12 ventas)
node src/reporte.js 100000    # reporte v1.0 con 100.000 ventas generadas
node pruebas/todo.js          # pruebas finales: debe mostrar solo "OK"
```

Con npm: `npm start` (reporte), `npm test` (pruebas).

En **VS Code**: abre la carpeta, ve a *Ejecutar y depurar* (Ctrl+Shift+D) y elige
**▶ Reporte v1.0 (datos reales)**, **▶ Reporte v1.0 (100.000 ventas)** o **✔ Pruebas finales**.

## Preguntas que responde

| Pregunta | Sección del reporte |
|---|---|
| ¿Cuánto se vendió, cuántas unidades, cuál fue la venta más grande y el ticket promedio? | Resumen general |
| ¿Cuánto se vendió en cada ciudad? | Ventas por ciudad |
| ¿Cuántas unidades salieron de cada producto? | Unidades por producto |
| ¿Qué 3 productos generan más dinero? | Top 3 productos por valor |
| ¿Qué clientes vuelven a comprar y quiénes compran más? | Clientes recurrentes |
| ¿Cuál es el producto que más se vende en cada ciudad? | Producto estrella por ciudad |
| ¿Qué dos productos sugerir para una tarjeta regalo de $87.000? | Combo sugerido |
| ¿A qué cliente enviarle un cupón de regreso? | Cliente para cupón |
| ¿Cuál fue la mejor semana de septiembre? | Mejor semana |
| ¿Cómo le fue a un día en particular? | Resumen del día (con datos reales) |

## Estructura del proyecto

```
cafe-origen-analitica/
├── src/
│   ├── datos.js              muestra de 12 ventas + totales diarios de septiembre
│   ├── catalogo.js           catálogo de 8 productos con precio
│   ├── analitica.js          indicadores, agrupaciones, clientes recurrentes, frecuencias
│   ├── estrategias.js        combo de regalo, ventana deslizante, dos punteros
│   ├── reporte.js            reporte por consola (v0.1 y v1.0)
│   ├── formato.js            formato de pesos y títulos
│   ├── explorar.js           exploración de los datos (MiniReto 1)
│   ├── verificar.js          ciclo vs. método: OK / DIFERENTE (MiniReto 3)
│   ├── generador.js          generador de n ventas (MiniReto 5)
│   ├── instrumentadas.js     funciones con contador de operaciones (MiniReto 5)
│   ├── medir.js              tabla de operaciones según n (MiniReto 5)
│   ├── medirRecurrentes.js   tiempos de la versión O(n²) (MiniReto 6)
│   ├── rendimiento.js        tiempo por función con 10.000 ventas (MiniReto 8)
│   ├── medirOptimizacion.js  original vs. Set y Map (MiniReto 9)
│   └── compararVersiones.js  reporte v0.1 vs. v1.0 (MiniReto 12)
├── pruebas/                  una prueba por MiniReto + todo.js
├── RENDIMIENTO.md            complejidades, proyección, riesgos y comparación de versiones
├── bitacora.md               diccionario de datos, trazas, mediciones y decisiones
└── .vscode/                  configuraciones de ejecución
```

## Rendimiento

Todas las funciones del reporte final son O(n) u O(m log m) (m = productos del catálogo). El reporte
completo con 100.000 ventas se construye en ≈ 0,13 s; la versión con clientes recurrentes sin optimizar
tardaba ≈ 49 s. Detalle en [RENDIMIENTO.md](RENDIMIENTO.md).

## Versiones

- **v0.1** (MiniReto 4): indicadores, agrupaciones y reporte por consola.
- **v0.2** (MiniReto 8): generador, mediciones e informe de rendimiento.
- **v1.0** (MiniReto 12): clientes recurrentes en O(n), combos, frecuencias, mejor semana y presupuesto.
