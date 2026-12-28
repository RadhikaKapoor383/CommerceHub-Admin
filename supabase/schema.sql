create table products (id text primary key, data jsonb not null);
create table orders (id text primary key, email text not null, data jsonb not null);
create table admins (user_id uuid primary key);
create sequence order_number start 10001;

alter table products enable row level security;
alter table orders enable row level security;
alter table admins enable row level security;  -- no policies: only the SQL editor can change it

create function is_admin() returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from admins where user_id = auth.uid()) $$;

create policy "read products" on products for select using (data->>'status' <> 'Draft' or is_admin());
create policy "admin products" on products for all using (is_admin()) with check (is_admin());
create policy "admin orders" on orders for all using (is_admin()) with check (is_admin());

-- Customers cannot write to the tables. Prices and stock are checked here, on the server.
create function place_order(customer_name text, customer_email text, address text, cart jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  line record; product jsonb; items jsonb := '[]'; total numeric := 0; qty int; left_over int;
  new_id text; today text := to_char(now() at time zone 'utc', 'YYYY-MM-DD'); result jsonb;
begin
  if coalesce(trim(customer_name), '') = '' or coalesce(trim(address), '') = ''
     or coalesce(customer_email, '') not like '%@%' or length(customer_name || customer_email || address) > 500 then
    raise exception 'Check your delivery details';
  end if;
  if jsonb_array_length(cart) not between 1 and 30 then raise exception 'Your cart is empty or too large'; end if;

  for line in select c->>'id' as id, sum((c->>'quantity')::int) as quantity
              from jsonb_array_elements(cart) c group by 1 order by 1 loop
    select data into product from products where id = line.id and data->>'status' <> 'Draft' for update;
    qty := line.quantity;
    if product is null or qty is null or qty < 1 then raise exception 'A product is no longer available'; end if;
    left_over := (product->>'stock')::int - qty;
    if left_over < 0 then raise exception 'Not enough stock for %', product->>'name'; end if;
    product := jsonb_set(product, '{stock}', to_jsonb(left_over));
    if left_over = 0 then product := jsonb_set(product, '{status}', '"Out of Stock"'); end if;
    update products set data = product where id = line.id;
    items := items || jsonb_build_object('name', product->>'name', 'quantity', qty, 'price', (product->>'price')::numeric);
    total := total + qty * (product->>'price')::numeric;
  end loop;

  new_id := 'ORD-' || nextval('order_number');
  result := jsonb_build_object('id', new_id, 'customerName', trim(customer_name), 'email', lower(trim(customer_email)),
    'address', trim(address), 'date', today, 'status', 'Pending', 'total', round(total, 2),
    'paymentMethod', 'Cash on delivery', 'items', items,
    'statusHistory', jsonb_build_array(jsonb_build_object('status', 'Pending', 'date', today || ' ' || to_char(now() at time zone 'utc', 'HH12:MI AM'))));
  insert into orders values (new_id, lower(trim(customer_email)), result);
  return result;
end $$;

create function track_order(order_id text, order_email text) returns jsonb
language sql stable security definer set search_path = public as
$$ select data from orders where id = upper(trim(order_id)) and email = lower(trim(order_email)) $$;
