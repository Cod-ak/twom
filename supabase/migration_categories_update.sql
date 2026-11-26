-- Normalize legacy product categories to the 12 canonical TWOM categories/collections
update public.products set category = 'Tees' where lower(trim(category)) in ('tees & tanks', 'tees', 'tee');
update public.products set category = 'Sweatshirts' where lower(trim(category)) in ('sweatshirt', 'sweatshirts');
update public.products set category = 'Jackets' where lower(trim(category)) in ('outerwear', 'jacket', 'jackets');
update public.products set category = 'Caps' where lower(trim(category)) in ('accessories', 'cap', 'caps');
update public.products set category = 'Native Wears' where lower(trim(category)) in ('native wear', 'native wears');
update public.products set category = 'LSID Collection' where lower(trim(category)) in ('lsid', 'lsid collection');
update public.products set category = 'Demon Caster Collection' where lower(trim(category)) in ('demon caster', 'demon caster collection');
