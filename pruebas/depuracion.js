const { ventas } = require("../src/datos");
const a = require("../src/analitica");
const { reporteV01, seccionResumen } = require("../src/reporte");
const { verificar, resumen } = require("./verificar");

function totalPorCiudadPreliminar(lista) {
  const totales = {};
  for (const v of lista) totales[v.ciudad] = (totales[v.ciudad] || 0) + v.cantidad * v.precio;
  return totales;
}

function ticketPromedioPreliminar(lista) {
  let total = 0;
  for (const v of lista) total += v.cantidad * v.precio;
  return total / lista.length;
}

console.log("Error 1 · Bogotá aparece dos veces");
const preliminar = totalPorCiudadPreliminar(ventas);
console.log("   versión preliminar:", Object.keys(preliminar).map((c) => JSON.stringify(c)).join(", "));
verificar("se reproduce: la versión preliminar tiene más de 4 grupos", Object.keys(preliminar).length > 4);
verificar("se reproduce: existen \"Bogotá\" y \"Bogotá \" por separado", "Bogotá" in preliminar && "Bogotá " in preliminar);
const corregida = a.totalPorCiudad(ventas);
console.log("   versión del motor:  ", Object.keys(corregida).map((c) => JSON.stringify(c)).join(", "));
verificar("corregido: el motor agrupa en 4 ciudades", Object.keys(corregida).length === 4);

console.log("Error 2 · ticket promedio NaN en un día sin ventas");
const diaVacio = a.ventasDelDia(ventas, "2026-09-07");
verificar("2026-09-07 no tiene ventas", diaVacio.length === 0);
verificar("se reproduce: la versión preliminar da NaN", Number.isNaN(ticketPromedioPreliminar(diaVacio)));
verificar("corregido: el motor da 0", a.ticketPromedio(diaVacio) === 0);

console.log("El reporte no contiene NaN, undefined ni grupos duplicados");
const texto = [...reporteV01(ventas), ...seccionResumen(diaVacio, "día vacío"), ...seccionResumen(a.ventasDelDia(ventas, "2026-09-03"), "día")].join("\n");
verificar("sin NaN", !texto.includes("NaN"));
verificar("sin undefined", !texto.includes("undefined"));
verificar("Bogotá aparece una sola vez en ventas por ciudad", texto.split("\n").filter((l) => l.trim().startsWith("Bogotá")).length === 1);
verificar("el día vacío muestra un mensaje claro", texto.includes("Sin ventas registradas"));

resumen();
