'use strict';
/* Mukien yhdistäminen laitteen ja tilin välillä. Aja: node --test */
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const SYNC = new Function(html.split('/* SYNC:alku */')[1].split('/* SYNC:loppu */')[0] + 'return SYNC;')();
const norm = s => s.toLowerCase().trim();
const clean = m => ({id:'', catalogId:'', name:'', character:'', years:'', color:'', tint:'', motif:'', min:null, max:null, priceYear:null, paid:null, codes:[], condition:'', sticker:false, photo:'', photoLater:false, notes:'', url:'', qty:1, added:1, sample:false, ...m});
const mug = (id, name = id, more = {}) => clean({id, name, ...more});

/* Pieni palvelin samoilla säännöillä kuin supabase/migrations */
function server(){
  let seq = 0; const rows = new Map();
  return {rows, sync(since, sent){
    const acks = [];
    for (const c of sent) { const o = rows.get(c.id); if (o && c.at < o.at) continue; if (!o || c.at > o.at) rows.set(c.id, {id:c.id, at:c.at, data:c.data && {...(o?.data?.photo && !('photo' in c.data) ? {photo:o.data.photo} : {}), ...c.data}, seq:++seq}); acks.push({id:c.id, at:c.at}); }
    return JSON.parse(JSON.stringify({epoch:'e', seq, acks, rows:[...rows.values()].filter(r => r.seq > since && !acks.some(a => a.id === r.id))}));
  }};
}
const join = (srv, mugs, merge = false, now = 1000) => { const r = srv.sync(0, []); return SYNC.attach('u', mugs, new Map(r.rows.map(x => [x.id, x])), r, merge, now, clean, norm); };
const round = (srv, d) => { const sent = SYNC.batch(d.sync, d.mugs); return SYNC.apply(d.sync, d.mugs, sent, srv.sync(d.sync.seq, sent), clean); };
const edit = (d, mugs, now) => ({mugs, sync:SYNC.track(d.sync, d.mugs, mugs, now)});
const names = d => d.mugs.map(m => m.name).sort().join();

