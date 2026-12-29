create table messages (id text primary key, email text not null, data jsonb not null);
alter table messages enable row level security;
grant select, insert, update, delete on messages to anon, authenticated;
create policy "admin messages" on messages for all using (is_admin()) with check (is_admin());

-- Customers cannot read the table. They send and look up through these two functions.
create function send_message(customer_name text, customer_email text, body text)
returns text language plpgsql security definer set search_path = public as $$
declare new_id text := 'MSG-' || floor(extract(epoch from clock_timestamp()) * 1000)::bigint || '-' || left(replace(gen_random_uuid()::text, '-', ''), 8);
begin
  if coalesce(trim(customer_name), '') = '' or coalesce(customer_email, '') not like '%@%'
     or coalesce(trim(body), '') = '' or length(customer_name || customer_email) > 200 or length(body) > 1000 then
    raise exception 'Check your name, email and message';
  end if;
  insert into messages values (new_id, lower(trim(customer_email)), jsonb_build_object(
    'id', new_id, 'sender', trim(customer_name), 'email', lower(trim(customer_email)), 'avatar', '/favicon.svg',
    'status', 'Open', 'unread', true,
    'thread', jsonb_build_array(jsonb_build_object('from', 'customer', 'text', trim(body),
      'time', to_char(now() at time zone 'utc', 'Mon DD, YYYY HH12:MI AM') || ' UTC'))));
  return new_id;
end $$;

create function read_message(message_id text, message_email text) returns jsonb
language sql stable security definer set search_path = public as
$$ select data from messages where id = trim(message_id) and email = lower(trim(message_email)) $$;
