const pesos = (n) => "$" + Math.round(n).toLocaleString("es-CO");
const linea = (ancho = 60) => "─".repeat(ancho);
const titulo = (texto) => `\n${texto}\n${linea()}`;

module.exports = { pesos, linea, titulo };
