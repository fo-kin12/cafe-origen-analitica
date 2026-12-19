const { ventas } = require("../src/datos");
const a = require("../src/analitica");
const { verificar, iguales, resumen } = require("./verificar");

console.log("clientesRecurrentes (versión original, O(n²))");
verificar("con los 12 datos del Día 1 devuelve C01, C02 y C03", iguales(a.clientesRecurrentes(ventas), ["C01", "C02", "C03"]));
verificar("arreglo vacío → []", a.clientesRecurrentes([]).length === 0);
verificar("sin repetidos → []", a.clientesRecurrentes(ventas.slice(0, 3)).length === 0);

const cinco = ["A", "B", "A", "C", "B"].map((cliente, i) => ({ id: i + 1, cliente }));
let comparaciones = 0;
for (let i = 0; i < cinco.length; i++) for (let j = i + 1; j < cinco.length; j++) comparaciones++;
verificar("con 5 ventas hace 10 comparaciones = 5·4/2", comparaciones === 10);
verificar("traza de 5 ventas → A, B", iguales(a.clientesRecurrentes(cinco), ["A", "B"]));

resumen();
