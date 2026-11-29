import "server-only";
import type { Tx } from "./db";

export interface CategoryOption { id: number; name: string; group: string }

/**
 * Categorías que se pueden asignar a un producto, con el nombre de su grupo.
 * Los grupos (categorías que tienen hijas) no se devuelven: solo ordenan la lista.
 */
export function loadCategoryOptions(tx: Tx) {
  return tx<CategoryOption[]>`
    select c.id, c.name::text as name, coalesce(g.name::text, 'Otras categorías') as group
    from public.categories c
    left join public.categories g on g.id = c.parent_id
    where not exists (select 1 from public.categories h where h.parent_id = c.id)
    order by coalesce(g.sort_order, 9999), g.name, c.sort_order, c.name`;
}
