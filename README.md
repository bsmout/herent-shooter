# Slag om Herent

First-person shooter in de echte straten van Herent (3020).

Lokaal spelen: `python3 -m http.server 8765 --bind 127.0.0.1` in deze map, dan http://localhost:8765

- `index.html` menu en HUD, `world.js` bouwt de 3D-wereld, `game.js` is het spel
- `world.json`, `ground.jpg`, `outer.jpg`, `map.jpg` komen uit `tools/build_world.py`
- `tools/fetch_data.py` haalt luchtfoto en hoogtemodel op. De GeoTIFF's zitten in een multipart-antwoord en moeten daar eerst uit. De OSM-export (`osm.json`) komt van de Overpass API.

Bronnen: © OpenStreetMap-bijdragers (ODbL); luchtfoto en DHMV II van Digitaal Vlaanderen.

Fotomaterialen: `tools/fetch_textures.py` haalt ze op, `tools/build_textures.py` maakt er `mat.jpg`, `nor.jpg`, `sky.jpg`, `tree.webp`, `ao.jpg`, `bark.jpg` en `mat.json` van. Bron: Poly Haven en ambientCG (CC0).

Echte gevels (118 gebouwen): `gevels.jpg` (proef Gebroeders Massantstraat), `gevels2.jpg` (Winkselsesteenweg, Wilselsesteenweg, Wijgmaalsesteenweg, ringweg) en `gevels.json`. Bron: Panoramax-foto's van Mizuna (27-09-2025) en konink360/motocultrice (24-10-2024), rechtgetrokken en bijgewerkt. Licentie CC BY-SA 4.0, ook voor deze bestanden.

`tools/gevels/`: `cand.py` zoekt welke foto welk huis ziet, `get2.py` haalt de foto's traag op, `level.py` zet ze recht, `sheet2.py` toont ze met raster, `pack2.py` bevat de afgelezen gevels en maakt `gevels2.jpg` en `gevels.json` (`gevels1.json` is het proefdeel). De oudere scripts (`pget`, `align`, `view`, `rect`, `pack`) horen bij de proef. Ze verwachten de werkmap met `data/` en `pano/`.

Obstakels wegwerken: `tools/gevels/masks.py` zegt waar op elke gevel een auto, struik of paal staat, `alt.py` zoekt hetzelfde huis op buurfoto's, `views.py` kiest de vrije stukken, `tegels.py` legt gerichte stukken gewone muur en `fix.py` vult de rest. `fixoud.py` doet hetzelfde voor `gevels.jpg`. Wat achter een auto zat, is dus bijgemaakt. `diep.py` geeft balkons, erkers en luifels diepte.

Straatleven: `street.js` met `straat.json` (OpenStreetMap: zebrapaden, haltes, banken, vuilbakken, brievenbussen, glasbollen, laadpalen, paaltjes, fietsenstallingen, op hun echte plaats). Kliko's, putdeksels, betonpalen met kabels, vogels en bladeren zijn verzonnen.

Besturing: ZQSD of WASD lopen, pijltjes links en rechts draaien, pijltjes omhoog en omlaag lopen, spatie schieten, E springen. Wie met de pijltjes draait, krijgt hulp met hoog en laag mikken; zodra de muis beweegt, stopt die hulp.

Herkenbare gebouwen: `bakens.js` bouwt de kerk en de twee stationshallen in 3D. `gevels3.jpg` bevat bewerkte foto's van Wikimedia Commons (Shari Hermans, Likke-D, Japplemedia; CC BY-SA 4.0, ook voor dit bestand) van de kerk, De Wildeman, Den Travoo, Huize Meulemans, O.L.V.-plein 87, O.L.V.-straat 93 en Schoolstraat 36. `tools/gevels/foto.py` zet ze recht, `foto2.py` maakt de atlas en vult `gevels.json` aan (opnieuw draaien na `pack2.py`). Niet gefotografeerde kanten zijn in dezelfde stijl bijgemaakt.

