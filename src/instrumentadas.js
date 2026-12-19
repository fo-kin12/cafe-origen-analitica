const { valorVenta, nombreCiudad } = require("./analitica");

function totalVendidoContado(ventas, contador) {
  let total = 0;
  for (const venta of ventas) {
    contador.operaciones++;
    total += valorVenta(venta);
  }
  return total;
}

function ventaMayorContado(ventas, contador) {
  let mayor = null;
  for (const venta of ventas) {
    contador.operaciones++;
    contador.operaciones++;
    if (mayor === null || valorVenta(venta) > valorVenta(mayor)) mayor = venta;
  }
  return mayor;
}

function totalPorCiudadContado(ventas, contador) {
  const totales = {};
  for (const venta of ventas) {
    contador.operaciones++;
    const ciudad = nombreCiudad(venta.ciudad);
    contador.operaciones++;
    totales[ciudad] = (totales[ciudad] || 0) + valorVenta(venta);
  }
  return totales;
}

function primeraVentaContado(ventas, contador) {
  contador.operaciones++;
  return ventas.length > 0 ? ventas[0] : null;
}

module.exports = { totalVendidoContado, ventaMayorContado, totalPorCiudadContado, primeraVentaContado };
