const { ventas } = require("./datos");
const a = require("./analitica");

const casos = [
  ["totalVendido", () => a.totalVendido(ventas), () => a.totalVendidoM(ventas)],
  ["unidadesVendidas", () => a.unidadesVendidas(ventas), () => a.unidadesVendidasM(ventas)],
  ["ventaMayor", () => a.ventaMayor(ventas), () => a.ventaMayorM(ventas)],
  ["ticketPromedio", () => a.ticketPromedio(ventas), () => a.ticketPromedioM(ventas)],
  ["totalVendido([])", () => a.totalVendido([]), () => a.totalVendidoM([])],
  ["ventaMayor([])", () => a.ventaMayor([]), () => a.ventaMayorM([])],
  ["ticketPromedio([])", () => a.ticketPromedio([]), () => a.ticketPromedioM([])],
];
for (const ciudad of ["Medellín", "Bogotá", "Cali", "Pereira", " medellín ", "Tunja"]) {
  casos.push([`ventasPorCiudad("${ciudad}")`, () => a.ventasPorCiudad(ventas, ciudad), () => a.ventasPorCiudadM(ventas, ciudad)]);
}

console.log("Ciclo vs. método (mismos datos)\n");
let diferentes = 0;
for (const [nombre, conCiclo, conMetodo] of casos) {
  const r1 = conCiclo();
  const r2 = conMetodo();
  const igual = JSON.stringify(r1) === JSON.stringify(r2);
  if (!igual) diferentes++;
  const mostrar = (r) => (r !== null && typeof r === "object" ? `id ${r.id}` : r);
  console.log(`  ${igual ? "OK        " : "DIFERENTE "} ${nombre.padEnd(28)} ciclo=${mostrar(r1)}  método=${mostrar(r2)}`);
}
console.log(diferentes === 0 ? "\nTodos los pares coinciden." : `\n${diferentes} par(es) DIFERENTE(S).`);
if (diferentes > 0) process.exitCode = 1;
