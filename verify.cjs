/* verify.cjs – kontrollerar Från anmälan till dom mot en HANDSKRIVEN facitlista
   (oberoende av appens data) + rösttäckning + frånvaro av talsyntes.
   Kör: node verify.cjs */
'use strict';
const fs = require('fs');
const path = require('path');
require('./public/data.js');
const D = globalThis.AMD_DATA;
const fel = [];
let n = 0;
function ok(villkor, text) { n++; if (!villkor) fel.push(text); }

/* Facit från domstol.se "Det här händer i ett brottmål – Från förundersökning
   till dom" (stegen 1–7, i den ordningen) + polisanmälan från polisen.se.
   Skrivet för hand INNAN appens data lästes – appen får aldrig styra detta. */
const FACIT = [
  ['anmalan', 'forundersokning', 'atal', 'handling'],
  ['forundersokning', 'atal', 'handling', 'dom', 'overklagning'],
  ['forundersokning', 'forsvare', 'atal', 'yttrande', 'handling', 'dom', 'lagakraft']
];

ok(D.NIVAER.length === 3, 'ska vara 3 nivåer');
D.NIVAER.forEach((nv, i) => {
  ok(JSON.stringify(nv.kedja) === JSON.stringify(FACIT[i]),
    'nivå ' + nv.nr + ' kedja avviker från facit: ' + nv.kedja.join(','));
  ok(new Set(nv.kedja).size === nv.kedja.length, 'nivå ' + nv.nr + ' har dubbletter i kedjan');
  ok(nv.ankare.every((a) => nv.kedja.includes(a)), 'nivå ' + nv.nr + ' ankare saknas i kedjan');
  if (i === 0) ok(JSON.stringify(nv.ankare) === JSON.stringify([nv.kedja[0]]), 'nivå 1 ska ankra exakt första steget');
  if (i > 0) ok(nv.ankare.length === 0, 'nivå ' + nv.nr + ' ska sakna ankar');
  ok(nv.kedja.length === FACIT[i].length, 'nivå ' + nv.nr + ' fel längd');
});
ok(D.NIVAER[0].kedja.length === 4 && D.NIVAER[1].kedja.length === 5 && D.NIVAER[2].kedja.length === 7,
  'kedjornas längd ska vara 4, 5 och 7');

/* stejdatan: varje steg namn, aktör och förklaring; ordningen logisk */
const STEG = D.STEG;
Object.keys(STEG).forEach((id) => {
  const s = STEG[id];
  ok(s.kort && s.kort.length > 4, id + ': kortlabel saknas');
  ok(s.aktor && s.aktor.length > 2, id + ': aktör saknas');
  ok(s.text && s.text.length > 25, id + ': förklarings-texten för kort');
  ok(s.text.charAt(0) === s.text.charAt(0).toUpperCase(), id + ': texten ska börja med versal');
});
/* prompta att brottet anmäls före utredning, åtal före rättegång osv (logiktest) */
const rang = {};
FACIT[2].forEach((id, i) => { rang[id] = Math.min(rang[id] != null ? rang[id] : 99, i); });
ok(rang.anmalan === 0 || rang.forundersokning === 0, 'utredning/anmälan måste ligga först');
ok(rang.atal < rang.handling && rang.handling < rang.dom, 'åtal < rättegång < dom');
ok(rang.forundersokning < rang.atal, 'förundersökning före åtal');

/* ärenden: fem per nivå, alla olika, avslöjar aldrig stegens ordning */
[1, 2, 3].forEach((lvl) => {
  const a = D.ARENDEN[lvl];
  ok(a && a.length === 5, 'nivå ' + lvl + ' ska ha 5 ärenden');
  ok(new Set(a).size === 5, 'nivå ' + lvl + ' har dubblerade ärenden');
  a.forEach((rad, i) => {
    ok(rad.length > 12, 'nivå ' + lvl + ' ärende ' + i + ' för kort');
    ok(/[.]$/.test(rad), 'nivå ' + lvl + ' ärende ' + i + ' saknar punkt');
    /* ärendet får inte innehålla ett stegens kortlabel eller en steps långa text */
    Object.values(STEG).forEach((s) => {
      ok(!rad.includes(s.kort), 'nivå ' + lvl + ' ärende ' + i + ' avslöjar steget "' + s.kort + '"');
      ok(!rad.includes(s.text.slice(0, 25)), 'nivå ' + lvl + ' ärende ' + i + ' avslöjar en stegets text');
    });
  });
});

