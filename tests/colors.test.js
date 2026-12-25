'use strict';
/* Värin perusteella ehdottaminen. Kuvat ovat laskettuja: muki kädessä tummaa taustaa vasten. Aja: node --test */
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const HUE_RANK = new Function(html.split('/* VARIT:alku */')[1].split('/* VARIT:loppu */')[0] + 'return HUE_RANK;')();
const mugs = new Function('SRC', html.slice(html.indexOf('const MUG_CATALOG_DB'), html.indexOf('const SAMPLES')) + 'return MUG_CATALOG_DB;')('').filter(m => m.tint);
const N = 48, rgb = hex => [1,3,5].map(i => parseInt(hex.slice(i, i+2), 16));

/* light = valon väri, esim. keltainen lamppu [1, .88, .7] */
function photo(tint, light = [1, 1, 1]){
  const d = new Uint8ClampedArray(N * N * 4);
  for (let i = 0; i < N * N; i++) {
    const x = (i % N) / N, y = Math.floor(i / N) / N;
    let c = [14, 10, 8];                                                   // tausta
    if (x < .25 && y > .3 || x > .85 && y > .6) c = [176, 120, 92];        // käsi
    if (x > .2 && x < .85 && y > .12 && y < .9) c = tint;                  // muki
    if (x > .4 && x < .65 && y > .3 && y < .8) c = [248, 246, 240];        // valkoinen hahmo
    if (x > .4 && x < .65 && y > .2 && y < .3) c = [15, 15, 15];           // musta hattu
    c.forEach((v, k) => { d[i*4+k] = v * light[k]; }); d[i*4+3] = 255;
  }
  return d;
}
const near = (a, b) => { const p = HUE_RANK.lab(...a), q = HUE_RANK.lab(...b); return Math.hypot(...p.map((v, k) => v - q[k])); };
const place = (m, light) => HUE_RANK.rank(photo(rgb(m.tint), light), N, mugs).filter(x => x === m || near(rgb(x.tint), rgb(m.tint)) > 12).indexOf(m);

test('jokaisen mukin oma väri on neljän ehdotuksen joukossa, vaikka käsi näkyy kuvassa', () => {
  for (const m of mugs) assert.ok(place(m) < 4, `${m.name}: sija ${place(m) + 1}`);
});
test('keltainen lamppu ei muuta harmaata mukia ruskeaksi', () => {
  const first = HUE_RANK.rank(photo(rgb('#9aa3ad'), [1, .88, .7]), N, mugs).slice(0, 2).map(m => m.color);
  assert.deepEqual(first, ['harmaa', 'harmaa']);
});
test('jokaisen mukin väri löytyy myös lampun valossa', () => {
  for (const m of mugs) assert.ok(place(m, [1, .88, .7]) < 4, `${m.name}: sija ${place(m, [1, .88, .7]) + 1}`);
});
test('kokonaan musta kuva ei kaada vertailua', () => {
  assert.equal(HUE_RANK.rank(new Uint8ClampedArray(N * N * 4), N, mugs).length, mugs.length);
});
