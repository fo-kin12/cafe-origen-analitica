const { generarVentas, PRODUCTOS, CIUDADES } = require("../src/generador");
const { medir } = require("../src/medir");
const { verificar, resumen } = require("./verificar");

const CLAVES = ["id", "fecha", "cliente", "producto", "ciudad", "cantidad", "precio"].join(",");

console.log("generarVentas");
for (const n of [0, 1, 10, 1000]) {
  const v = generarVentas(n);
  verificar(`devuelve exactamente ${n} ventas`, v.length === n);
}
const muestra = generarVentas(3000);
verificar("cada venta tiene la estructura del Día 1", muestra.every((v) => Object.keys(v).join(",") === CLAVES));
verificar("cantidades entre 1 y 5", muestra.every((v) => Number.isInteger(v.cantidad) && v.cantidad >= 1 && v.cantidad <= 5));
verificar("productos y precios del catálogo", muestra.every((v) => PRODUCTOS.some((p) => p.producto === v.producto && p.precio === v.precio)));
verificar("ciudades de la lista", muestra.every((v) => CIUDADES.includes(v.ciudad)));
verificar("fechas válidas de septiembre", muestra.every((v) => /^2026-09-(0[1-9]|[12]\d|30)$/.test(v.fecha)));
verificar("a lo sumo n/3 clientes distintos", new Set(muestra.map((v) => v.cliente)).size <= 1000);

console.log("medir");
const filas = medir([100, 1000, 10000]);
verificar("primeraVenta no crece (1 operación)", filas.every((f) => f.primeraVenta === 1));
verificar("totalVendido crece ×10 cuando n crece ×10", filas[1].totalVendido === 10 * filas[0].totalVendido && filas[2].totalVendido === 10 * filas[1].totalVendido);
verificar("ventaMayor y totalPorCiudad hacen 2n operaciones", filas.every((f) => f.ventaMayor === 2 * f.n && f.totalPorCiudad === 2 * f.n));

resumen();
