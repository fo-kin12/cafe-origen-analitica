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

module.exports = { comboRegaloBruto, comboRegalo };
