/** Agrupa opciones { group } para un <select> con <optgroup>, respetando el orden recibido. */
export function groupOptions<T extends { group?: string }>(list: T[]): [string, T[]][] {
  const m = new Map<string, T[]>();
  for (const o of list) {
    const g = o.group ?? "";
    if (!m.has(g)) m.set(g, []);
    m.get(g)!.push(o);
  }
  return [...m.entries()];
}
