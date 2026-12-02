/* app.js – Från anmälan till dom.
   Mekanik: två tryck. Tryck i lådan → steget läggs i första tomma rutan
   (kontrolleras mot facit omgående: fel → studsar tillbaka med förklaring).
   Tryck på en fylld ruta (ingen ankar-ruta) → steget tas bort.
   När alla rutor fylls korrekt: stjärna om inget felaktigt försök gjordes. */
(function () {
  'use strict';
  const D = window.AMD_DATA;
  const S = {
    skarm: 'start', niva: 0, uppdrag: 0, stjarnor: 0,
    rutor: [],      /* id per ruta, null = tom (ankare redan ifyllt) */
    lag: [],        /* id kvar i lådan (blandat) */
    pos: 0,         /* första tomma rutan */
    felForsok: 0,   /* felaktiga placeringar i denna uppgift */
    klar: false, tunna: false, ljud: true, hintBricka: null
  };

  const $ = (s) => document.querySelector(s);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };


  /* ----- scener (ritas i kod, en per nivå) ----- */
  const SCENER = {
    polis: '<svg viewBox="0 0 76 76" xmlns="http://www.w3.org/2000/svg"><rect x="6" y="30" width="64" height="40" rx="6" fill="#2E5E8C"/><rect x="14" y="40" width="14" height="12" rx="2" fill="#FBF7EF"/><rect x="48" y="40" width="14" height="12" rx="2" fill="#FBF7EF"/><rect x="30" y="50" width="16" height="20" rx="2" fill="#E8B94A"/><path d="M38 12 l14 8 v12 c0 8 -6 12 -14 16 c-8 -4 -14 -8 -14 -16 v-12 z" fill="#3C7ABF"/><path d="M38 20 l2.4 5 5.4 .6 -4 3.7 1.1 5.3 -4.9 -2.7 -4.9 2.7 1.1 -5.3 -4 -3.7 5.4 -.6 z" fill="#E8B94A"/></svg>',
    ratt: '<svg viewBox="0 0 76 76" xmlns="http://www.w3.org/2000/svg"><rect x="6" y="64" width="64" height="8" rx="2" fill="#6E5439"/><rect x="12" y="24" width="8" height="40" fill="#D9CDB6"/><rect x="34" y="24" width="8" height="40" fill="#D9CDB6"/><rect x="56" y="24" width="8" height="40" fill="#D9CDB6"/><path d="M6 24 h64 l-8 -12 h-48 z" fill="#2E5E8C"/><rect x="30" y="6" width="16" height="12" rx="3" fill="#E8B94A"/></svg>',
    dom: '<svg viewBox="0 0 76 76" xmlns="http://www.w3.org/2000/svg"><rect x="14" y="8" width="48" height="60" rx="5" fill="#fff" stroke="#6E5439" stroke-width="3"/><path d="M22 22 h32 M22 32 h32 M22 42 h24" stroke="#6E6758" stroke-width="3" stroke-linecap="round"/><rect x="44" y="62" width="24" height="6" rx="2" fill="#6E5439"/><path d="M50 46 l16 14" stroke="#8A6A45" stroke-width="5" stroke-linecap="round"/><g transform="rotate(-48 48 44)"><rect x="36" y="38" width="24" height="12" rx="3" fill="#8A5A2B"/><rect x="40" y="38" width="3" height="12" fill="#E8B94A"/><rect x="53" y="38" width="3" height="12" fill="#E8B94A"/></g></svg>'
  };

  /* ----- tal ----- */
  function saga(t) { if (t) { if (S.ljud) window.__rost && window.__rost(t); } }

  /* ----- ljudknapp ----- */
  function ljudText() { $('#ljud').textContent = S.ljud ? '🔊' : '🔇'; $('#ljud').setAttribute('aria-pressed', String(S.ljud)); $('#ljud').setAttribute('aria-label', S.ljud ? 'Stäng av ljudet' : 'Slå på ljudet'); }

  /* ----- uppgift ----- */
  function niv() { return D.NIVAER[S.niva]; }
  function lopp() { return niv().kedja; }

  function startaUppgift() {
    const nv = niv();
    /* ankare: nivå 1 har steg 1 fast (tutorial-stöd), nivå 2–3 inga ankar */
    const ank = nv.ankare.slice();
    S.fylld = lopp().map(id => (ank.includes(id) ? id : null));
    S.ankIds = ank;
    S.lag = blanda(lopp().filter(id => !ank.includes(id)));
    S.pos = ank.length;
    S.felForsok = 0; S.klar = false; S.hintBricka = null;
    S.fraga = nv.fraga;
    S.arende = D.ARENDEN[S.niva + 1][S.uppdrag];
    SvarText('', false);
    $('#nasta').hidden = true;
    render();
    saga(D.FRASER.start);
    if (window.skolappar && window.skolappar.event) { S.uppdrag === 0 && window.skolappar.event('level', S.niva + 1); window.skolappar.event('round_start'); }
    ritaPrickar();
  }

  function blanda(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    /* blanda tills att ingen bricka står först om den är rätt nästa (annars blir det gratis) */
    if (a.length > 1 && a[0] === lopp()[S.pos]) { const t = a[0]; a[0] = a[a.length - 1]; a[a.length - 1] = t; }
    return a;
  }

  function SvarText(t, arFel) { const e = $('#svarText'); e.textContent = t; e.className = arFel ? 'fel' : ''; }

  function render() {
    $('#arende').textContent = S.arende;
    $('#fragText').textContent = S.fraga;
    $('#scen').innerHTML = SCENER[niv().scen];
    $('#nivaKnapp').textContent = 'Nivå ' + (S.niva + 1);
    $('#stjarnText').textContent = String(S.stjarnor);

    const ol = $('#kedja'); ol.innerHTML = '';
    lopp().forEach((id, i) => {
      const li = el('li');
      const v = S.fylld[i];
      li.dataset.idx = String(i);
      if (S.ankIds.includes(id) && v) { li.className = 'ankare'; }
      else if (!v) { li.className = 'tom'; }
      li.appendChild(el('span', 'nr', String(i + 1)));
      const span = el('span', 'lagtext', v ? D.STEG[v].kort : 'Här kommer ett steg');
      if (!v) span.style.opacity = '0.75';
      li.appendChild(span);
      if (v) {
        const tag = el('span', 'aktor'); tag.textContent = D.STEG[v].aktor;
        tag.style.cssText = 'margin-left:auto;font-size:.78rem;color:var(--damp);font-weight:700';
        li.appendChild(tag);
        if (!(S.ankIds.includes(v))) {
          li.addEventListener('click', () => { if (S.klar) return; taBort(i); });
          li.style.cursor = 'pointer';
          li.title = 'Tryck för att ta bort';
        }
      }
      ol.appendChild(li);
    });

    const lag = $('#lag'); lag.innerHTML = '';
    S.lag.forEach(id => {
      const b = el('button', 'chip', D.STEG[id].kort);
      b.type = 'button'; b.dataset.id = id;
      b.addEventListener('click', () => placera(id));
      lag.appendChild(b);
    });
  }

  function placera(id) {
    if (S.klar) return false;
    const i = S.pos;
    if (i >= lopp().length) return false;
    const rattFraga = lopp()[i];
    if (id !== rattFraga) {
      S.felForsok++;
      SvarText(S.felForsok <= 1 ? D.FRASER.felPos : D.FRASER.fel2, true);
      saga(S.felForsok <= 1 ? D.FRASER.felPos : D.FRASER.fel2);
      /* pulsera rätt bricka efter två fel */
      tarningHint(S.felForsok >= 2);
      ritaPrickar();
      if (window.skolappar && window.skolappar.event && S.felForsok === 1) window.skolappar.event('hint');
      return false;
    }
    S.fylld[i] = id;
    S.lag = S.lag.filter(x => x !== id);
    S.pos++;
    SvarText('Bra! ' + D.STEG[id].text, false);
    saga(D.FRASER.ratt + ' ' + D.STEG[id].text);
    tarningHint(false);
    render();
    if (S.pos >= lopp().length) complete();
    ritaPrickar();
    return true;
  }

  function tarningHint(extra) {
    document.querySelectorAll('.chip.pulsera').forEach(c => c.classList.remove('pulsera'));
    document.querySelectorAll('#kedja li.pulsera').forEach(c => c.classList.remove('pulsera'));
    if (extra && S.pos < lopp().length) {
      const ratt = lopp()[S.pos];
      const chip = document.querySelector('.chip[data-id="' + ratt + '"]');
      if (chip) chip.classList.add('pulsera');
      const ruta = document.querySelectorAll('#kedja li')[S.pos];
      if (ruta) ruta.classList.add('pulsera');
    }
  }

  function taBort(i) {
    if (i < S.ankIds.length || S.klar) return false;
    const id = S.fylld[i];
    if (!id) return false;
    /* ta bort hela fallande mitten av kedjan (tydligare än att knacka hål) */
    for (let j = i; j >= S.ankIds.length; j--) {
      if (S.fylld[j]) { S.lag.push(S.fylld[j]); S.fylld[j] = null; S.pos = j; }
    }
    SvarText(D.FRASER.tillbaka, false);
    saga(D.FRASER.tillbaka);
    tarningHint(false);
    render();
    ritaPrickar();
    return true;
  }

  function complete() {
    S.klar = true;
    SvarText(D.FRASER.klarniva + (S.felForsok === 0 ? ' Stjärna!' : ''), false);
    saga(D.FRASER.klarniva);
    if (S.felForsok === 0) S.stjarnor++;
    $('#stjarnText').textContent = String(S.stjarnor);
    $('#nasta').hidden = false;
    $('#nasta').textContent = sistaUppdrag() ? 'Se resultat' : 'Nästa';
    if (window.skolappar && window.skolappar.event) window.skolappar.event('round_done', S.felForsok === 0 ? 100 : 50);
  }

  function sistaUppdrag() { return S.niva === 2 && S.uppdrag === 4; }

  function nasta() {
    if (sistaUppdrag()) { slutruta(); return; }
    S.uppdrag++;
    let bytt = false;
    if (S.uppdrag >= D.ARENDEN[S.niva + 1].length) { S.uppdrag = 0; S.niva++; bytt = true; }
    if (bytt) saga(D.NIVAER[S.niva].nr === 2 ? D.FRASER.klar1 : D.FRASER.klar2);
    startaUppgift();
  }

  function slutruta() {
    const el2 = document.getElementById('ruta');
    $('#rutaText').textContent = D.FRASER.klar;
    $('#rutaSiffra').textContent = S.stjarnor + ' av 15 stjärnor';
    $('#rutaKnapp').setAttribute('aria-label', 'Spela igen');
    el2.hidden = false;
    saga(D.FRASER.klar);
    S.skarm = 'slut';
  }

  function ritaPrickar() {
    const p = $('#prickar'); p.innerHTML = '';
    lopp().forEach((_, i) => {
      const d = el('i');
      if (S.fylld[i]) d.className = 'gjord';
      else if (i === S.pos) d.className = 'nu';
      p.appendChild(d);
    });
  }

  /* ----- start ----- */
  function starta() {
    $('#startskarm').hidden = true;
    $('#hud').hidden = false;
    $('#spel').hidden = false;
    S.skarm = 'spel'; S.niva = 0; S.uppdrag = 0; S.stjarnor = 0;
    startaUppgift();
  }

  function init() {
    $('#kallor').innerHTML = '<strong>Källor:</strong> ' + D.KALLOR.join(' ') ;
    $('#spela').addEventListener('click', starta);
    $('#nasta').addEventListener('click', nasta);
    $('#rutaKnapp').addEventListener('click', () => { document.getElementById('ruta').hidden = true; S.skarm = 'spel'; S.niva = 0; S.uppdrag = 0; S.stjarnor = 0; startaUppgift(); });
    $('#ljud').addEventListener('click', () => {
      S.ljud = !S.ljud;
      if (!S.ljud && window.__rostStopp) window.__rostStopp();
      ljudText();
      if (window.skolappar && window.skolappar.event) window.skolappar.event('sound_off');
    });
    ljudText();
    /* tangentbord: 1-9 väljer bricka i lådan, inte nödvändigt men snabb testväg */
    document.addEventListener('keydown', (e) => {
      if (S.skarm !== 'spel') return;
      if (e.key === 'Enter' && !$('#nasta').hidden) { nasta(); }
    });
    window.__game = { S, starta, placera, taBort, nasta, startaUppgift,
      set: (o) => { Object.assign(S, o); render(); },
      lopp };
  }
  init();
})();