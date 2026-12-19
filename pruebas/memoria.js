const { generarVentas, CIUDADES } = require("../src/generador");
const { ventas } = require("../src/datos");
const a = require("../src/analitica");
const { verificar, resumen } = require("./verificar");

const grandes = generarVentas(10000);

console.log("Cadena vs. una pasada");
for (const ciudad of CIUDADES) {
  const r1 = a.totalCiudadCadena(grandes, ciudad);
  const r2 = a.totalCiudadUnaPasada(grandes, ciudad);
  verificar(`10.000 ventas · ${ciudad}: ${r1.toLocaleString("es-CO")} = ${r2.toLocaleString("es-CO")}`, r1 === r2);
}
verificar('muestra del Día 1 · "medellín" = 356.000 en ambas', a.totalCiudadCadena(ventas, "medellín") === 356000 && a.totalCiudadUnaPasada(ventas, "medellín") === 356000);
verificar("arreglo vacío = 0 en ambas", a.totalCiudadCadena([], "Cali") === 0 && a.totalCiudadUnaPasada([], "Cali") === 0);

const conteo = { recorridos: 0, arreglos: 0 };
const espia = (arr) =>
  new Proxy(arr, {
    get(obj, prop) {
      if (["map", "filter"].includes(prop)) {
        return (...args) => {
          conteo.recorridos++;
          conteo.arreglos++;
          return espia(Array.prototype[prop].apply(obj, args));
        };
      }
      if (prop === "reduce") {
        return (...args) => {
          conteo.recorridos++;
          return Array.prototype.reduce.apply(obj, args);
        };
      }
      return obj[prop];
    },
  });
a.totalCiudadCadena(espia(grandes), "Cali");
console.log(`   cadena: ${conteo.recorridos} recorridos, ${conteo.arreglos} arreglos intermedios`);
verificar("la cadena hace 4 recorridos y crea 3 arreglos intermedios", conteo.recorridos === 4 && conteo.arreglos === 3);

resumen();
