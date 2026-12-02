/* Röst: färdiga MP3-filer i /ljud. Inget browser­tal, ingen talsyntes.
 * ljud/lines.js fyller window.__ROST = { "exakt mening": "filnamn" }.
 *
 *   window.__rost(text)      -> true om en fil spelades
 *   window.__rost(text, true) -> samma, men stoppar det som spelas först
 *   window.__rostStopp()      -> stoppar pågående fil
 *   window.__rostFinns(text)  -> true om texten har en fil
 * Saknas filen: tyst (appen visar ändå texten – aldrig talsyntes).
 */
(function () {
  var ROST = (window.__ROST = window.__ROST || {});
  var inne = null;

  function stopp() {
    if (inne) {
      try { inne.pause(); } catch (e) {}
      try { inne.currentTime = 0; } catch (e) {}
      inne = null;
    }
  }
  window.__rostStopp = stopp;
  window.__rostFinns = function (text) { return !!(text && ROST[text.trim()]); };

  window.__rost = function (text, nu) {
    if (!text) return false;
    var id = ROST[String(text).trim()];
    if (!id) { if (window.console && console.warn) console.warn('saknar mp3:', text); return false; }
    if (!nu) stopp();
    try {
      var a = new Audio('ljud/' + id + '.mp3');
      a.preload = 'auto';
      inne = a;
      var p = a.play();
      if (p && p.catch) p.catch(function () {});
      return true;
    } catch (e) { return false; }
  };

  /* Ett tryck på sidan låser upp ljudet i iOS/Safari: spela en tyst fil en gång. */
  function ljudStart() {
    try {
      var k = Object.keys(ROST)[0];
      if (k) {
        var a = new Audio('ljud/' + ROST[k] + '.mp3');
        a.volume = 0;
        var p = a.play();
        if (p && p.catch) p.catch(function () {});
        setTimeout(function () { try { a.pause(); } catch (e) {} }, 60);
      }
    } catch (e) {}
    window.removeEventListener('pointerdown', ljudStart);
  }
  window.addEventListener('pointerdown', ljudStart, { once: true });
})();