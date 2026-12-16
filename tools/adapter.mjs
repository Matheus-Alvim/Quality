// Contrato experimental, fora do site. Só aceita a ordenação de fatos validados.
export function prepare(facts, infer) {
  const controller = new AbortController();
  const signal = controller.signal;
  const result = (async () => {
    if (
      !infer ||
      facts.some(
        (f) =>
          !["valid", "above", "missing"].includes(f.id) ||
          !Number.isSafeInteger(f.n) ||
          f.n < 0,
      )
    )
      return null;
    try {
      const ids = await Promise.race([
        infer(
          facts.map(({ id, n }) => ({ id, n })),
          signal,
        ),
        new Promise((resolve) =>
          signal.addEventListener("abort", () => resolve(null), { once: true }),
        ),
      ]);
      if (
        signal.aborted ||
        !Array.isArray(ids) ||
        ids.length !== facts.length ||
        new Set(ids).size !== facts.length
      )
        return null;
      const index = new Map(facts.map((f) => [f.id, f]));
      if (!ids.every((id) => index.has(id))) return null;
      return ids.map((id) => index.get(id));
    } catch {
      return null;
    }
  })();
  return { result, cancel: () => controller.abort() };
}