Effecten: `fx.js` (ontploffende auto's, rook en vuur, wegvliegende kliko's, brekend glas, kogelgaten, schroeiplekken).

Robots: `robots.js` (modellen met gewrichten, dekking zoeken, omsingelen, stamp van de reus). Elk onderdeel is één InstancedMesh voor alle robots samen. Wapens: `wapens.js` (vaste delen samengevoegd; pomp, magazijn en raket bewegen apart).

Snelheid: kanten worden verzacht met FXAA in plaats van MSAA, schaduw met 5 metingen per pixel, en `tune` in `game.js` past scherpte en zichtafstand aan de snelheid aan.

Rijden: `rijden.js` (26 fietsen op vaste plekken, elke geparkeerde auto is bruikbaar, toets F). Een auto die je neemt krijgt eigen onderdelen en botslijnen; `reset` zet alles terug.

Knallen: `knal.js` (granaten met toets G, gasflessen met lek, kettingreactie en af en toe een vliegende fles). De gelaagde ontploffing zelf staat in `fx.js` (`knal`).

Golven: om de twee golven een reus, om de drie golven een kolos (8 m, raketten uit de schouders, stampt auto's plat). Verf, naden, slijtage en vuil van de robots worden in de shader van `robots.js` berekend; `KL` bevat de kleuren per soort.

Erfgoedfoto's: `tools/gevels/oe2.py` en `oe3.py` halen foto's uit de beeldbank van Onroerend Erfgoed (CC BY 4.0), `foto3.py` zet ze recht, `foto3b.py` werkt obstakels weg, `straat.py` kiest rijhuizen zonder eigen foto. `foto2.py` pakt alles in `gevels3.jpg` en `gevels.json`. De rijhuizen met `v:1` in `gevels.json` dragen een echte Herentse gevel, maar niet hun eigen.

Onsterfelijk: knop in het menu (`god` in `game.js`). Geen schade, geen herladen, onbeperkt granaten; zo'n spel telt niet voor het record.

Brand: `brand.js`. Een ontploffing dicht bij een muur steekt het gebouw aan; het vuur kruipt over gevel en dak, kan twee keer overslaan op een buurhuis en laat roet achter tot het volgende spel. Roet zit in de shader van elk gebouwmateriaal (`world.bmats`), via een raster van 1 m met het nummer van het brandende gebouw.

Instorten en ruiten: `sloop.js`. `delen` zoekt per gebouw de driehoeken in de samengevoegde meshes; bij het instorten vallen die weg en komt er een ruïne in de plaats, `reset` zet alles terug. Ruiten: nagebouwde gevels via het masker van `facadeAtlas`, gevelfoto's via kleur (`zoek`, `zoek2`: een donkerder of blauwer vlak van raamgrootte), station via `userData.glas`. De twee stationshallen staan in `world.hallen` en doen mee als gebouw.

Puin: `world.puin` legt de hoogte van het puin als raster van 1 m boven op `H`, zodat speler, robots, auto's en granaten er vanzelf over gaan; enkel muurresten boven 1,15 m houden tegen. `world.puinWeg` zet alles terug.

Extra effecten: `extra.js` (brandende bomen, omvallende en kapotte lantaarns, gesprongen waterleiding, kortsluiting in wrakken, as en gloed, lichtflits, vertraagde tijd bij de kolos). Flits en vertraging vallen weg bij `prefers-reduced-motion`.

Verkeer: `verkeer.js` maakt van de wegen in `world.json` een net (dichtste pad met Dijkstra) waarover auto's, politie, brandweer en ambulance rijden. Agenten schieten zwak mee (geen punten voor de speler), de brandweer blust na ongeveer 20 s water (`brand.blus`) en redt zo het gebouw. Ook inwoners (vluchten voor robots, kunnen sneuvelen: `tref`, `ligt`; de ambulance helpt ze weer overeind), hydranten (`extra.bron`, plaatsen verzonnen) en een helikopter vanaf golf 2.

Weer: `weer.js` (onweer, sneeuw die blijft liggen, lantaarns die aangaan, bliksem, vuurwerk na elke golf). Sneeuw en natheid zitten als uniforms `wS`/`wN` in alle Lambert- en Standard-materialen. In het menu te kiezen; "wisselend" wisselt per golf.

O.L.V.-plein 56 (gebouw 404, Huize Meulemans) gebruikt sinds deze versie de foto "Olv-plein 56" van Likke-D (Wikimedia Commons, CC BY-SA 4.0), met bijgemaakte plint, poort en dakkapellen.

Leger: `leger.js`, aan of uit met de knop **Leger** in het menu. Zes soldaten, twee tanks en twee gevechtshelikopters vechten mee in de golven, de opdrachten en bij samen spelen (niet in de vrije modus). Vijanden mikken ook op hen (`b.mik` met `leger:true`), wie sneuvelt wordt na een halve minuut vervangen. Hun ontploffingen (`legerKnal` in `game.js`) raken enkel vijanden en geparkeerde auto's. Punten zijn alleen voor wat je zelf neerschiet, en met het leger erbij telt je score niet voor het record. De soldaten komen uit `tools/leger_haal.py`, `leger_zetom.js` en `leger_pak.py`; `info.hand` in `mensen.json` zegt per houding waar de handen het geweer vasthouden.

Mensen: `mensen.js` tekent Microsoft Rocketbox-modellen (MIT, zie `ROCKETBOX-LICENSE.txt`). `mensen.json` bevat geometrie en botmatrices per houding, `mens_*.webp` de texturen. Gemaakt met `tools/mensen_haal.py`, `mensen_zetom.js` en `mensen_pak.py`.

Auto's: `autos.js` tekent de modellen uit `autos.json` en `auto_*.webp` (makers en licenties in `autos.md`), dichtbij in detail en veraf in een lichte versie. Gemaakt met `tools/auto_*`. Huizen worden in `world.js` op het hoogste punt van hun grond gezet.

Nacht: `nacht.js` (lichtkaart van alle lantaarns, koplampen, zaklamp, maan); `weer.js` zet dat licht in elk materiaal. Opdrachten: `opdracht.js`, robots krijgen dan een ander mikpunt via `b.mik` in `robots.js`.

Bomen en hagen: `groen.js`. Het beeld `groen.webp` (twijgen, kale takken, haagmuren) is met `tools/bladatlas.py` samengesteld uit gescande bladeren van ambientCG (CC0).

Hulpdiensten besturen: `rijden.js` stuurt, `verkeer.js` (`bestuur`, `klaarzet`) geeft elk voertuig zijn taak. Bloed: `bloed.js`, met knop in het menu. Moeilijkheid: tabel `GRAAD` in `game.js`; het record wordt per graad bijgehouden.

Groter gebied: `tools/breid_uit.py <datamap> <uitvoermap> <oude world.json>` voegt het westen en zuiden toe (Bart Swings, gemeentehuis, De Kempen). Het nulpunt en de volgorde van de oude gebouwen blijven gelijk, anders kloppen `gevels.json` en de opdrachten niet meer. `plekken.js` bouwt de drie plaatsen na; dat KFC Herent op De Kempen speelt, is een aanname.

Verhoog `VERSIE` in `index.html` bij elke online update. Dan haalt de browser alle bestanden opnieuw op, in plaats van oude en nieuwe te mengen.

Gevels buiten het centrum: `gevels4.jpg` (Panoramax: motocultrice/konink360 en Mizuna, CC BY-SA 4.0, ook voor dit bestand) toont het clubhuis van KFC Herent, vier huizen aan de Mechelsesteenweg en zeven huizen in het westen (kant Winkselsesteenweg). `tools/gevels/cand8.py` kiest de foto's, `haal8.py` haalt ze op, `level.py` zet ze waterpas en `pack8.py <oude gevels.json>` maakt het beeldblad en vult `gevels.json` aan. Na `foto2.py` moet `pack8.py` opnieuw lopen.

Effecten: de deeltjes in `fx.js` gebruiken één ruisbeeld voor vuur en rook (gloed `g` boven 0,6 = vuur). `vonk` tekent vonken als strepen, `gloed` de lichtgloed en drukgolf.

Snelheid: de tabel `LV` in `game.js` regelt per trede beeldpunten, zicht, bomen, auto's en schaduwen; de laatste trede wordt onthouden (`herent-trede`). De grond in `world.js` staat in vakken, zodat enkel getekend wordt wat in beeld is.

Opdrachten 6 tot 8 (gemeentehuis, race, KFC Herent) staan ook in `opdracht.js`; `fietsroute` zoekt de route van de race over alle open wegen en paden.

Brug over de spoorweg (Rijweg): `brug` en `dek` in `world.js`. `H(x,z)` geeft het wegdek, `H(x,z,y)` de grond eronder voor wie lager dan het dek zit. `vloer(x,z)` geeft de dikte van het wegdek. Brandweerwagens staan enkel op straat bij brand (`wegB` in `verkeer.js`).

Helikopters: vanaf golf 2 vliegt de politiehelikopter mee, vanaf golf 3 (niet tijdens opdrachten) een vijandelijke die op de speler schiet. Beide zijn neer te schieten (`heliPijn`, `stort` in `verkeer.js`): ze roken, tollen brandend naar beneden en ontploffen; na een tijd komt er een nieuwe. Een raket buigt bij naar de helikopter waarop je mikt.

Geleende gevels: `tools/gevels/straat2.py <map>` verdeelt de 45 gave gevels uit `bron` in `gevels.json` over huizen zonder eigen foto (`v:1`), alleen als breedte en hoogte passen en nooit dezelfde binnen 45 m. De gevel is dus echt Herents, maar niet die van dat huis zelf. De gordijnen achter de getekende ramen komen uit dezelfde foto's; grijze grond op de luchtfoto krijgt klinkers, tegels of asfalt.

Vrij rondlopen: `vrij.js` regelt geld, sterren, arrestatie en de wapenhandel op Mechelsesteenweg 457 (gebouw 387); de achtervolging zelf (`politieVrij`, `agentenVrij`) staat in `verkeer.js`. Misdaden tellen op tot vijf sterren: bij één ster proberen agenten je enkel op te pakken, vanaf twee schieten ze ook, vanaf drie komen er twee extra wagens en de helikopter, vanaf vier schiet die mee. Geld en gekochte wapens blijven bewaard in de browser (`herent-vrij`).

Parking: naast Mechelsesteenweg 457 (`PK` in `world.js`), met een Kia EV6 en een Leapmotor B03X. Die twee modellen maakt `tools/auto_eigen.py` (vorm en tekening), `auto_eigen.mjs` (vereenvoudigen) en `auto_eigen_pak.py` (in `autos.json` zetten). De vakken en het bord zijn verzonnen.

Driften: in `rijden.js` houdt een auto naast zijn snelheid vooruit (`v`) ook een zijwaartse snelheid (`w`) bij. Remmen boven 8,5 m/s (30 km/u) of de handrem (E) zet `drift` aan: minder grip, sneller draaien, bandensporen (kringbuffer van 900 stukjes), rook en piepende banden. `world.zacht` herkent gras en aarde op de luchtfoto: daar komen stof, kluiten en bruine sporen in plaats van rook. De voorwielen sturen mee (hoek en rolstand samen in `lk.w` in `autos.js`). Met gas en sturen hou je de drift langer vol.

Gevels 2: `gevels5.jpg` (Panoramax: konink360 en Mizuna, CC BY-SA 4.0, ook voor dit bestand) toont negen gebouwen: de winkelgevel met Belfius en Okio aan de ringweg (drie foto's aan elkaar), GolfLab, de twee appartementsblokken bij de ING, Leyssens, drie huizen en het grote herenhuis aan de Winkselsesteenweg. `tools/gevels/cand9.py` zoekt huizen zonder eigen foto op alle 360°-foto's, `tegel.py` toont ze, `pack9.py <oude gevels.json>` maakt het blad. Auto's, hagen en een deel van de benedenverdiepingen zijn bijgewerkt of bijgemaakt; het herenhuis is verlengd met twee vensterassen.

Ontploffingen: rook heeft rafelige randen en gloeit na (`g` tussen 0 en 0,45 in `fx.puff`). `los` laat wielen en platen van een auto vliegen (vaste voorraad, ze blijven liggen), `plassen` zijn brandende benzineplassen van 13 s, `aarde` spat op waar `world.zacht` gras of aarde ziet.

Hittezoeker (wapen 4): `zoeker.js` zoekt warme doelen in beeld (vliegtuigen, helikopters, rijdende en geparkeerde wagens, robots), kadert het doel het dichtst bij het kruis rood in en stuurt elke raket daar recht naartoe, met voorhouden. Valt het doel weg, dan vliegt de raket rechtdoor. Raketten hebben een vuurstaart en rookspoor (`vuurstaart` en `spoor` in `game.js`), ontploffingen vervormen even het beeld (`schok`, in de FXAA-stap) en brokstukken branden na op de grond.

Vliegtuigen: `vlieg.js` laat geregeld een passagiersvliegtuig (zelfgemaakt model, verzonnen maatschappij) laag overkomen. Na 330 schade valt het binnen zes seconden neer op 52 tot 88 m van de speler, breekt in twee en laat het geraakte gebouw instorten.

Eigen helikopter: `helico.js` zoekt bij elk begin een open plek binnen 90 m en zet daar een landingsplaats met een helikopter (zelfgemaakt model). F = instappen, E stijgen, Shift dalen, G doelzoekende raket, vuurknop = boordkanon. Op de landingsplaats wordt hij hersteld en herladen; na een crash staat er na 25 seconden een nieuwe. In opdrachten is hij er niet.

Treinen: `trein.js` laat stoptreinen (halt aan het perron van station Herent, deuren open, na 15 seconden weer weg) en IC's (rijden door) over de vier echte sporen uit OpenStreetMap rijden (zelfgemaakte modellen, verzonnen kleuren). Een ontploffing binnen enkele meters laat de trein ontsporen: elke wagon krijgt een eigen beweging, vernielt wat hij raakt en blijft als wrak liggen; daarna komt er een nieuwe trein. De perrons (0,6 m hoog, `SPOOR.perron` in `world.H`) en de spoorbrug in het oosten zitten in hetzelfde bestand. Bij samen spelen bepaalt de gastheer waar de treinen zijn.

Overvallen: in de vrije modus kan je binnen in de CASH (Onze-Lieve-Vrouwstraat 57), de KBC (nr. 55) en juwelier Huybrechts (Mechelsesteenweg 459) op B drukken bij de automaten, de kluis of de vitrines (`ZAAK` in `vrij.js`). De buit komt in acht porties zolang je erbij blijft; het alarm en de sterren volgen meteen. Daarna is de zaak vier minuten leeg. De uithangborden en interieurs zijn verzonnen.

Binnen: `binnen.js` bouwt de kamers van die drie zaken en van de wapenhandel, op hun echte plaats achter de gevel. B aan de deur = naar binnen, over de deurmat lopen = naar buiten. Hun muren staan alleen aan zolang je binnen bent; `world.kamer` geeft dan de vloerhoogte. Binnen kan de politie je niet raken of grijpen, maar ze vergeet je ook niet.

Tank: `tank.js` zet bij elk begin een tank (zelfgemaakt model) klaar op een open plek binnen 90 m. F = instappen, vuurknop = kanon (1,9 seconden laden), G = wisselen met de mitrailleur. De toren volgt het kruis; geparkeerde auto's worden geplet. Vernield: na 25 seconden een nieuwe. In opdrachten is hij er niet. De plek ligt nooit in een geparkeerde auto of dienstwagen.

Samen spelen: `samen.js`, 2 tot 4 spelers, rechtstreeks verbonden via WebRTC (PeerJS van cdnjs, met de gratis publieke PeerJS-dienst om elkaar te vinden). Een speler is gastheer; meedoen kan met een code, een link (`#samen=CODE`) of via de lijst "Nu aan het spelen" (zes vaste adressen `slagomherent-plek-1` tot `-6`; de gastheer kan zich daaruit weghalen). Gedeeld worden: spelers, auto's, fietsen en helikopters waar iemand mee rijdt, schoten, ontploffingen, wrakken en ingestorte gebouwen. Robots: de gastheer berekent ze en stuurt hun stand 15 keer per seconde; gasten tonen ze (`robots.toon`) en melden hun treffers. Elke robot valt de dichtstbijzijnde speler aan, en elk toestel berekent de schade aan zijn eigen speler. Wie valt, staat na 12 seconden weer op, of sneller als een medespeler 2,5 seconden naast hem staat; is iedereen neer, dan begint de golf opnieuw. De gastheer kan de robots uitzetten. Meerijden: F naast de auto (3 plaatsen) of helikopter (2 plaatsen) van een medespeler; de passagier schiet. De gastheer kiest het spel: samen tegen de robots, ieder voor zich (tot 10) of twee ploegen (tot 15). Bij die laatste twee zijn er geen robots, telt de gastheer de punten en beslist elk toestel zelf over de schade aan zijn eigen speler. Nog niet gedeeld: verkeer, voorbijgangers en vliegtuigen. Alles wat binnenkomt wordt nagekeken.

Online: GitHub Pages toont de branch `master` op https://bsmout.github.io/herent-shooter/. `.nojekyll` laat alle bestanden ongewijzigd doorgaan.

Kaart naar het noorden: `tools/noord_haal.py <map>` haalt luchtfoto, hoogtes (Digitaal Vlaanderen) en OpenStreetMap op voor 200 m extra, `tools/breid_noord.py <map> <spelmap>` plakt die strook aan `world.json`, `ground.jpg`, `map.jpg`, `ao.jpg` en `straat.json`. Nulpunt en volgorde van de gebouwen blijven gelijk.

Supermarkten: Carrefour (Broekveldstraat 34), Colruyt (Tildonksesteenweg 64) en Bio-Planet (Mechelsesteenweg 635). `super.js` vult de rekken met losse producten (instanties), `binnen.js` bouwt de kamers, `vrij.js` regelt de ingang, de kassa en het stelen (B). Inrichting en uithangborden zijn verzonnen. Klanten en personeel (`gedrag` in `binnen.js`) staan in de lijst `md` van `verkeer.js` zolang je binnen bent, zodat schoten, bloed, loon en politie gewoon werken.

Nabewerking: `beeld.js` (gloed, zonnestralen, hittetrilling, druppels, schokgolven, gladde randen). Eigen code volgens gepubliceerde technieken: dual filter (M. Bjørge, ARM, SIGGRAPH 2015) en de radiale lichtstralen van Crytek.

Vijanden: `wezens.js` bevat aliens, kerstmannen en kippen op het skelet en het gedrag van `robots.js` (zelfde onderdelen, ander lijf, kogels, geluid en brokstukken). De knop "Vijanden" in het menu kiest de soort, gemengd of elke golf een andere. Een nieuwe soort: voeg ze toe aan `SOORTEN`, `KEUZES`, `BOUW`, `TINT` en de kogels. Bij samen spelen kiest de gastheer; het nummer van de soort gaat mee met elke vijand.
