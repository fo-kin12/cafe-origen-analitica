const { ventas } = require("../src/datos");
const a = require("../src/analitica");
const { verificar, iguales, resumen } = require("./verificar");

const original = ventas.map((v) => v.id).join(",");

console.log("totalPorCiudad");
const ciudades = a.totalPorCiudad(ventas);
console.log("  ", ciudades);
verificar("exactamente 4 ciudades", Object.keys(ciudades).length === 4);
verificar("Medellín, Bogotá, Cali y Pereira sin duplicados", iguales(Object.keys(ciudades).sort(), ["Bogotá", "Cali", "Medellín", "Pereira"]));
verificar("totales 356.000 / 276.000 / 185.000 / 168.000", ciudades["Medellín"] === 356000 && ciudades["Bogotá"] === 276000 && ciudades["Cali"] === 185000 && ciudades["Pereira"] === 168000);
verificar("la suma por ciudad es el total vendido", Object.values(ciudades).reduce((s, x) => s + x, 0) === 985000);
verificar("arreglo vacío → {}", iguales(a.totalPorCiudad([]), {}));

console.log("unidadesPorProducto");
const unidades = a.unidadesPorProducto(ventas);
console.log("  ", unidades);
verificar("Huila 500 g = 7, Nariño = 6, Sierra = 5, Prensa = 2, Molino = 1",
  unidades["Origen Huila 500 g"] === 7 && unidades["Origen Nariño 250 g"] === 6 && unidades["Origen Sierra 500 g"] === 5 && unidades["Prensa francesa"] === 2 && unidades["Molino manual"] === 1);

console.log("topProductosPorValor");
const top = a.topProductosPorValor(ventas, 3);
top.forEach((p, i) => console.log(`   ${i + 1}. ${p.producto} $${p.valor.toLocaleString("es-CO")}`));
verificar("devuelve 3 productos", top.length === 3);
verificar("Huila 500 g (294.000), Sierra (225.000), Prensa (190.000)", iguales(top.map((p) => p.valor), [294000, 225000, 190000]));
verificar("ordenados de mayor a menor", top.every((p, i) => i === 0 || top[i - 1].valor >= p.valor));
verificar("k mayor que los productos → todos (5)", a.topProductosPorValor(ventas, 10).length === 5);
verificar("arreglo vacío → []", a.topProductosPorValor([], 3).length === 0);

console.log("Inmutabilidad");
verificar("ventas conserva su orden original", ventas.map((v) => v.id).join(",") === original);

resumen();
