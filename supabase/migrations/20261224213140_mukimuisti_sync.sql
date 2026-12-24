-- MukiMuisti: kirjautuneen käyttäjän mukit tilillä, jotta sama kokoelma näkyy kaikilla laitteilla.
--
-- Supabase-projekti on yhteinen toisten sovellusten kanssa (malli: Penkistä Nousee), joten kaikki on erillään:
--   * taulut ovat omassa skeemassa mukimuisti, jota rajapinta (Data API) ei näytä
--   * sovellus käyttää tauluja vain public.mukimuisti_*-funktioiden kautta
-- Poisto: drop function public.mukimuisti_sync, public.mukimuisti_delete_account ja drop schema mukimuisti cascade.
--
-- Yhdistäminen:
--   * jokaisella mukilla on muutoksen aika (at, ms), ja uusin muutos voittaa. Poisto on muutos muiden joukossa,
--     ja poistetusta jää vain tunniste, jotta muki ei palaa toiselta laitteelta
--   * jokainen muutos saa tilin seuraavan numeron (seq), ja laite hakee vain itselleen uudet numerot
--   * epoch vaihtuu, kun tilin mukit poistetaan. Silloin muut laitteet eivät lähetä vanhoja mukejaan takaisin

create schema mukimuisti;
revoke all on schema mukimuisti from public;

create table mukimuisti.accounts (
  user_id uuid primary key references auth.users (id) on delete cascade,
  epoch uuid not null default gen_random_uuid(),
  seq bigint not null default 0
);

create table mukimuisti.mugs (
  user_id uuid not null references mukimuisti.accounts (user_id) on delete cascade,
  id text not null check (char_length(id) between 1 and 100),
  data jsonb,   -- muki kuten sovelluksen clean-funktiossa, null = poistettu
  at bigint not null,
  seq bigint not null,
  primary key (user_id, id)
);
create index mugs_user_id_seq_idx on mukimuisti.mugs (user_id, seq);

-- Ilman sääntöjä kukaan ei pääse riveihin suoraan. Ainoa reitti ovat alla olevat funktiot.
alter table mukimuisti.accounts enable row level security;
alter table mukimuisti.mugs enable row level security;

/* Tallentaa laitteen muutokset ja palauttaa muiden laitteiden muutokset numeron p_since jälkeen.
   p_changes: [{ id, at, data }], data on null, kun muki on poistettu. Jos kuva ei ole laitteella, data on ilman
   photo-kenttää ja tilillä oleva kuva säilyy.
   Vastaus: { epoch, seq, more, acks: [{ id, at }], rows: [{ id, at, data }] } tai { reset: true }, kun tilin mukit on poistettu.
   p_user on tili, jolle laite luulee lähettävänsä. Se estää mukien päätymisen väärälle tilille, jos käyttäjä vaihtui. */
create function public.mukimuisti_sync(p_user uuid, p_epoch uuid, p_since bigint, p_changes jsonb)
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  page constant int := 15;
  max_bytes constant bigint := 60 * 1024 * 1024;   -- tilin mukit yhteensä, noin 600 kuvaa
  me uuid := auth.uid();
  acc mukimuisti.accounts;
  old mukimuisti.mugs;
  c record;
  c_at bigint;
  c_data jsonb;
  acks jsonb := '[]';
  done text[] := '{}';
  found_rows jsonb;
  has_more boolean;
