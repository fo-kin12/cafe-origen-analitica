let ok = 0;
let fallas = 0;

function verificar(descripcion, condicion) {
  if (condicion) {
    ok++;
    console.log(`  OK    ${descripcion}`);
  } else {
    fallas++;
    console.log(`  FALLA ${descripcion}`);
  }
}

const iguales = (a, b) => JSON.stringify(a) === JSON.stringify(b);

function resumen() {
  console.log(`\nResultado: ${ok} OK, ${fallas} FALLA`);
  if (fallas > 0) process.exitCode = 1;
  return { ok, fallas };
}

module.exports = { verificar, iguales, resumen };
