import { test } from "node:test";
import assert from "node:assert/strict";
import { displayLogin, toLoginEmail } from "../src/lib/usernames.ts";

test("un usuario sin @ se convierte en el correo interno", () => {
  assert.equal(toLoginEmail(" Cajera001 "), "cajera001@usuarios.kary-fashion.app");
  assert.equal(toLoginEmail("Karinafernandez519@gmail.com"), "karinafernandez519@gmail.com");
  assert.equal(toLoginEmail("a b"), null);
  assert.equal(displayLogin("cajera001@usuarios.kary-fashion.app"), "Usuario: cajera001");
  assert.equal(displayLogin("ana@gmail.com"), "ana@gmail.com");
});
