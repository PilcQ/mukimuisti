-- Testaa mukien synkronoinnin palvelinpuolen. Kaikki perutaan lopuksi (rollback).
-- Aja kantaan, jossa migraatiot ovat: psql -v ON_ERROR_STOP=1 -f tests/mukimuisti_sync.sql
begin;

insert into auth.users (id, is_sso_user, is_anonymous) values
  ('00000000-0000-4000-8000-00000000000a', false, false),
  ('00000000-0000-4000-8000-00000000000b', false, false);
insert into penkki.sync_state (user_id, seq) values ('00000000-0000-4000-8000-00000000000b', 1);

create function pg_temp.login(who text) returns void language sql as $$
  select set_config('request.jwt.claims',
    json_build_object('sub', '00000000-0000-4000-8000-00000000000' || who, 'role', 'authenticated')::text, true);
$$;

set local role authenticated;
do $$
declare
  a constant uuid := '00000000-0000-4000-8000-00000000000a';
  b constant uuid := '00000000-0000-4000-8000-00000000000b';
  e uuid;
  eb uuid;
  r jsonb;
  n int := 0;
  since bigint := 0;
begin
  perform pg_temp.login('a');
  r := public.mukimuisti_sync(a, null, 0, '[]');
  e := (r ->> 'epoch')::uuid;
  assert r ->> 'seq' = '0' and r -> 'rows' = '[]' and r ->> 'more' = 'false', 'alussa tyhjä';
  r := public.mukimuisti_sync(a, e, 0, '[{"id":"m1","at":100,"data":{"name":"Eka","photo":"kuva"}},{"id":"m2","at":100,"data":{"name":"Toka"}}]');
  assert r ->> 'seq' = '2' and jsonb_array_length(r -> 'acks') = 2 and r -> 'rows' = '[]', 'lisäys kuitataan eikä omaa kaiuteta';
  r := public.mukimuisti_sync(a, e, 0, '[]');
  assert jsonb_array_length(r -> 'rows') = 2, 'toinen laite saa mukit';

  r := public.mukimuisti_sync(a, e, 2, '[{"id":"m1","at":200,"data":{"name":"Uusi nimi"}}]');
  assert public.mukimuisti_sync(a, e, 2, '[]') #> '{rows,0,data}' = '{"name":"Uusi nimi","photo":"kuva"}', 'puuttuva photo-kenttä säilyttää kuvan';
  r := public.mukimuisti_sync(a, e, 2, '[{"id":"m1","at":150,"data":{"name":"Vanhempi"}}]');
  assert r -> 'acks' = '[]' and r #>> '{rows,0,data,name}' = 'Uusi nimi', 'vanhempi muutos häviää ja laite saa uudemman';
  r := public.mukimuisti_sync(a, e, 3, '[{"id":"m1","at":300,"data":{"name":"Ilman kuvaa","photo":""}}]');
  assert public.mukimuisti_sync(a, e, 3, '[]') #>> '{rows,0,data,photo}' = '', 'kuvan voi poistaa';

  r := public.mukimuisti_sync(a, e, 4, '[{"id":"m2","at":400,"data":null}]');
  r := public.mukimuisti_sync(a, e, 4, '[{"id":"m2","at":350,"data":{"name":"Toka"}}]');
  assert r -> 'rows' -> 0 -> 'data' = 'null', 'poisto voittaa vanhemman muutoksen';
  r := public.mukimuisti_sync(a, e, 5, '[{"id":"m2","at":500,"data":{"name":"Toka"}}]');
  assert r #>> '{acks,0,id}' = 'm2', 'poiston voi kumota';
  r := public.mukimuisti_sync(a, e, 6, '[{"id":"m3","at":9e15,"data":{"name":"Tulevaisuus"}}]');
  assert (r #>> '{acks,0,at}')::numeric <= extract(epoch from clock_timestamp()) * 1000, 'edellä käyvä kello rajataan';

  -- Sivutus: kaikki tulevat perille kerran
  for i in 1..4 loop
    perform public.mukimuisti_sync(a, e, 0, (select jsonb_agg(jsonb_build_object('id', 's' || i || '-' || k, 'at', 1, 'data', '{"name":"x"}'::jsonb)) from generate_series(1, 10) k));
  end loop;
  loop
    r := public.mukimuisti_sync(a, e, since, '[]');
    n := n + jsonb_array_length(r -> 'rows');
    since := (r ->> 'seq')::bigint;
    exit when not (r ->> 'more')::boolean;
  end loop;
  assert n = 43, 'sivutus palauttaa kaikki mukit, nyt ' || n;

  begin
    perform public.mukimuisti_sync(a, e, 0, jsonb_build_array(jsonb_build_object('id', 'iso', 'at', 1, 'data', jsonb_build_object('photo', repeat('x', 700001)))));
    assert false, 'liian suuri muki hylätään';
  exception when invalid_parameter_value then null; end;

  perform pg_temp.login('b');
  r := public.mukimuisti_sync(b, null, 0, '[]');
  eb := (r ->> 'epoch')::uuid;
  assert r -> 'rows' = '[]', 'toisen mukit eivät näy';
  perform public.mukimuisti_sync(b, eb, 0, '[{"id":"m1","at":999,"data":null}]');
  begin
    perform public.mukimuisti_sync(a, e, 0, '[]');
    assert false, 'väärälle tilille ei synkronoida';
  exception when insufficient_privilege then null; end;
  perform public.mukimuisti_delete_account();
  assert public.mukimuisti_sync(b, eb, 1, '[{"id":"m9","at":1,"data":{"name":"x"}}]') = '{"reset": true}', 'poiston jälkeen vanha laite ei palauta mukeja';

  perform pg_temp.login('a');
  r := public.mukimuisti_sync(a, e, 0, '[]');
  assert jsonb_path_exists(r, '$.rows[*] ? (@.id == "m1" && @.data != null)'), 'toinen käyttäjä ei muuta mukia';
  begin
    execute 'select 1 from mukimuisti.mugs';
    assert false, 'tauluun ei pääse suoraan';
  exception when insufficient_privilege then null; end;
  perform public.mukimuisti_delete_account();
end $$;

set local role anon;
do $$
begin
  begin
    perform public.mukimuisti_sync(null, null, 0, '[]');
    assert false, 'kirjautumaton ei pääse mukeihin';
  exception when insufficient_privilege then null; end;
end $$;

reset role;
do $$
begin
  assert (select count(*) from mukimuisti.mugs where user_id::text like '00000000-0000-4000-8000-%') = 0, 'mukit poistuvat';
  assert not exists (select 1 from auth.users where id = '00000000-0000-4000-8000-00000000000a'), 'pelkkä MukiMuisti-tili poistuu';
  assert exists (select 1 from auth.users where id = '00000000-0000-4000-8000-00000000000b'), 'Penkistä Nousee -tili säilyy';
end $$;

rollback;
select 'Kaikki testit menivät läpi' as tulos;