begin
  if me is null or p_user is distinct from me then raise exception 'wrong user' using errcode = '42501'; end if;
  if jsonb_typeof(p_changes) is distinct from 'array' or jsonb_array_length(p_changes) > 100 then
    raise exception 'bad changes' using errcode = '22023';
  end if;

  if p_epoch is null then   -- laite liittyy tiliin: haetaan ensin kaikki, lähetetään vasta sitten
    if jsonb_array_length(p_changes) > 0 then raise exception 'epoch missing' using errcode = '22023'; end if;
    insert into mukimuisti.accounts (user_id) values (me) on conflict do nothing;
  end if;

  if jsonb_array_length(p_changes) > 0 then
    -- Rivin lukitus laittaa saman käyttäjän laitteet jonoon, joten numerot valmistuvat järjestyksessä.
    select * into acc from mukimuisti.accounts a where a.user_id = me for update;
  else
    select * into acc from mukimuisti.accounts a where a.user_id = me;
  end if;
  if acc.user_id is null or (p_epoch is not null and acc.epoch <> p_epoch) then
    return jsonb_build_object('reset', true);
  end if;

  for c in select e.item ->> 'id' as id, e.item -> 'data' as data, (e.item ->> 'at')::numeric as at
           from jsonb_array_elements(p_changes) as e (item) loop
    c_data := nullif(c.data, 'null'::jsonb);
    if c.id is null or c.at is null or (c_data is not null and jsonb_typeof(c_data) <> 'object')
       or length(c_data::text) > 700000 then
      raise exception 'bad mug' using errcode = '22023';
    end if;
    c_at := greatest(0, least(c.at, floor(extract(epoch from clock_timestamp()) * 1000)));   -- edellä käyvä kello ei saa estää myöhempiä muutoksia
    select * into old from mukimuisti.mugs m where m.user_id = me and m.id = c.id;
    if old.id is null or c_at > old.at then
      if c_data is not null and not c_data ? 'photo' and old.data ? 'photo' then
        c_data := c_data || jsonb_build_object('photo', old.data -> 'photo');
      end if;
      acc.seq := acc.seq + 1;
      insert into mukimuisti.mugs as m (user_id, id, data, at, seq) values (me, c.id, c_data, c_at, acc.seq)
      on conflict (user_id, id) do update set data = excluded.data, at = excluded.at, seq = excluded.seq;
    elsif c_at < old.at then
      continue;   -- toisen laitteen muutos on uudempi, ja laite saa sen vastauksen riveissä
    end if;
    acks := acks || jsonb_build_object('id', c.id, 'at', c_at);
    done := done || c.id;
  end loop;

  if cardinality(done) > 0 then
    update mukimuisti.accounts a set seq = acc.seq where a.user_id = me;
    if jsonb_path_exists(p_changes, '$[*] ? (@.data != null)')
       and (select sum(pg_column_size(m.data)) from mukimuisti.mugs m where m.user_id = me) > max_bytes then
      raise exception 'account full' using errcode = 'P0001';
    end if;
  end if;

  with next as (
    select m.id, m.at, m.data, m.seq, row_number() over (order by m.seq) as n
    from (select * from mukimuisti.mugs x
          where x.user_id = me and x.seq > p_since and x.id <> all (done)
          order by x.seq limit page + 1) m
  )
  select coalesce(jsonb_agg(jsonb_build_object('id', id, 'at', at, 'data', data) order by seq) filter (where n <= page), '[]'),
    count(*) > page,
    case when count(*) > page then max(seq) filter (where n <= page) else greatest(acc.seq, p_since) end
  into found_rows, has_more, acc.seq
  from next;

  return jsonb_build_object('epoch', acc.epoch, 'seq', acc.seq, 'more', has_more, 'acks', acks, 'rows', found_rows);
end;
$$;

/* Poistaa käyttäjän mukit palvelimelta. Kirjautumistili on yhteinen Penkistä Nousee -sovelluksen kanssa,
   joten se poistetaan vain, jos käyttäjällä ei ole tietoja siellä. Lisää tähän uudet samaa kirjautumista käyttävät sovellukset. */
create function public.mukimuisti_delete_account() returns void
language plpgsql security definer set search_path = ''
as $$
declare
  me uuid := auth.uid();
begin
  if me is null then raise exception 'not signed in' using errcode = '42501'; end if;
  delete from mukimuisti.accounts where user_id = me;
  delete from auth.users u where u.id = me
    and not exists (select 1 from penkki.profiles p where p.user_id = me)
    and not exists (select 1 from penkki.sync_state s where s.user_id = me);
end;
$$;

-- Supabase antaa uusille public-funktioille oletuksena oikeudet kaikille rooleille, joten ne poistetaan ensin.
revoke execute on function public.mukimuisti_sync(uuid, uuid, bigint, jsonb), public.mukimuisti_delete_account() from public, anon, authenticated;
grant execute on function public.mukimuisti_sync(uuid, uuid, bigint, jsonb), public.mukimuisti_delete_account() to authenticated;
