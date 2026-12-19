const { generarVentas } = require("./generador");
const ins = require("./instrumentadas");

const TAMANOS = [100, 1000, 10000, 100000];
const FUNCIONES = [
  ["primeraVenta", ins.primeraVentaContado],
  ["totalVendido", ins.totalVendidoContado],
  ["ventaMayor", ins.ventaMayorContado],
  ["totalPorCiudad", ins.totalPorCiudadContado],
];

function medir(tamanos = TAMANOS) {
  const filas = [];
  for (const n of tamanos) {
    const ventas = generarVentas(n);
    const fila = { n };
    for (const [nombre, fn] of FUNCIONES) {
      const contador = { operaciones: 0 };
      fn(ventas, contador);
      fila[nombre] = contador.operaciones;
    }
    filas.push(fila);
  }
  return filas;
}

if (require.main === module) {
  console.log("Operaciones básicas (visitas + comparaciones) según n\n");
  const filas = medir();
  console.table(filas);
  console.log("Factor de crecimiento cuando n se multiplica por 10:");
  for (let i = 1; i < filas.length; i++) {
    const partes = FUNCIONES.map(([nombre]) => `${nombre} ×${(filas[i][nombre] / filas[i - 1][nombre]).toFixed(1)}`);
    console.log(`  ${filas[i - 1].n} → ${filas[i].n}: ${partes.join(" · ")}`);
  }
}

module.exports = { medir };