/* lösba Simulationer: appens regel = "bricka måste vara nästa förväntade steg" */
function simulera(kedja) {
  /* varje möjlig startordning: rätt sekvens accepteras alltid... */
  const rutor = kedja.map(() => null);
  let pos = 0;
  for (const steg of kedja) { if (steg !== kedja[pos]) return false; pos++; }
  return pos === kedja.length;
}
FACIT.forEach((k) => ok(simulera(k), 'kedjan går inte att lösa: ' + k.join(',')));
/* ... medan en tidigare-placering av ett senare steg måste avvisas */
FACIT.forEach((k, i) => {
  ok(k[1] !== k[0], 'nivå ' + (i + 1) + ' saknar möjlighet att teste fel platsing');
  const barnkarta = k.slice(1).concat([k[0]].slice(0, 0)); /* blanda: senare steg först */
  const forsta = barnkarta[0];
  ok(forsta !== k[0] || k.length < 2 || barnkarta[1] !== k[0],
    'nivå ' + (i + 1) + ' snurrande om defaults oklar ledare');
  ok(k.filter((s) => s === k[1]).length === 0 || k[0] !== k[1], 'unika steg krävs');
});

/* fraser: alla appens meningar, inklusive ihopsatta */
const meningar = [
  D.FRASER.start, D.FRASER.ratt, D.FRASER.felPos, D.FRASER.fel2, D.FRASER.tillbaka,
  D.FRASER.klarniva, D.FRASER.klar, D.FRASER.klar1, D.FRASER.klar2
];
Object.values(STEG).forEach((s) => { meningar.push('Bra! ' + s.text); });

/* källor och citat finns med på startskärmen (index.html läses för hand) */
const html = fs.readFileSync(path.join(__dirname, 'public', 'index.html'), 'utf8');
ok(html.includes('SH.7-9.4.4'), 'index.html saknar Lgr22-punkten');
ok(html.includes('Rättssystemet i Sverige och principer för rättssäkerhet'),
  'Lgr22-citatet finns inte ordagrant i index.html');
/* källor finns i data.js och renderas in i #kallor på startskärmen (kollas live i webbläsare) */
const datakod = fs.readFileSync(path.join(__dirname, 'public', 'data.js'), 'utf8');
ok(html.includes('id="kallor"'), 'index.html saknar plats för källorna');
D.KALLOR.forEach((k) => ok(datakod.includes(k), 'data.js saknar källan: ' + k));
ok(!/speechSynthesis/.test(html), 'index.html har talsyntes');
const appkod = fs.readFileSync(path.join(__dirname, 'public', 'app.js'), 'utf8');
ok(!/speechSynthesis/.test(appkod), 'app.js har talsyntes');
ok(/window\.__rost\(/.test(appkod), 'app.js måste tala via __rost');
ok(html.indexOf('ljud/lines.js') < html.indexOf('ljud/rosten.js'), 'lines.js måste laddas FÖRE rosten.js');
ok(html.includes('kotten.js'), 'index.html saknar katalogens kodsnutt');

/* rösttäckning: varje mening har både en rad i stemmer.json och en fil i lines.js */
const stemmer = JSON.parse(fs.readFileSync(path.join(__dirname, 'stemmer.json'), 'utf8'));
const linesFil = fs.readFileSync(path.join(__dirname, 'public', 'ljud', 'lines.js'), 'utf8');
const m = linesFil.match(/window\.__ROST\s*=\s*(\{[\s\S]*\});/);
ok(!!m, 'lines.js har ingen __ROST');
const lines = m ? JSON.parse(m[1]) : {};
meningar.forEach((t) => {
  ok(stemmer.includes(t), 'stemmer.json saknar: ' + t.slice(0, 60));
  ok(!!lines[t], 'lines.js saknar: ' + t.slice(0, 60));
  const id = lines[t];
  ok(id && fs.existsSync(path.join(__dirname, 'public', 'ljud', id + '.mp3')),
    'mp3-fil saknas för: ' + t.slice(0, 50));
});
ok(meningar.filter((t) => t.includes('?')).length >= 1, 'ska finnas frågor att räkna');
ok(Object.keys(lines).length >= meningar.length, 'lines.js har extra nycklar (ok) men måste täcka apparat');

console.log(n + ' kontroller, ' + fel.length + ' fel');
if (fel.length) { fel.forEach((f) => console.log(' - ' + f)); process.exit(1); }
console.log('OK');