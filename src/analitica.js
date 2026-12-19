const normalizar = (texto) => texto.trim().toLowerCase();

function valorVenta(venta) {
  return venta.cantidad * venta.precio;
}

function totalVendido(ventas) {
  let total = 0;
  for (const venta of ventas) {
    total += valorVenta(venta);
  }
  return total;
}

function unidadesVendidas(ventas) {
  let unidades = 0;
  for (const venta of ventas) {
    unidades += venta.cantidad;
  }
  return unidades;
}

function ventaMayor(ventas) {
  let mayor = null;
  for (const venta of ventas) {
    if (mayor === null || valorVenta(venta) > valorVenta(mayor)) {
      mayor = venta;
    }
  }
  return mayor;
}

function ticketPromedio(ventas) {
  let total = 0;
  let validas = 0;
  for (const venta of ventas) {
    if (venta.cantidad > 0) {
      total += valorVenta(venta);
      validas++;
    }
  }
  if (validas === 0) return 0;
  return total / validas;
}

function ventasPorCiudad(ventas, ciudad) {
  const buscada = normalizar(ciudad);
  let total = 0;
  for (const venta of ventas) {
    if (normalizar(venta.ciudad) === buscada) {
      total += valorVenta(venta);
    }
  }
  return total;
}

const nombreCiudad = (texto) =>
  normalizar(texto)
    .split(/\s+/)
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join(" ");

const totalVendidoM = (ventas) => ventas.map(valorVenta).reduce((suma, v) => suma + v, 0);

const unidadesVendidasM = (ventas) => ventas.reduce((suma, v) => suma + v.cantidad, 0);

const ventasPorCiudadM = (ventas, ciudad) =>
  ventas
    .filter((v) => normalizar(v.ciudad) === normalizar(ciudad))
    .reduce((suma, v) => suma + valorVenta(v), 0);

const ventaMayorM = (ventas) =>
  ventas.reduce((mayor, v) => (mayor === null || valorVenta(v) > valorVenta(mayor) ? v : mayor), null);

function ticketPromedioM(ventas) {
  const validas = ventas.filter((v) => v.cantidad > 0);
  return validas.length === 0 ? 0 : totalVendidoM(validas) / validas.length;
}

function totalPorCiudad(ventas) {
  return ventas.reduce((totales, v) => {
    const ciudad = nombreCiudad(v.ciudad);
    totales[ciudad] = (totales[ciudad] || 0) + valorVenta(v);
    return totales;
  }, {});
}

function unidadesPorProducto(ventas) {
  return ventas.reduce((unidades, v) => {
    unidades[v.producto] = (unidades[v.producto] || 0) + v.cantidad;
    return unidades;
  }, {});
}

function valorPorProducto(ventas) {
  return ventas.reduce((valores, v) => {
    valores[v.producto] = (valores[v.producto] || 0) + valorVenta(v);
    return valores;
  }, {});
}

function topProductosPorValor(ventas, k) {
  return Object.entries(valorPorProducto(ventas))
    .map(([producto, valor]) => ({ producto, valor }))
    .sort((a, b) => b.valor - a.valor)
    .slice(0, k);
}

const ventasDelDia = (ventas, fecha) => ventas.filter((v) => v.fecha === fecha);

function resumenGeneral(ventas) {
  return {
    ventas: ventas.length,
    validas: ventas.filter((v) => v.cantidad > 0).length,
    total: totalVendido(ventas),
    unidades: unidadesVendidas(ventas),
    ticket: ticketPromedio(ventas),
    mayor: ventaMayor(ventas),
  };
}

function clientesRecurrentes(ventas) {
  const recurrentes = [];
  for (let i = 0; i < ventas.length; i++) {
    for (let j = i + 1; j < ventas.length; j++) {
      if (ventas[i].cliente === ventas[j].cliente && !recurrentes.includes(ventas[i].cliente)) {
        recurrentes.push(ventas[i].cliente);
      }
    }
  }
  return recurrentes;
}

function totalCiudadCadena(ventas, ciudad) {
  const buscada = normalizar(ciudad);
  return ventas
    .map((v) => ({ ...v, ciudad: normalizar(v.ciudad) }))
    .filter((v) => v.ciudad === buscada)
    .map((v) => valorVenta(v))
    .reduce((suma, valor) => suma + valor, 0);
}

function totalCiudadUnaPasada(ventas, ciudad) {
  const buscada = normalizar(ciudad);
  let total = 0;
  for (const v of ventas) {
    if (normalizar(v.ciudad) === buscada) total += v.cantidad * v.precio;
  }
  return total;
}

const totalCiudad = totalCiudadUnaPasada;

function clientesRecurrentesSet(ventas) {
  const vistos = new Set();
  const recurrentes = new Set();
  for (const venta of ventas) {
    if (vistos.has(venta.cliente)) recurrentes.add(venta.cliente);
    else vistos.add(venta.cliente);
  }
  return [...recurrentes];
}

function comprasPorCliente(ventas) {
  const compras = new Map();
  for (const venta of ventas) {
    compras.set(venta.cliente, (compras.get(venta.cliente) || 0) + 1);
  }
  return compras;
}

function clientesRecurrentesMap(ventas) {
  const recurrentes = [];
  for (const [cliente, cantidad] of comprasPorCliente(ventas)) {
    if (cantidad > 1) recurrentes.push(cliente);
  }
  return recurrentes;
}

function productoEstrellaPorCiudad(ventas) {
  const conteo = new Map();
  for (const venta of ventas) {
    if (venta.cantidad <= 0) continue;
    const ciudad = nombreCiudad(venta.ciudad);
    if (!conteo.has(ciudad)) conteo.set(ciudad, new Map());
    const productos = conteo.get(ciudad);
    productos.set(venta.producto, (productos.get(venta.producto) || 0) + 1);
  }
  const estrellas = {};
  for (const [ciudad, productos] of conteo) {
    let mejor = null;
    let maximo = 0;
    for (const [producto, veces] of productos) {
      if (veces > maximo) {
        mejor = producto;
        maximo = veces;
      }
    }
    estrellas[ciudad] = { producto: mejor, veces: maximo };
  }
  return estrellas;
}

function primerClienteUnico(ventas) {
  const compras = comprasPorCliente(ventas);
  for (const venta of ventas) {
    if (compras.get(venta.cliente) === 1) return venta.cliente;
  }
  return null;
}

module.exports = {
  productoEstrellaPorCiudad,
  primerClienteUnico,
  clientesRecurrentesSet,
  comprasPorCliente,
  clientesRecurrentesMap,
  totalCiudadCadena,
  totalCiudadUnaPasada,
  totalCiudad,
  clientesRecurrentes,
  ventasDelDia,
  resumenGeneral,
  normalizar,
  nombreCiudad,
  totalVendidoM,
  unidadesVendidasM,
  ventasPorCiudadM,
  ventaMayorM,
  ticketPromedioM,
  totalPorCiudad,
  unidadesPorProducto,
  valorPorProducto,
  topProductosPorValor,
  valorVenta,
  totalVendido,
  unidadesVendidas,
  ventaMayor,
  ticketPromedio,
  ventasPorCiudad,
};