test('kahden laitteen eri kokoelmat yhdistyvät eikä mitään katoa', () => {
  const s = server(); let a = round(s, join(s, [mug('1', 'A'), mug('2', 'B')])), b = round(s, join(s, [mug('3', 'C')])); a = round(s, a);
  assert.equal(names(a), 'A,B,C'); assert.equal(names(b), 'A,B,C'); assert.equal(a.sync.pending.length + b.sync.pending.length, 0);
});
test('sama muki eri tunnisteella: yhdistäminen säilyttää tiedot, erikseen pitäminen molemmat', () => {
  const s = server(); round(s, join(s, [mug('1', 'Pikku Myy', {notes:'kirppis', qty:2})]));
  const local = [mug('9', 'pikku myy', {photo:'kuva', notes:'lahja', paid:5})];
  const b = round(s, join(s, local, true)); assert.equal(b.mugs.length, 1);
  assert.deepEqual([b.mugs[0].id, b.mugs[0].photo, b.mugs[0].notes, b.mugs[0].paid, b.mugs[0].qty], ['1', 'kuva', 'kirppis\nlahja', 5, 2]);
  assert.equal(join(s, local, false).mugs.length, 2);
});
test('poisto siirtyy eikä poistettu palaa', () => {
  const s = server(); let a = round(s, join(s, [mug('1'), mug('2')])), b = round(s, join(s, []));
  a = round(s, edit(a, a.mugs.filter(m => m.id !== '1'), 2000)); b = round(s, b); assert.equal(names(b), '2'); assert.equal(names(round(s, a)), '2');
});
test('poiston kumoaminen palauttaa mukin kaikille', () => {
  const s = server(); let a = round(s, join(s, [mug('1')])), b = round(s, join(s, [])); const old = a.mugs;
  a = round(s, edit(a, [], 2000)); b = round(s, b); a = round(s, edit(a, old, 2001)); assert.equal(names(round(s, b)), '1');
});
test('ilman verkkoa tehdyistä muutoksista uusin voittaa molemmilla', () => {
  const s = server(); let a = round(s, join(s, [mug('1')])), b = round(s, join(s, []));
  b = edit(b, [mug('1', 'Uudempi')], 3000); a = edit(a, [mug('1', 'Vanhempi')], 2000);
  b = round(s, b); a = round(s, a); b = round(s, b); assert.equal(names(a), 'Uudempi'); assert.equal(names(b), 'Uudempi'); assert.equal(a.sync.pending.length, 0);
});
test('jäljessä käyvä kello ei hukkaa muutosta, joka perustuu uudempaan', () => {
  const s = server(); const a = round(s, join(s, [mug('1')], false, 5000)); let b = round(s, join(s, []));
  b = round(s, edit(b, [mug('1', 'Muokattu')], 10)); assert.equal(names(round(s, a)), 'Muokattu');
});
test('lähetyksen aikana tehty muutos jää lähetettäväksi', () => {
  const s = server(); let a = join(s, [mug('1')]); const sent = SYNC.batch(a.sync, a.mugs), res = s.sync(0, sent);
  a = edit(a, [mug('1', 'Kesken')], 2000); a = SYNC.apply(a.sync, a.mugs, sent, res, clean);
  assert.deepEqual(a.sync.pending, ['1']); assert.equal(names(a), 'Kesken');
});
test('esimerkkimukeja ei lähetetä', () => {
  const s = server(); let a = join(s, [mug('1', 'E', {sample:true})]); assert.equal(a.sync.pending.length, 0); assert.equal(a.mugs.length, 1);
  a = edit(a, [], 2000); assert.equal(a.sync.pending.length, 0);
});
test('laitteelle mahtumaton kuva säilyy tilillä, kun mukia muokataan', () => {
  const s = server(); round(s, join(s, [mug('1', 'A', {photo:'kuva'})])); let b = join(s, []);
  b = {...b, mugs:SYNC.dropPhotos(b.mugs, b.received, b.sync.pending)}; assert.equal(b.mugs[0].photoLater, true);
  assert.equal(SYNC.track(b.sync, b.mugs, b.mugs, 2), b.sync, 'kuvan puuttuminen ei ole muutos');
  round(s, edit(b, [{...b.mugs[0], notes:'x'}], 2000)); assert.equal(s.rows.get('1').data.photo, 'kuva'); assert.equal(s.rows.get('1').data.notes, 'x');
});
test('isot kuvat lähtevät erissä', () => {
  const s = server(); let a = join(s, [1, 2, 3].map(i => mug('m' + i, 'n' + i, {photo:'x'.repeat(250000)})));
  assert.equal(SYNC.batch(a.sync, a.mugs).length, 1); for (let i = 0; i < 3; i++) a = round(s, a); assert.equal(a.sync.pending.length, 0);
});

test('toivelista synkronoituu laitteiden välillä, ja poistettu toive poistuu muualtakin', () => {
  const name = id => id.toUpperCase(), pack = (m, w) => SYNC.pack(m, w, name, clean), own = clean({id:'a', name:'Oma'});
  const empty = {owner:'u', epoch:'e', seq:0, at:{}, pending:[]};
  const sync = SYNC.track(empty, pack([own], []), pack([own], ['mörkö']), 5), sent = SYNC.batch(sync, pack([own], ['mörkö']));
  assert.deepEqual(sent.map(c => c.id), ['toive:mörkö']);
  const got = SYNC.apply(empty, pack([], []), [], {epoch:'e', seq:1, acks:[], rows:sent}, clean);
  assert.deepEqual(SYNC.unpack(got.mugs), {mugs:[], wishes:['mörkö']});
  const gone = SYNC.track(got.sync, got.mugs, pack([], []), 9);
  assert.deepEqual(SYNC.batch(gone, pack([], [])).map(c => [c.id, c.data]), [['toive:mörkö', null]]);
});
test('toive ei sekoitu samannimiseen omaan mukiin', () => {
  const own = clean({id:'a', name:'Mörkö', catalogId:'morko'}), items = SYNC.pack([own], ['morko'], () => 'Mörkö', clean);
  assert.deepEqual(SYNC.unpack(items), {mugs:[own], wishes:['morko']});
  assert.deepEqual(SYNC.twins([own], new Map(items.slice(1).map(m => [m.id, {at:1, data:m}])), x => x.toLowerCase()), []);
});
