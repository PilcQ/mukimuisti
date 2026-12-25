'use strict';
/* Värin perusteella ehdottaminen. Kuvat ovat laskettuja: muki kädessä tummaa taustaa vasten. Aja: node --test */
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const PALETTE = new Function(html.split('/* VARIT:alku */')[1].split('/* VARIT:loppu */')[0] + 'return PALETTE;')();
const mugs = new Function('SRC', html.slice(html.indexOf('const MUG_CATALOG_DB'), html.indexOf('const SAMPLES')) + 'return MUG_CATALOG_DB;')('');
const N = 48, rgb = hex => [0,2,4].map(i => parseInt(hex.slice(i, i+2), 16));
const colors = m => m.colors.split(' ').map(x => { const [h, s] = x.split(':'); return [rgb(h), +s]; });
const rank = (...photos) => { const P = PALETTE.mix(photos.map(d => PALETTE.ofPhoto(d, N))); return mugs.map(m => [m, PALETTE.likeness(P, PALETTE.ofText(m.colors))]).sort((a, b) => b[1] - a[1]).map(r => r[0]); };

/* Mukin värit pystyraitoina oikeissa osuuksissa. light = valon väri, esim. keltainen lamppu [1, .88, .7] */
function photo(m, light = [1, 1, 1]){
  const d = new Uint8ClampedArray(N * N * 4), list = colors(m), sum = list.reduce((t, c) => t + c[1], 0);
  for (let i = 0; i < N * N; i++) {
    const x = (i % N) / N, y = Math.floor(i / N) / N;
    let c = [14, 10, 8];                                                   // tausta
    if (x < .25 && y > .3 || x > .85 && y > .6) c = [176, 120, 92];        // käsi
    if (x > .2 && x < .85 && y > .12 && y < .9) {                          // muki, raidat toistuvat
      let at = ((x - .2) / .65 * 3 + y * 2) % 1 * sum; c = list.find(([, s]) => (at -= s) < 0)?.[0] || list[0][0];
      if (y < .17) c = [250, 249, 246];                                    // valkoinen reuna
    }
    c.forEach((v, k) => { d[i*4+k] = v * light[k]; }); d[i*4+3] = 255;
  }
  return d;
}

test('jokaisella luettelon mukilla on värit, ja osuudet ovat noin sata prosenttia', () => {
  for (const m of mugs) { const s = colors(m).reduce((t, c) => t + c[1], 0); assert.ok(s >= 90 && s <= 104 && colors(m).every(c => c[0].every(v => v >= 0)), `${m.name}: ${s}`); }
});
for (const [light, name] of [[[1, 1, 1], 'päivänvalossa'], [[1, .88, .7], 'keltaisen lampun valossa'], [[.6, .5, .38], 'hämärässä']])
  test(`oikea muki on neljän ehdotuksen joukossa ${name}, vaikka käsi näkyy kuvassa`, () => {
    for (const m of mugs) { const at = rank(photo(m, light)).indexOf(m); assert.ok(at < 4, `${m.name}: sija ${at + 1}`); }
  });
test('kaksi kuvaa lasketaan yhteen', () => {
  const m = mugs.find(x => x.id === 'muumipappa-harmaa'); assert.ok(rank(photo(m), photo(m, [1, .88, .7])).indexOf(m) < 4);
});
test('kokonaan musta kuva ei kaada vertailua', () => {
  assert.equal(rank(new Uint8ClampedArray(N * N * 4)).length, mugs.length);
});
test('jokaisella luettelon mukilla on tuotekuva', () => {
  for (const m of mugs) assert.match(m.img, /^wp-content\/uploads\/\d{4}\/\d\d\/[\w.-]+\.(jpe?g|png|webp)$/, m.name);
});
test('iso valkoinen hahmo ja puhelimen kylläiset värit eivät peitä mukin pohjaväriä', () => {
  /* Oikea puhelinkuva Muumimamma aprikoosi -mukista toiselta puolelta, 16 × 16 väriruutua (#rgb) */
  const px = `
    e90e90f90fa0fa0fa0fa0cb9edbedba85e90e90d80c80a60
    e90e90f90fa0fa0fa0fa0edbedbedbedbe91e90d80c70a60
    e90e90876fa0fa1fa1fa2cb9edbedbedbba7e90d80c80960
    e90ea1864d92fa0fa1ea2fdcedbedbedbdcae91d80c70850
    e80ea0a97c93fa0fa0b83dbaedbedbedbecbb84d80c70850
    e91e91952b72fb1c92ecbfdcedbedbedbecbca8d80c70640
    e92d92dcbedbc93edbfdcedbedbedbedbecadcad80c70530
    d81e92964976b97fecfdcedbba8edbedbecadcab85c70420
    d81d82976976b97ecbfecedbedbedbedbecadcaca9c70310
    d83da7b86b95974a87da4fb2edbedbecbdcadcacb9b70a54
    d74b84a86a97a87a87fecedbedbedbecadbab98932a61a43
    d97ca8942952952952a97edbedbdcadcab98a55743961733
    ca9775b98964853976ca9754ba9b98b98a87a76a98951211
    a43b73776665665564464b21b98b21933543ba8976850b65
    b54c71553553652762731854921866932987665754741843
    a53b61753b71a71852810632611522875654543643431000`.replace(/\s/g, ''), m = mugs.find(x => x.id === 'muumimamma-aprikoosi'), d = new Uint8ClampedArray(N * N * 4);
  for (let i = 0; i < N * N; i++) {
    const at = (Math.floor(i / N / 3) * 16 + Math.floor(i % N / 3)) * 3;
    for (let k = 0; k < 3; k++) d[i*4+k] = parseInt(px[at+k], 16) * 17;
    d[i*4+3] = 255;
  }
  const at = rank(d).indexOf(m); assert.ok(at < 4, `sija ${at + 1}`);
});
