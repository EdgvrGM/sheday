-- =============================================================
-- Sheday: endurecimiento posterior al login por WhatsApp.
-- Ejecutar en Supabase > SQL Editor después de confirmar los flujos de Auth.
-- Si un texto existente supera los límites, corrígelo y vuelve a ejecutar;
-- la transacción revierte todos los cambios ante cualquier error.
-- =============================================================

begin;

-- El celular verificado solo puede venir de auth.users.phone. No confiar en
-- raw_user_meta_data.phone, que el cliente puede elegir al registrarse por correo.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, phone, address)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    public.normalize_phone(new.phone),
    coalesce(new.raw_user_meta_data ->> 'address', '')
  );
  return new;
end;
$$;

-- Ya no se usa desde que el login dejó de buscar correos por celular.
drop function if exists public.auth_email_for_phone(text);

-- Límites de texto alineados con los máximos que acepta la aplicación.
alter table public.profiles
  add constraint profiles_full_name_length_check check (char_length(full_name) <= 80),
  add constraint profiles_phone_length_check check (char_length(phone) <= 10),
  add constraint profiles_address_length_check check (char_length(address) <= 300);

alter table public.orders
  add constraint orders_customer_name_length_check check (char_length(customer_name) <= 80),
  add constraint orders_customer_phone_length_check check (char_length(customer_phone) <= 10),
  add constraint orders_delivery_address_length_check check (char_length(delivery_address) <= 300),
  add constraint orders_notes_length_check check (char_length(notes) <= 300),
  add constraint orders_admin_notes_length_check check (char_length(admin_notes) <= 1000);

alter table public.products
  add constraint products_name_length_check check (char_length(name) <= 120),
  add constraint products_description_length_check check (char_length(description) <= 2000);

-- Evita recorrer order_items para cada consulta o borrado por estas FK.
create index if not exists order_items_product_id_idx on public.order_items (product_id);
create index if not exists order_items_variant_id_idx on public.order_items (variant_id);

-- Evaluar auth.uid() / is_admin() una vez por sentencia, no una vez por fila.
drop policy "perfil propio: leer" on public.profiles;
create policy "perfil propio: leer" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()));

drop policy "perfil propio: editar" on public.profiles;
create policy "perfil propio: editar" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()))
  with check (id = (select auth.uid()) or (select public.is_admin()));

drop policy "settings: admin edita" on public.store_settings;
create policy "settings: admin edita" on public.store_settings
  for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy "categorias: admin" on public.categories;
create policy "categorias: admin" on public.categories
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy "productos: leer activos" on public.products;
create policy "productos: leer activos" on public.products
  for select to anon, authenticated
  using (is_active or (select public.is_admin()));

drop policy "productos: admin" on public.products;
create policy "productos: admin" on public.products
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy "imagenes: admin" on public.product_images;
create policy "imagenes: admin" on public.product_images
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy "variantes: admin" on public.product_variants;
create policy "variantes: admin" on public.product_variants
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy "pedidos: leer propios" on public.orders;
create policy "pedidos: leer propios" on public.orders
  for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));

drop policy "pedidos: admin edita" on public.orders;
create policy "pedidos: admin edita" on public.orders
  for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy "items: leer propios" on public.order_items;
create policy "items: leer propios" on public.order_items
  for select to authenticated
  using (
    (select public.is_admin())
    or exists (
      select 1 from public.orders o
      where o.id = order_id and o.user_id = (select auth.uid())
    )
  );

drop policy "fotos: admin sube" on storage.objects;
create policy "fotos: admin sube" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'product-images' and (select public.is_admin()));

drop policy "fotos: admin edita" on storage.objects;
create policy "fotos: admin edita" on storage.objects
  for update to authenticated
  using (bucket_id = 'product-images' and (select public.is_admin()))
  with check (bucket_id = 'product-images' and (select public.is_admin()));

drop policy "fotos: admin borra" on storage.objects;
create policy "fotos: admin borra" on storage.objects
  for delete to authenticated
  using (bucket_id = 'product-images' and (select public.is_admin()));

commit;
