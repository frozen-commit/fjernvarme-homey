Fjernvarme DK til Homey
=======================

Dansk fjernvarme i Homey: forbrug, temperatur, pris og afkølingsbonus.

Fjernvarme DK henter dine egne tal fra fjernvarmeværkets selvbetjening
(KMD Min Forsyning 2 eller E|Forsyning) og gør dem til sensorer, grafer og flows i Homey.

Du logger ind med MitID inde i appen. Appen viser den firecifrede kode, du skal
taste i MitID-appen, og henter derefter data. Der er ingen server, ingen konto og
ingen telemetri: alt kører på din egen Homey, og login foregår direkte
mod værkets selvbetjening.

Fjernvarme Horsens bruger E|Forsyning: her logger du ind med forbrugernummer og
webpinkode i stedet for MitID, og appen henter selv data to gange i døgnet.
Koden gemmes på din Homey og sendes kun til E|Forsyning.

Sensorer
--------
Forbrug seneste døgn, denne måned og år til dato, retur- og fremløbstemperatur,
afkøling, cirkulationsvand, saldo, varmepris, pris pr. døgn og måned samt
afkølingsbonus eller -gebyr i øre pr. kWh.

Forbrugshistorik
----------------
Første sync henter hele historikken, senere syncs kun de nye dage.
Historikken vises som søjler pr. dag med gennemsnitslinje, pris for perioden og
detaljer pr. dag.

Tre widgets til dashboards
--------------------------
- Forbrugshistorik: kWh pr. dag med gennemsnit og pris for perioden.
- Returtemperatur: grøn under og rød over dagens forventede retur, med
  forventet- og gennemsnitslinje.
- Fjernvarme nu: retur, fremløb, døgn, din pris, måned, saldo og sidst
  synkroniseret.

Årsudgift
---------
Faste bidrag fra værkets takst plus forbrug år til dato, og et skøn for hele året
ud fra boligarealet.

Flows
-----
Synk nu, data blev hentet, sync fejlede, retur over forventet, månedspris over
grænsen, ingen sync i for mange dage, MitID-koden er klar, og en betingelse for
"månedspris er over X".

Godt at vide
------------
- Appen indeholder 95 forudindstillede danske fjernvarmeværker: 20 på KMD Min
  Forsyning og 75 på E|Forsyning. Nogle af E|Forsyning-værkerne står som "ikke
  afprøvet endnu". Ukendte værker kan indtastes manuelt.
- MitID (KMD-værkerne) kræver en godkendelse pr. sync. Koden vises i indstillingerne, og et flow
  kan sende den som push.
- Widgets kræver Homey Pro med firmware 12.3 eller nyere.

Kildekode, fejlrapporter og privatlivspolitik
---------------------------------------------
https://github.com/frozen-commit/fjernvarme-homey
