# Från anmälan till dom (anmalantillmod → slug: anmalantilldom)

## KONCEPT (Lgr22 SH.7-9.4.4 – rättsprocessen, 0 katalograder)

1. **Mål (en sak):** eleven bygger rättssprocessens kedja i rätt ordning – vem gör vad, och i vilken ordning, från brott till dom.
2. **Målgrupp:** samhällskunskap åk 7–9 (7–9-bandet; ord och etiketter är features här).
3. **Kärnmekanik (touch först):** ett ärende visas (ritad scen + mening). Kedjan byggs med två tryck: tryck på en bricka i lådan → den läggs i första tomma rutan; tryck på en fylld ruta → brickan går tillbaka. När alla rutor är fyllda kontrolleras ordningen automatiskt.
4. **Nivåer (stigande svårighet – fler steg, färre ankar):**
   - Nivå 1 "Från brott till rättegång" (4 steg, steg 1 förankrad): Brottet polisanmäls → Förundersökning → Åklagaren väcker åtal → Huvudförhandling.
   - Nivå 2 "Från anmälan till dom" (5 steg, 0 ankar): Förundersökning → Åklagaren väcker åtal → Huvudförhandling → Domen meddelas → Överklagning/laga kraft (tre veckor).
   - Nivå 3 "Hela brottmålet" (7 steg, 0 ankar, domstol.se egen ordning): Förundersökning → Försvarare och målsägandebiträde → Åklagaren väcker åtal → Yttrande från Kriminalvården → Huvudförhandling → Domen meddelas → Lagakraft/överklagning.
   5 ärenden per nivå (olika påhittade men rimliga mål, som tidigare appars "påhittade inlägg"); kedjan är samma verkliga procedurell ordning per nivå.
5. **5-minuterssession:** 15 uppgifter, 3 nivåövergångar, "Spela igen".
6. **Belöning barnet kan berätta om:** en stjärna per byggd kedja; slutrutan "Du byggde hela vägen från brott till laga kraft!".
7. **Vad barnet lär:** ordningen i rättsprocessen och vilka aktörer som agerar (polis, åklagare, tingsrätt, hovrätt) + varför ett mål inte går direkt från brott till straff.
8. **Lgr22:** SH.7-9.4.4 ”Rättssystemet i Sverige och principer för rättssäkerhet.” (citerat ordagrant ur get_curriculum 2026-12-02, området Rättigheter och rättsskipning; tilldelas via katalogens update_app).
9. **Varför det funkar på iPad:** stora brickor (≥ 44 px, i praktiken ~64 px höga rader), inga dragningar, inga menyer; ordningen läras av att varje rätt tryck ger próvet (pil + tal) och fel tryck studsar tillbaka med förklaring utan stjärförlust.

## KÄLLOR (verkliga, anges i appen)
- **domstol.se** – "Det här händer i ett brottmål – Från förundersökning till dom" (de sju stegen, ordagrant ordnade: förundersökning, försvarare/målsägandebiträde, åktal, yttranden, huvudförhandling, dom, överklagning/laga kraft).
- **polisen.se** – brottet polisanmäls hos polisen (steg 0 / nivå 1 steg 1).
- Källrad synlig på startskärmen under "För dig som är vuxen".

## KOTTEN
Egen SVG (ritas i kod), minst fem uttryck: nyfiken (start), tänker/funderar (fel), hejar (delvis rätt? nej – hejar vid rätt steg), firar (nivå klar), tröstar (efter två fel – "Nytt försök"). Alltid vänlig, aldrig dömande.

## RÖST
mp3 per replik (sv-SE-Sofie via edge-tts, samma pipeline som Rytmverkstan: generate.py → stemmer.json → mp3.py → ljud/lines.js + rosten.js). `grep -c speechSynthesis` i serverad kod = 0. Ingen talsyntes, inte som reserv.

## KORTBILD
1200×900 (4:3) spelmoment från nivå 3 med en ifylld kedja – inget pålagt namn/årskurs.

