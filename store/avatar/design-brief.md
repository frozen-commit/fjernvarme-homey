# Designbrief: profilavatar til "Frozen Commit"

Bruges som avatar på Athom-udviklerkontoen (Homey App Store) og senere på GitHub.
Den skal være neutral og ikke bundet til én app, fordi der kommer flere apps.

## Format

| Krav | Værdi |
| --- | --- |
| Master | 1024 × 1024 px, kvadratisk, PNG, sRGB |
| Eksporter også | 512 × 512 og 128 × 128 px |
| Baggrund | Mørk navy gradient, lodret: `#132642` (top) → `#071120` (bund) |
| Form | Cirkulær besparelse; alt indhold inden for 88 % af diameteren |
| Filer | Gennemsigtige hjørner uden for cirklen (eller ren navy firkant, hvis det er nemmere) |

## Komposition

- Centreret monogram **FC**, versalhøjde ca. 46–50 % af canvashøjden.
- Bogstaverne skal fylde cirklen, men have luft til kanten (mindst 12 % af diameteren).
- Ingen andre elementer end frost-effekterne. Ingen ramme, ingen tekst, intet vandmærke.
- Valgfrit: 8–14 bitte store iskrystaller/lysprikker, alle inde i bogstavernes flader eller tæt på kanterne, ingen der dækker bogstavdetaljer.

## Typografi

- Geometrisk eller grotesk, fed sans-serif: Inter SemiBold, Poppins SemiBold eller
  Segoe UI Semibold. Ingen serif, ingen outline-font, ingen kursiv.
- Let letterspacing (+1–2 %). Bogstaverne må ikke røre hinanden.
- Mindste stregtykkelse: 6 % af versalhøjden, så det holder ved 40 px.

## Farver

| Element | Hex |
| --- | --- |
| Baggrund, top | `#132642` |
| Baggrund, bund | `#071120` |
| Bogstaver, top | `#E4F6FF` |
| Bogstaver, bund | `#7EC7F0` |
| Rimfrost / kant | `#FFFFFF` |
| Koldt skær bag bogstaverne | `#7FE3FF` (ca. 25–30 % opacitet, blur 4–6 % af canvas) |

## FROST-EFFEKTEN (det der skal gøre dem "frozen")

1. **Isglas-gradient i bogstaverne:** lodret fra næsten hvid i toppen til lys isblå
   i bunden, så det ligner frostglas og ikke bare hvide bogstaver.
2. **Rimfrost-kant:** en 2–3 px hvid, let blødgjort kant rundt om bogstavernes
   silhuet, som rim der har lagt sig på glasset.
3. **Mikrokrystaller:** meget fin, klynget støjstruktur inde i bogstaverne, kraftigst
   nær kanterne, 15–25 % hvid opacitet. Må ikke sløre bogstavformen.
4. **Et enkelt koldt skær:** en tynd diagonal lysstribe hen over bogstaverne,
   15–20 % hvid opacitet, som lys der brydes i is.
5. **Kold glød bag bogstaverne:** svag cyan halo, så de løfter sig fra baggrunden.

## Skalérbarhed (vigtigst)

- Ved **40 × 40 px** skal man kunne læse "F" og "C" med det samme.
- Kontrast mellem bogstaver og baggrund: mindst 7:1.
- Ingen detaljer mindre end 4 % af canvasbredden.
- Test altid i 40 px, 64 px og 128 px, og i gråtoner.

## Undgå

- Fotorealisme, 3D-bevel, glaspaneler med tyk kant, skygger under bogstaverne.
- Istapper der hænger under baseline, eller snefnug oven på bogstaverne.
- Støj eller frost, der gør kanterne takkede i lille størrelse.
- Mere end to skriftvægte, flere farver eller gradienter i baggrunden der sænker
  kontrasten.

## Klar-til-brug prompt (engelsk, til billedgenerator)

> Circular profile avatar, 1024x1024, flat vector style. Centered monogram "FC" in a
> bold geometric sans-serif (Inter SemiBold), cap height about half the canvas,
> slight letterspacing. Letters in an icy glass gradient from near-white #E4F6FF at
> the top to light ice blue #7EC7F0 at the bottom, with a soft white rime outline
> hugging the letter shapes, a few tiny white ice crystals inside the letters and
> one subtle diagonal sheen. Dark navy radial/vertical background gradient
> #132642 to #071120 with a faint cyan glow #7FE3FF behind the letters. Clean,
> minimal, high contrast, crisp edges, no text besides FC, no frame, no watermark,
> no photorealism, no 3D bevel, no drop shadows, no snowflakes on top of the
> letters. Must stay readable at 40x40 px.

Negative prompt:

> photorealistic, 3D render, bevel, emboss, glass panel, frame, border, watermark,
> extra text, icicles hanging below letters, snow caps, heavy noise, blurry edges,
> thin strokes, serif, script font, busy background, low contrast, rainbow colors.
