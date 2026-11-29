-- =====================================================================
--  Más categorías, organizadas en grupos (pedido de la dueña, nov. 2026).
--  · Se conservan las 8 categorías existentes y sus productos.
--  · Los grupos son categorías «padre» (parent_id): solo ordenan la lista,
--    no se les asignan productos (lo impide el trigger de abajo).
--  · Idempotente: se puede ejecutar más de una vez.
-- =====================================================================

-- 1) Grupos (slug con prefijo «grupo-»)
insert into public.categories (name, slug, sort_order) values
  ('Ropa',                  'grupo-ropa',      10),
  ('Ropa interior y fajas', 'grupo-interior',  20),
  ('Calzado',               'grupo-calzado',   30),
  ('Carteras y bultos',     'grupo-bolsos',    40),
  ('Accesorios y bisutería','grupo-accesorios',50),
  ('Belleza',               'grupo-belleza',   60)
on conflict do nothing;

-- 2) Categorías originales (si aún no existen, p. ej. en una instalación nueva) y categorías nuevas
insert into public.categories (name, slug, sort_order) values
  ('Blusas', 'blusas', 0), ('Vestidos', 'vestidos', 0), ('Jeans', 'jeans', 0), ('Pantalones', 'pantalones', 0),
  ('Chaquetas', 'chaquetas', 0), ('Calzados', 'calzados', 0), ('Perfumes', 'perfumes', 0), ('Accesorios', 'accesorios', 0),
  ('Gorras', 'gorras', 0), ('Carteras', 'carteras', 0), ('Fajas moldeadoras', 'fajas-moldeadoras', 0),
  ('Ropa interior', 'ropa-interior', 0), ('Tenis', 'tenis', 0), ('Poloche de hombre', 'poloche-de-hombre', 0),
  ('Poloche de mujer', 'poloche-de-mujer', 0), ('Ropa deportiva', 'ropa-deportiva', 0), ('Sandalias', 'sandalias', 0),
  ('Zapatillas', 'zapatillas', 0), ('Bultos y mochilas', 'bultos-y-mochilas', 0), ('Cinturones', 'cinturones', 0),
  ('Medias', 'medias', 0), ('Relojes', 'relojes', 0), ('Lentes', 'lentes', 0),
  ('Bisutería y accesorios', 'bisuteria-y-accesorios', 0), ('Trajes de baño', 'trajes-de-bano', 0),
  ('Pantalones cortos', 'pantalones-cortos', 0), ('Faldas cortas', 'faldas-cortas', 0), ('Licras', 'licras', 0),
  ('Enterizos', 'enterizos', 0), ('Conjuntos', 'conjuntos', 0)
on conflict do nothing;

-- 3) Cada categoría (existente o nueva) a su grupo, con su orden dentro del grupo
with plan(slug, grupo, orden) as (values
  ('blusas','grupo-ropa',1), ('poloche-de-mujer','grupo-ropa',2), ('poloche-de-hombre','grupo-ropa',3),
  ('vestidos','grupo-ropa',4), ('enterizos','grupo-ropa',5), ('conjuntos','grupo-ropa',6),
  ('jeans','grupo-ropa',7), ('pantalones','grupo-ropa',8), ('pantalones-cortos','grupo-ropa',9),
  ('faldas-cortas','grupo-ropa',10), ('licras','grupo-ropa',11), ('ropa-deportiva','grupo-ropa',12),
  ('chaquetas','grupo-ropa',13), ('trajes-de-bano','grupo-ropa',14),
  ('ropa-interior','grupo-interior',1), ('fajas-moldeadoras','grupo-interior',2), ('medias','grupo-interior',3),
  ('calzados','grupo-calzado',1), ('tenis','grupo-calzado',2), ('sandalias','grupo-calzado',3), ('zapatillas','grupo-calzado',4),
  ('carteras','grupo-bolsos',1), ('bultos-y-mochilas','grupo-bolsos',2),
  ('accesorios','grupo-accesorios',1), ('bisuteria-y-accesorios','grupo-accesorios',2), ('gorras','grupo-accesorios',3),
  ('cinturones','grupo-accesorios',4), ('relojes','grupo-accesorios',5), ('lentes','grupo-accesorios',6),
  ('perfumes','grupo-belleza',1)
)
update public.categories c
set parent_id = g.id, sort_order = plan.orden
from plan join public.categories g on g.slug = plan.grupo
where c.slug = plan.slug;

-- 4) Un producto siempre va en una categoría, nunca en un grupo
create or replace function app.guard_product_category() returns trigger
language plpgsql set search_path = '' as $$
begin
  if exists (select 1 from public.categories where parent_id = new.category_id) then
    raise exception 'Elija una categoría específica, no un grupo (por ejemplo «Blusas» en lugar de «Ropa»).' using errcode = '22023';
  end if;
  return new;
end $$;

drop trigger if exists products_guard_category on public.products;
create trigger products_guard_category
  before insert or update of category_id on public.products
  for each row execute function app.guard_product_category();
