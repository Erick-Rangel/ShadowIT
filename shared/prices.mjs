import { nameOf } from "./engine.mjs";
// Tarifas públicas estadounidenses en centavos por licencia y mes.
// Cada revisión debe comprobar importe, modalidad y unidad en la página enlazada.
export const checked = "2026-12-11";
const sources = {
  GitHub: "https://github.com/pricing",
  Slack: "https://slack.com/pricing",
  Zendesk: "https://www.zendesk.com/pricing/",
  Notion: "https://www.notion.com/pricing",
  Figma: "https://www.figma.com/pricing/",
  Adobe: "https://www.adobe.com/creativecloud/business/teams/plans.html",
};
export const prices = [
  ["gh-team", "GitHub", "Team", 400, "month"],
  ["sl-pro-m", "Slack", "Pro", 875, "month"],
  ["sl-pro-y", "Slack", "Pro", 725, "year"],
  ["sl-biz-m", "Slack", "Business+", 1800, "month"],
  ["sl-biz-y", "Slack", "Business+", 1500, "year"],
  ["zd-team", "Zendesk", "Support Team", 1900, "year"],
  ["zd-suite", "Zendesk", "Suite Team", 5500, "year"],
  ["zd-pro", "Zendesk", "Suite Professional", 11500, "year"],
  ["zd-team-m", "Zendesk", "Support Team", 2500, "month"],
  ["zd-suite-m", "Zendesk", "Suite Team", 6900, "month"],
  ["zd-pro-m", "Zendesk", "Suite Professional", 14900, "month"],
  ["no-plus", "Notion", "Plus", 1000, "year"],
  ["no-biz", "Notion", "Business", 2000, "year"],
  ["fg-full", "Figma", "Professional · Full", 1600, "year"],
  ["fg-dev", "Figma", "Professional · Dev", 1200, "year"],
  ["fg-collab", "Figma", "Professional · Collab", 300, "year"],
  ["fg-org", "Figma", "Organization · Full", 5500, "year"],
  ["ad-cc", "Adobe", "Creative Cloud Pro", 9999, "commit"],
  ["ad-ps", "Adobe", "Photoshop", 3799, "commit"],
  ["ad-ac", "Adobe", "Acrobat Pro", 2399, "commit"],
].map(([id, app, plan, cents, term]) => ({
  id,
  app,
  plan,
  cents,
  term,
  url: sources[app],
}));
export const samplePrices = ["sl-pro-y", "no-plus", "fg-full", "ad-cc"];
export const matches = (name, p) => name.toLowerCase() === p.app.toLowerCase();
export function label(p, t) {
  const term =
    p.term === "month"
      ? t("mensual", "monthly")
      : p.term === "year"
        ? t("anual", "annual")
        : t("equipos, anual con pago mensual", "teams, annual billed monthly");
  return p.plan + " · " + term;
}
export function validLinks(rows, links) {
  if (!Array.isArray(links) || links.length > prices.length) return false;
  const used = new Set();
  return links.every((id) => {
    const p = prices.find((x) => x.id === id);
    if (!p || used.has(p.app) || !rows.map(nameOf).some((n) => matches(n, p)))
      return false;
    used.add(p.app);
    return true;
  });
}
// Solo se comparan planes elegidos. Las diferencias negativas no compensan sobrecostos.
export function audit(rows, links) {
  const items = rows
    .flatMap((row, i) => {
      const name = nameOf(row, i),
        p = prices.find((x) => matches(name, x) && links.includes(x.id));
      if (!p) return [];
      const paid = Math.round(row[3] * 100),
        delta = paid - p.cents;
      return [
        {
          ...p,
          name,
          seats: row[0],
          paid,
          delta,
          percent: (100 * delta) / p.cents,
          excess: Math.max(0, delta) * row[0],
        },
      ];
    })
    .sort((a, b) => b.excess - a.excess);
  return {
    items,
    total: items.reduce((sum, p) => sum + p.excess, 0),
    flagged: items.filter((p) => p.excess > 0).length,
  };
}