# TESTPLAN (mätbara krav – innan kod)
1. `node verify.cjs` 0 fel: varje nivås kedja mot en **handskriven** kedja oberoende av appens data (rad för rad); brickmängden = exakt kedjans steg (unikt, inga dubbletter); lösaren fyller alla rutor i ordning; en permuterad fel ordning ger fel; varje replik (fråga, rätt-fel-texter, nivåklar, slut) har en nyckel i lines.js; `speechSynthesis` count 0 i public/.
2. Spelbarhet: hela rundan (15 uppgifter) spelad med äkta touch lokalt och nivå 1+ på driftsatt URL; minsta tryckyta ≥ 44 px; felvägen prövad (fel ordning → förklaring + ingen stjärförlust, andra felet → pulserande rätt bricka).
3. Fit: `scrollHeight - innerHeight == 0` och `scrollWidth - innerWidth == 0` i 1024×768, 768×1024, 390×844, 1440×900 – före och efter startskärmen stängts (klicka `#startskarm .play` eller motsvarande först).
4. Kottens hörn: 80×80 tomt i start/spel/slut, tre storlekar.
5. Inga konton/cookies/annons-/tredjeparts-CDN; `<html lang="sv">`; du-form; källor angivna.
6. Katalog: koll att varken titel eller URL redan finns (list_apps) → create_app pending, fyra kategorier (Samhälle/7–9/Öva/Alla enheter), bild 1200×900 via set_app_image, curriculum_ids=[SH.7-9.4.4], check_app ≥ 15.

## VALIDERING (go/no-go)
Oberoende andragangs-agent (delegate_task) saknas i denna sessionens verktygsuppsättning (sökt: ingen delegation-verktygsmatch). Självkritik istället, skriftlig:
(a) Skulle ett barn spela 5 min? JA – kedjan blir längre och rimningen viktigare per nivå, varje tryck ger omedelbar pil+tal-återkoppling, inget tidspress. Risk: mönstret blir för lätt efter nivå 1 (samma kedja 5 gånger) – motvägt: ärendet byts, 7-stegs kedjan på nivå 3 kräver minne och ordning.
(b) Träffar ett verkligt kunskapskrav? JA – SH.7-9.4.4, 0 rader i admin-katalogen 2026-12-02, rättsprocessen är ett standardprovämne i åk 9.
(c) Teknisk risk? LÅG – ingen fysik, ingen ljudsynk, ren DOM-logik; svårigheten är layouten på 390 px med 7 steg (mätas i test 3, kompensera med kompaktera rader).
**Beslut: GO** (en förbättringsrunda krävs ändå enligt test 2/3).

## UTFALL (2026-12-02)
- `node verify.cjs`: **441 kontroller, 0 fel** – kedjorna jämförda rad för rad mot en handskriven facitlista, ärendena avslöjar aldrig ett steg, rösttäckning 18/18 meningar med mp3-fil, ingen `speechSynthesis` i html/app/rosten.
- Röst: 18 mp3 (sv-SE-SofieNeural, rate −4 %), `ljud/lines.js` genererad ur appens egna meningar inkl. de ihopsatta ("Bra! " + stegets text). 18/18 filer > 400 byte.
- Spelat: hela rundan 15 uppgifter med **äkta touch** (`Input.dispatchTouchEvent`) – nivå 1 med ett avsiktligt fel (förklaring, ingen stjärna förlorad, puls efter andra felet), nivå 2 och 3 felfria, slutruta "Du klarade alla nivåer! … 14 av 15 stjärnor", "Spela igen" återställer. Efter HUD-ändringen omspelades nivå 1 (5/5 stjärnor).
- Fit: 0 px scroll både x och y i 1024×768, 768×1024, 390×844, 1440×900, före och efter Spela. Minsta tryckyta 44 px (inga träffar i mätningen), Kottens hörn tomt i alla fyra storlekarna under spel.
- Kortbild: `public/kort.png` 1200×900, nivå 2 med två ifyllda steg, 688 distinkta färger (ritad, inte tom).
- Ändrat efter test: nivåetiketten var en knapp utan handling → `<span role="status">`; Lgr22-citatet rättat till den ordagranna första meningen (den tidigare raden var en omskrivning).
- Begränsning: ingen bildgranskningsverktyg i denna körning, så kortbilden är verifierad på mått/färger/DOM-läge, inte läst av en bildmodell.