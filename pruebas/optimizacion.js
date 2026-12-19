const { ventas } = require("../src/datos");
const { generarVentas } = require("../src/generador");
const a = require("../src/analitica");
const { verificar, iguales, resumen } = require("./verificar");

const ordenar = (lista) => [...lista].sort();

console.log("Las tres versiones coinciden");
verificar("Día 1 · original = C01, C02, C03", iguales(a.clientesRecurrentes(ventas), ["C01", "C02", "C03"]));
verificar("Día 1 · Set = original", iguales(ordenar(a.clientesRecurrentesSet(ventas)), ordenar(a.clientesRecurrentes(ventas))));
verificar("Día 1 · Map = original", iguales(ordenar(a.clientesRecurrentesMap(ventas)), ordenar(a.clientesRecurrentes(ventas))));
const cincoMil = generarVentas(5000);
const base = ordenar(a.clientesRecurrentes(cincoMil));
verificar(`5.000 generadas · Set = original (${base.length} clientes)`, iguales(ordenar(a.clientesRecurrentesSet(cincoMil)), base));
verificar("5.000 generadas · Map = original", iguales(ordenar(a.clientesRecurrentesMap(cincoMil)), base));

console.log("comprasPorCliente");
const compras = a.comprasPorCliente(ventas);
verificar("C01 = 3 compras, C02 = 2, C03 = 2, C04 = 1", compras.get("C01") === 3 && compras.get("C02") === 2 && compras.get("C03") === 2 && compras.get("C04") === 1);
verificar("8 clientes distintos", compras.size === 8);

console.log("Casos borde");
verificar("arreglo vacío → [] en Set y Map", a.clientesRecurrentesSet([]).length === 0 && a.clientesRecurrentesMap([]).length === 0);
verificar("un cliente que compra 3 veces aparece una sola vez", iguales(a.clientesRecurrentesSet([{ cliente: "X" }, { cliente: "X" }, { cliente: "X" }]), ["X"]));

console.log("Rendimiento");
const cienMil = generarVentas(100000);
let t = process.hrtime.bigint();
a.clientesRecurrentesSet(cienMil);
const msSet = Number(process.hrtime.bigint() - t) / 1e6;
t = process.hrtime.bigint();
a.clientesRecurrentesMap(cienMil);
const msMap = Number(process.hrtime.bigint() - t) / 1e6;
verificar(`Set procesa 100.000 ventas en menos de 1 s (${msSet.toFixed(1)} ms)`, msSet < 1000);
verificar(`Map procesa 100.000 ventas en menos de 1 s (${msMap.toFixed(1)} ms)`, msMap < 1000);

resumen();
