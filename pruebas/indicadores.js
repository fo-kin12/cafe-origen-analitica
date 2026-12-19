const { ventas } = require("../src/datos");
const a = require("../src/analitica");
const { verificar, resumen } = require("./verificar");

const una = [ventas[0]];
const vacio = [];
const sinNaN = (x) => typeof x === "number" && !Number.isNaN(x);

console.log("valorVenta");
verificar("venta 1: 2 × 42.000 = 84.000", a.valorVenta(ventas[0]) === 84000);
verificar("venta 8 (cantidad 0) vale 0", a.valorVenta(ventas[7]) === 0);

console.log("totalVendido");
verificar("muestra completa = 985.000", a.totalVendido(ventas) === 985000);
verificar("un elemento = 84.000", a.totalVendido(una) === 84000);
verificar("arreglo vacío = 0", a.totalVendido(vacio) === 0);

console.log("unidadesVendidas");
verificar("muestra completa = 21", a.unidadesVendidas(ventas) === 21);
verificar("un elemento = 2", a.unidadesVendidas(una) === 2);
verificar("arreglo vacío = 0", a.unidadesVendidas(vacio) === 0);

console.log("ventaMayor");
verificar("muestra completa = venta 10 (168.000)", a.ventaMayor(ventas).id === 10);
verificar("un elemento = ese mismo registro", a.ventaMayor(una) === ventas[0]);
verificar("arreglo vacío = null", a.ventaMayor(vacio) === null);

console.log("ticketPromedio");
verificar("muestra completa = 985.000 / 11 válidas", a.ticketPromedio(ventas) === 985000 / 11);
verificar("un elemento = 84.000", a.ticketPromedio(una) === 84000);
verificar("arreglo vacío = 0 (no NaN)", a.ticketPromedio(vacio) === 0);
verificar("solo ventas con cantidad 0 = 0 (no NaN)", a.ticketPromedio([ventas[7]]) === 0);

console.log("ventasPorCiudad");
verificar('"Medellín" = 356.000 (incluye "medellín ")', a.ventasPorCiudad(ventas, "Medellín") === 356000);
verificar('"  BOGOTÁ " = 276.000', a.ventasPorCiudad(ventas, "  BOGOTÁ ") === 276000);
verificar("ciudad inexistente = 0", a.ventasPorCiudad(ventas, "Tunja") === 0);
verificar("un elemento = 84.000", a.ventasPorCiudad(una, "medellín") === 84000);
verificar("arreglo vacío = 0", a.ventasPorCiudad(vacio, "Cali") === 0);

console.log("Ninguna función devuelve NaN con el arreglo vacío");
verificar(
  "todas devuelven un número o null",
  sinNaN(a.totalVendido(vacio)) && sinNaN(a.unidadesVendidas(vacio)) && sinNaN(a.ticketPromedio(vacio)) && sinNaN(a.ventasPorCiudad(vacio, "Cali")) && a.ventaMayor(vacio) === null
);

resumen();
