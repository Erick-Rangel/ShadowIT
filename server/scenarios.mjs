import { validProgress } from "../shared/actions.mjs";
import { validLinks } from "../shared/prices.mjs";
import { createHash, randomUUID } from "node:crypto";
import { solve, validProfiles } from "../shared/engine.mjs";
const lifetime = 30 * 86400;
// Validar y reconstruir los objetos impide guardar campos adicionales de los archivos.
function clean(config, rows) {
  const { budget, review, min } = config;
  if (budget > 1000) throw Error();
  solve({ budget, review, min, rows });
  return { budget, review, min };
}
export function scenarioAPI(
  storage,
  now = () => Math.floor(Date.now() / 1000),
) {
  return async (input) => {
    const { token, action, id } = input || {};
    if (typeof token !== "string" || !/^[a-f0-9]{64}$/.test(token))
      return [400, {}];
    const owner = createHash("sha256").update(token).digest("hex");
    const time = now();
    const active = async () =>
      (await storage.list(owner))
        .filter((x) => x.expiresAt > time)
        .sort((a, b) => b.created - a.created);
    if (action === "list")
      return [
        200,
        {
          items: (await active()).map(({ id, name, created, expiresAt }) => ({
            id,
            name,
            created,
            expiresAt,
          })),
        },
      ];
    if (action === "save") {
      const { name, rows, current, alternative, unit, rate } = input;
      if (
        typeof name !== "string" ||
        !name.trim() ||
        name.length > 60 ||
        !["USD", "MXN"].includes(unit) ||
        !Number.isFinite(rate) ||
        rate <= 0 ||
        rate > 1000
      )
        return [400, {}];
      let config;
      try {
        const profiles = input.profiles ?? [],
          links = input.links ?? [];
        if (!validLinks(rows, links)) throw Error();
        if (
          !validProfiles(profiles) ||
          [current, alternative].some(
            (c) => c.min.length !== profiles.length + 3,
          )
        )
          throw Error();
        const progress = input.progress ?? [];
        if (!validProgress(rows, links, progress)) throw Error();
        config = {
          progress,
          links,
          profiles,
          sample: input.sample === true,
          current: clean(current, rows),
          alternative: clean(alternative, rows),
          unit,
          rate,
        };
      } catch {
        return [400, {}];
      }
      if ((await active()).length >= 10) return [409, {}];
      const item = {
        owner,
        id: randomUUID(),
        name: name.trim(),
        created: time,
        expiresAt: time + lifetime,
        ...config,
      };
      await storage.save(item, rows);
      return [201, { id: item.id }];
    }
    if (
      !["load", "delete"].includes(action) ||
      typeof id !== "string" ||
      !/^[a-f0-9-]{36}$/.test(id)
    )
      return [400, {}];
    const item = await storage.get(owner, id);
    if (!item || item.expiresAt <= time) return [404, {}];
    if (action === "delete") {
      await storage.remove(owner, id);
      return [200, {}];
    }
    const rows = await storage.inventory(owner, id);
    const { current, alternative, unit, rate, sample } = item;
    return [
      200,
      {
        progress: item.progress ?? [],
        links: item.links ?? [],
        profiles: item.profiles ?? [],
        rows,
        current,
        alternative,
        unit,
        rate,
        sample,
      },
    ];
  };
}
// En desarrollo las pruebas no requieren credenciales ni escriben en la cuenta.
export function memoryStore() {
  const items = new Map();
  return {
    list: (owner) =>
      [...items.values()].map((x) => x.item).filter((x) => x.owner === owner),
    save: (item, rows) => items.set(item.owner + item.id, { item, rows }),
    get: (owner, id) => items.get(owner + id)?.item,
    inventory: (owner, id) => items.get(owner + id).rows,
    remove: (owner, id) => items.delete(owner + id),
  };
}
