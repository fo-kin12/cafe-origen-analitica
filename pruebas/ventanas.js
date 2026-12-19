const { ventasDiarias } = require("../src/datos");
const { catalogo } = require("../src/catalogo");
const e = require("../src/estrategias");
const { verificar, iguales, resumen } = require("./verificar");

console.log("mejorSemana");
const bruta = e.mejorSemanaBruta(ventasDiarias, 7);
const ventana = e.mejorSemana(ventasDiarias, 7);
console.log(`   septiembre: inicia el día ${ventana.inicio + 1}, total ${ventana.total} mil`);
verificar("septiembre: ventana deslizante = fuerza bruta", iguales(bruta, ventana));
verificar("la mejor semana de septiembre inicia el día 24 con 3.670 mil", ventana.inicio === 23 && ventana.total === 3670);
const azar = Array.from({ length: 100000 }, () => 200 + Math.floor(Math.random() * 600));
let t = process.hrtime.bigint();
const rb = e.mejorSemanaBruta(azar, 7);
const msBruta = Number(process.hrtime.bigint() - t) / 1e6;
t = process.hrtime.bigint();
const rv = e.mejorSemana(azar, 7);
const msVentana = Number(process.hrtime.bigint() - t) / 1e6;
console.log(`   100.000 días: bruta ${msBruta.toFixed(2)} ms · ventana ${msVentana.toFixed(2)} ms`);
verificar("100.000 días al azar: ventana deslizante = fuerza bruta", iguales(rb, rv));
verificar("k mayor que el número de días → null", e.mejorSemana([1, 2, 3], 7) === null && e.mejorSemanaBruta([1, 2, 3], 7) === null);
verificar("k igual al número de días → la única ventana", iguales(e.mejorSemana([1, 2, 3], 3), { total: 6, inicio: 0 }));

console.log("parMasCercano");
const nombres = (r) => (r ? r.productos.map((p) => p.producto) : null);
const p100 = e.parMasCercano(catalogo, 100000);
const p140 = e.parMasCercano(catalogo, 140000);
console.log(`   100.000 → ${nombres(p100).join(" + ")} = ${p100.total}`);
console.log(`   140.000 → ${nombres(p140).join(" + ")} = ${p140.total}`);
verificar("100.000 → Filtros de papel x100 + Origen Huila 1 kg = 97.000", p100.total === 97000 && iguales(nombres(p100), ["Filtros de papel x100", "Origen Huila 1 kg"]));
verificar("140.000 → suma exacta 140.000", p140.total === 140000);
verificar("40.000 → null (el par más barato cuesta 44.000)", e.parMasCercano(catalogo, 40000) === null);
let nuncaSupera = true;
for (let presupuesto = 0; presupuesto <= 250000; presupuesto += 1000) {
  const r = e.parMasCercano(catalogo, presupuesto);
  let mejorBruto = null;
  for (let i = 0; i < catalogo.length; i++)
    for (let j = i + 1; j < catalogo.length; j++) {
      const s = catalogo[i].precio + catalogo[j].precio;
      if (s <= presupuesto && (mejorBruto === null || s > mejorBruto)) mejorBruto = s;
    }
  if ((r === null ? null : r.total) !== mejorBruto || (r && r.total > presupuesto)) nuncaSupera = false;
}
verificar("para 251 presupuestos nunca supera y coincide con la fuerza bruta", nuncaSupera);
const antes = catalogo.map((p) => p.producto).join(",");
e.parMasCercano(catalogo, 100000);
verificar("no modifica el orden del catálogo", catalogo.map((p) => p.producto).join(",") === antes);

resumen();
