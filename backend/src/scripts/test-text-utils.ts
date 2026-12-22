/**
 * Pruebas de truncarTexto: cortar texto sin partir emojis.
 * `String.slice` corta por unidades UTF-16 y puede dejar medio emoji (un
 * surrogate suelto) que rompe UTF-8 en quien lo recibe (JARVIS, WhatsApp).
 * Uso: node -r ts-node/register/transpile-only src/scripts/test-text-utils.ts
 */
import assert from "node:assert/strict";
import { truncarTexto } from "../lib/text-utils";

let failures = 0;

function check(name: string, fn: () => void): void {
  try {
    fn();
    console.log(`PASS  ${name}`);
  } catch (err) {
    failures += 1;
    console.log(`FAIL  ${name} (${err instanceof Error ? err.message.replace(/\s+/g, " ") : String(err)})`);
  }
}

const tieneSurrogateSuelto = (s: string): boolean => /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/.test(s);

check("texto corto se devuelve igual", () => {
  assert.equal(truncarTexto("hola 😊", 300), "hola 😊");
});

check("corta texto ASCII al largo exacto", () => {
  assert.equal(truncarTexto("abcdef", 3), "abc");
});

check("no parte un emoji cuando el corte cae en medio", () => {
  // "ab😊": el emoji ocupa las unidades 2 y 3; cortar en 3 lo partiría
  const out = truncarTexto("ab😊cd", 3);
  assert.equal(out, "ab");
  assert.equal(tieneSurrogateSuelto(out), false);
});

check("conserva el emoji cuando cabe completo", () => {
  assert.equal(truncarTexto("ab😊cd", 4), "ab😊");
});

check("nunca excede el máximo en unidades UTF-16 (límites de Meta/DB)", () => {
  const largo = "😊".repeat(500);
  const out = truncarTexto(largo, 301);
  assert.ok(out.length <= 301);
  assert.equal(tieneSurrogateSuelto(out), false);
});

check("max 0 devuelve vacío", () => {
  assert.equal(truncarTexto("😊", 0), "");
});

if (failures > 0) {
  console.log(`\n${failures} prueba(s) fallaron`);
  process.exit(1);
}
console.log("\nTodas las pruebas pasaron");
