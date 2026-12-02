/* data.js – Från anmälan till dom.
   Stegen är hämtade ordagrant i ordning från domstol.se "Det här händer i ett
   brottmål – Från förundersökning till dom"; steget "Brottet polisanmäls" från
   polisen.se. verify.cjs jämför ordningen mot en handskriven facitlista i sig. */
(function () {
  const G = (typeof window !== 'undefined') ? window : globalThis;
  const STEG = {
    anmalan: {
      kort: 'Brottet polisanmäls',
      aktor: 'Polisen',
      text: 'Någon har blivit utsatt eller sett något och polisanmäler brottet.'
    },
    forundersokning: {
      kort: 'Polisen utreder',
      aktor: 'Polisen',
      text: 'Polisen gör förundersökning: förhör, teknisk utredning och undersökning av brottsplatsen.'
    },
    forsvare: {
      kort: 'Försvarare utses',
      aktor: 'Tingsrätten',
      text: 'Tingsrätten kan utse en offentlig försvarare till den misstänkte och ett målsägandebiträde till den som drabbats.'
    },
    atal: {
      kort: 'Åklagaren åtalar',
      aktor: 'Åklagaren',
      text: 'Finns tillräckliga bevis skickar åklagaren stämningsansökan med åtalet till tingsrätten.'
    },
    yttrande: {
      kort: 'Yttrande begärs',
      aktor: 'Tingsrätten',
      text: 'Riskerar tilltalad fängelse begär tingsrätten ett yttrande från Kriminalvården om straffet.'
    },
    handling: {
      kort: 'Rättegången hålls',
      aktor: 'Tingsrätten',
      text: 'Huvudförhandling: parter och vittnen kallas och rätten prövar om brottet är bevisat.'
    },
    dom: {
      kort: 'Domen meddelas',
      aktor: 'Tingsrätten',
      text: 'Rätten har överlagt och beslutar om domen, som skickas till tilltalad, målsägande och åklagare.'
    },
    overklagning: {
      kort: 'Överklagning: tre veckor',
      aktor: 'Hovrätten',
      text: 'Åklagaren och den tilltalade har tre veckor på sig att överklaga – då går målet till hovrätten.'
    },
    lagakraft: {
      kort: 'Domen får laga kraft',
      aktor: 'Domstolen',
      text: 'Om ingen överklagar får domen laga kraft. Då gäller den och kan inte ändras.'
    }
  };

  /* Nivåerna = domstol.se egen ordning, allt längre kedja, färre ankar. */
  const NIVAER = [
    { nr: 1,
      titel: 'Nivå 1 – Från brott till rättegång',
      fraga: 'Bygg kedjan i rätt ordning: från att brottet anmäls till rättegången.',
      ankare: ['anmalan'],
      kedja: ['anmalan', 'forundersokning', 'atal', 'handling'],
      scen: 'polis' },
    { nr: 2,
      titel: 'Nivå 2 – Från anmälan till överklagning',
      fraga: 'Bygg hela kedjan i rätt ordning, från utredningen till överklagningen.',
      ankare: [],
      kedja: ['forundersokning', 'atal', 'handling', 'dom', 'overklagning'],
      scen: 'ratt' },
    { nr: 3,
      titel: 'Nivå 3 – Hela brottmålet',
      fraga: 'Sju steg i rätt ordning – från förundersökningen till laga kraft.',
      ankare: [],
      kedja: ['forundersokning', 'forsvare', 'atal', 'yttrande', 'handling', 'dom', 'lagakraft'],
      scen: 'dom' }
  ];

  /* Fem ärenden per nivå. Ärendena är påhittade vardagsfall (som_apparnas
     "påhittade inlägg") – de styr bara rubriken, ordningen är densamma. */
  const ARENDEN = {
    1: [
      'Cykeln är stulen ur cykelrummet.',
      'Någon har slagit en elev på vägen hem.',
      'En ruta är inslagen i skolans fönster.',
      'En ryggsäck har tagits ur en garderob.',
      'Någon har målat klotter på bilen.'
    ],
    2: [
      'Cykeln är stulen ur cykelrummet och tjuven blev synlig på en bild.',
      'En elev har slagit en annan och flera såg det.',
      'En bil har åkt på en annan bil och körde vidare.',
      'En butik har blivit bestulen flera gånger på en vecka.',
      'Någon har hotat en elev med meddelanden på nätet.'
    ],
    3: [
      'Ett stort stöldmål ska upp i tingsrätten.',
      'En bilförare är misstänkt för fyllekörning med krock.',
      'Någon är misstänkt för flera inbrott i bostäder.',
      'Ett slagsmål utanför kiosken ska prövas.',
      'En person är åtalad för bedrägeri via nätet.'
    ]
  };

  const FRASER = {
    start: 'Bygg kedjan i rätt ordning: tryck på ett steg i lådan så hamnar det i första tomma rutan. Tryck på en fylld ruta om du vill ta bort steget.',
    ratt: 'Bra! Det steget hör hemma där.',
    felPos: 'Det här steget kommer senare. Ta bort det och lägg ett som hör hemma här.',
    fel2: 'Fundera: vad hände precis före det här steget? Jag visar rätt bricka.',
    tillbaka: 'Steget är tillbaka i lådan. Bygg vidare!',
    klarniva: 'Kedjan är rätt byggd!',
    klar: 'Du klarade alla nivåer! Du kan vägen genom rättsprocessen.',
    klar1: 'Nivå 1 klar! Nu längre kedja – fem steg utan hjälp.',
    klar2: 'Nivå 2 klar! Nu alla sju steg – hela brottmålet.'
  };

  /* Källor som står på startskärmen. */
  const KALLOR = [
    'Sveriges domstolar (domstol.se): "Det här händer i ett brottmål – Från förundersökning till dom".',
    'Polismyndigheten (polisen.se): brott anmäls till polisen.'
  ];

  G.AMD_DATA = { STEG, NIVAER, ARENDEN, FRASER, KALLOR };
})();