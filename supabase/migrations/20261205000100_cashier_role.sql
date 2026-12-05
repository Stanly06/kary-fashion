-- =====================================================================
--  Rol «Cajera»: solo registra ventas y facturas.
--  En la base de datos tiene los mismos límites que una empleada
--  (no ve costos, ganancias ni proveedores; descuento máximo de empleadas).
--  La aplicación además le muestra solo Ventas y Facturación.
-- =====================================================================
insert into public.roles (code, name, description, is_staff)
values ('cashier', 'Cajera', 'Solo registra ventas y facturas. No ve costos, inventario, proveedores ni finanzas.', true)
on conflict (code) do update set name = excluded.name, description = excluded.description, is_staff = true;

create or replace function app.is_staff() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(app.current_role() in ('owner', 'admin', 'employee', 'cashier'), false)
$$;
