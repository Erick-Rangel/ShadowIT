import { solve, demo } from "../shared/engine.mjs";
// Cambiar los precios evita medir aciertos de caché al construir cada curva.
for (const [count, dense] of [
  [5, false],
  [6, false],
  [20, false],
  [20, true],
]) {
  const times = [];
  let args, result;
  for (let j = 0; j < 16; j++) {
    const rows = dense
      ? Array.from({ length: 50 }, (_, i) => [
          10 + (i % 20),
          0,
          0,
          10 + j,
          "App " + i,
          Math.floor(1048575 * Math.abs(Math.sin(i + 1))),
        ])
      : [
          ...demo,
          ...Array.from({ length: count - 3 }, (_, i) => [
            5,
            3,
            0,
            10 + j,
            "Extra " + i,
            8 << i,
          ]),
        ];
    args = { rows, min: Array(count).fill(0), review: false, budget: 0 };
    const start = performance.now();
    result = solve(args);
    if (j > 0) times.push(performance.now() - start);
  }
  const start = performance.now();
  for (let budget = 0; budget < 1000; budget++) solve({ ...args, budget });
  const elapsed = performance.now() - start;
  console.log({
    perfiles: count,
    aplicaciones: args.rows.length,
    estimada: result.estimated,
    medianaMs: times.sort((a, b) => a - b)[7].toFixed(2),
    milConsultasMs: elapsed.toFixed(2),
  });
}
