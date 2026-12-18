import { test } from "node:test";
import assert from "node:assert/strict";
import { parseNum, isValidSet, validSets, workoutHasData, ensureFitness, defaultFitness, workoutKey } from "../js/fitness/model.js";
import { e1rm, movingAverage, linearRegression } from "../js/fitness/analytics.js";

test("parseNum akzeptiert Komma und Punkt, sonst null", () => {
  assert.equal(parseNum("62,5"), 62.5);
  assert.equal(parseNum("62.5"), 62.5);
  assert.equal(parseNum(" 80 "), 80);
  assert.equal(parseNum(""), null);
  assert.equal(parseNum(null), null);
  assert.equal(parseNum("abc"), null);
  assert.equal(parseNum("Infinity"), null);
});

test("Ein Satz zählt erst mit Wiederholungen > 0 (kg darf leer sein)", () => {
  assert.equal(isValidSet({ kg: null, reps: 8 }), true);
  assert.equal(isValidSet({ kg: 50, reps: 0 }), false);
  assert.equal(isValidSet({ kg: 50, reps: null }), false);
  assert.equal(isValidSet(null), false);
  assert.deepEqual(validSets([{ kg: 50, reps: 5 }, { kg: 50, reps: null }, null]), [{ kg: 50, reps: 5 }]);
  assert.equal(workoutHasData({ sets: { a: [{ kg: 1, reps: 0 }], b: [] } }), false);
  assert.equal(workoutHasData({ sets: { a: [{ kg: 1, reps: 3 }] } }), true);
});

test("e1rm nach Epley", () => {
  assert.equal(e1rm(100, 1), 100);
  assert.ok(Math.abs(e1rm(100, 5) - 100 * (1 + 5 / 30)) < 1e-9);
  assert.equal(e1rm(80, 0), 0);
  assert.equal(e1rm(null, 10), 0);
});

test("movingAverage und linearRegression", () => {
  assert.deepEqual(movingAverage([2, 4, 6, 8], 2), [2, 3, 5, 7]);
  assert.equal(linearRegression([{ x: 1, y: 1 }]), null);
  const r = linearRegression([{ x: 0, y: 1 }, { x: 1, y: 3 }, { x: 2, y: 5 }]);
  assert.ok(Math.abs(r.slope - 2) < 1e-9, "Steigung 2");
});

test("ensureFitness repariert kaputte oder fehlende Daten", () => {
  for (const kaputt of [undefined, null, {}, { fitness: null }, { fitness: "x" }, { fitness: { version: 1 } }]) {
    const data = kaputt === undefined ? {} : kaputt === null ? {} : JSON.parse(JSON.stringify(kaputt));
    const f = ensureFitness(data);
    const fit = f || data.fitness;
    assert.ok(fit && Array.isArray(fit.exercises) && Array.isArray(fit.templates), "Übungen und Vorlagen vorhanden");
  }
});

test("defaultFitness hat Übungen und Vorlagen, workoutKey ist stabil", () => {
  const f = defaultFitness();
  assert.ok(f.exercises.length > 0);
  assert.ok(f.templates.length > 0);
  assert.equal(workoutKey("2026-09-24", "push"), "2026-09-24_push");
});
