function comboRegaloBruto(catalogo, valor) {
  for (let i = 0; i < catalogo.length; i++) {
    for (let j = i + 1; j < catalogo.length; j++) {
      if (catalogo[i].precio + catalogo[j].precio === valor) return [catalogo[i], catalogo[j]];
    }
  }
  return null;
}

function comboRegalo(catalogo, valor, traza = null) {
  const vistos = new Map();
  for (const item of catalogo) {
    const complemento = valor - item.precio;
    const encontrado = vistos.get(complemento);
    if (traza) traza.push({ producto: item.producto, precio: item.precio, complemento, enMapa: [...vistos.keys()], encontrado: encontrado ? encontrado.producto : null });
    if (encontrado) return [encontrado, item];
    if (!vistos.has(item.precio)) vistos.set(item.precio, item);
  }
  return null;
}

function mejorSemanaBruta(dias, k = 7) {
  if (k <= 0 || k > dias.length) return null;
  let mejor = null;
  for (let inicio = 0; inicio + k <= dias.length; inicio++) {
    let suma = 0;
    for (let j = inicio; j < inicio + k; j++) suma += dias[j];
    if (mejor === null || suma > mejor.total) mejor = { total: suma, inicio };
  }
  return mejor;
}

function mejorSemana(dias, k = 7, traza = null) {
  if (k <= 0 || k > dias.length) return null;
  let ventana = 0;
  for (let i = 0; i < k; i++) ventana += dias[i];
  let mejor = { total: ventana, inicio: 0 };
  if (traza) traza.push({ inicio: 0, entra: null, sale: null, total: ventana });
  for (let i = k; i < dias.length; i++) {
    ventana += dias[i] - dias[i - k];
    if (traza) traza.push({ inicio: i - k + 1, entra: dias[i], sale: dias[i - k], total: ventana });
    if (ventana > mejor.total) mejor = { total: ventana, inicio: i - k + 1 };
  }
  return mejor;
}

function parMasCercano(catalogo, presupuesto, traza = null) {
  const ordenados = [...catalogo].sort((a, b) => a.precio - b.precio);
  let izq = 0;
  let der = ordenados.length - 1;
  let mejor = null;
  while (izq < der) {
    const suma = ordenados[izq].precio + ordenados[der].precio;
    const cabe = suma <= presupuesto;
    if (cabe && (mejor === null || suma > mejor.total)) mejor = { productos: [ordenados[izq], ordenados[der]], total: suma };
    if (traza) traza.push({ izq: ordenados[izq].producto, der: ordenados[der].producto, suma, accion: cabe ? "cabe → izq++" : "se pasa → der--" });
    if (suma === presupuesto) break;
    if (cabe) izq++;
    else der--;
  }
  return mejor;
}

module.exports = { comboRegaloBruto, comboRegalo, mejorSemanaBruta, mejorSemana, parMasCercano };
