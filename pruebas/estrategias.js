const { ventas } = require("../src/datos");
const { catalogo } = require("../src/catalogo");
const e = require("../src/estrategias");
const a = require("../src/analitica");
const { verificar, iguales, resumen } = require("./verificar");

const nombres = (par) => (par ? par.map((p) => p.producto) : null);

console.log("comboRegalo");
verificar("87.000 → Origen Huila 500 g + Origen Sierra 500 g", iguales(nombres(e.comboRegalo(catalogo, 87000)), ["Origen Huila 500 g", "Origen Sierra 500 g"]));
verificar("61.000 → Origen Nariño 250 g + Taza de cerámica", iguales(nombres(e.comboRegalo(catalogo, 61000)), ["Origen Nariño 250 g", "Taza de cerámica"]));
verificar("10.000 (sin combinación) → null", e.comboRegalo(catalogo, 10000) === null);
verificar("catálogo vacío → null", e.comboRegalo([], 87000) === null);
verificar("no combina un producto consigo mismo (84.000 = 2 × 42.000)", e.comboRegalo(catalogo, 84000) === null);
for (const valor of [87000, 61000, 10000, 44000, 140000, 113000, 200000]) {
  const r1 = e.comboRegaloBruto(catalogo, valor);
  const r2 = e.comboRegalo(catalogo, valor);
  const suma = (par) => (par ? par[0].precio + par[1].precio : null);
  verificar(`fuerza bruta y Map coinciden en existencia y suma para ${valor}`, (r1 === null) === (r2 === null) && (r2 === null || suma(r2) === valor));
}
const traza = [];
e.comboRegalo(catalogo, 87000, traza);
verificar("la versión optimizada visita a lo sumo una vez cada producto", traza.length <= catalogo.length);

console.log("productoEstrellaPorCiudad");
const estrellas = a.productoEstrellaPorCiudad(ventas);
console.log("  ", JSON.stringify(estrellas));
verificar("un producto por cada una de las 4 ciudades", Object.keys(estrellas).length === 4);
verificar("Medellín → Origen Huila 500 g (2)", estrellas["Medellín"].producto === "Origen Huila 500 g" && estrellas["Medellín"].veces === 2);
verificar("Bogotá → Origen Nariño 250 g (3)", estrellas["Bogotá"].producto === "Origen Nariño 250 g" && estrellas["Bogotá"].veces === 3);
verificar("Cali (empate 1-1) → Prensa francesa, la primera que apareció", estrellas["Cali"].producto === "Prensa francesa");
verificar("Pereira → Origen Huila 500 g", estrellas["Pereira"].producto === "Origen Huila 500 g");
verificar("arreglo vacío → {}", iguales(a.productoEstrellaPorCiudad([]), {}));

console.log("primerClienteUnico");
verificar("Día 1 → C04", a.primerClienteUnico(ventas) === "C04");
verificar("todos repetidos → null", a.primerClienteUnico([{ cliente: "A" }, { cliente: "A" }]) === null);
verificar("arreglo vacío → null", a.primerClienteUnico([]) === null);

resumen();
