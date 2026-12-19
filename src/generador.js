const PRODUCTOS = [
  { producto: "Origen Nariño 250 g", precio: 26000 },
  { producto: "Origen Huila 500 g", precio: 42000 },
  { producto: "Origen Sierra 500 g", precio: 45000 },
  { producto: "Filtros de papel x100", precio: 18000 },
  { producto: "Taza de cerámica", precio: 35000 },
  { producto: "Origen Huila 1 kg", precio: 79000 },
  { producto: "Prensa francesa", precio: 95000 },
  { producto: "Molino manual", precio: 120000 },
];
const CIUDADES = ["Medellín", "Bogotá", "Cali", "Pereira", "Barranquilla", "Bucaramanga"];

const entero = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
const elegir = (lista) => lista[Math.floor(Math.random() * lista.length)];

function generarVentas(n) {
  const clientes = Math.max(1, Math.floor(n / 3));
  const ventas = [];
  for (let i = 0; i < n; i++) {
    const { producto, precio } = elegir(PRODUCTOS);
    ventas.push({
      id: i + 1,
      fecha: `2026-09-${String(entero(1, 30)).padStart(2, "0")}`,
      cliente: `C${String(entero(1, clientes)).padStart(6, "0")}`,
      producto,
      ciudad: elegir(CIUDADES),
      cantidad: entero(1, 5),
      precio,
    });
  }
  return ventas;
}

module.exports = { generarVentas, PRODUCTOS, CIUDADES };
