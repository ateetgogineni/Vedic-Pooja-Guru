# Puja Guru — Production Art Prompt Pack (Google Flow)

Goal: produce all production art in **as few Flow generations as possible** (daily credit limit).
Each prompt makes ONE **sheet** of many separate assets on a flat white background. We then slice the
sheet into individual transparent PNGs with `scripts/slice-art-sheet.py`.

Flow settings: project "Puja Guru - Production Art", Nano Banana 3, **2k**, **x1 output**, 16:9
(use 1:1 only where noted).

## Global style block (paste at the start of EVERY prompt)

> Warm devotional illustration style "Sanatana Serenity": soft hand-painted look, clean flat shapes with gentle
> gradients, thin warm-brown outline (#5B3A21) around every object, rich saffron #E9862E, kumkum red #AA3529,
> temple gold #C59827, sacred green #4C7A5A, ivory #FBF6EC. Respectful, serene, traditional South Indian
> (Telugu) feel. Every object fully separate with generous empty white space between objects (at least 8% of
> sheet width), nothing touching or overlapping, nothing cropped at the edges.
> BACKGROUND: perfectly flat pure white #FFFFFF everywhere, no shadows, no floor, no glow, no gradient, no
> vignette, no texture on the background. NO text, NO letters, NO numbers, NO watermark, NO grid lines, NO labels.

## Sheets (budget: 10 generations + up to 4 retries = 14)

| # | Sheet | Count | Layout | Used in |
|---|---|---|---|---|
| S1 | Brand + splash + onboarding | 6 | 3x2 | App icon, Splash, Onboarding x3, logo mark |
| S2 | Deities A | 6 | 3x2 | Dhyana covers, pooja banners |
| S3 | Deities B | 6 | 3x2 | Dhyana covers |
| S4 | Samagri A (pooja items) | 8 | 4x2 | Checklist, Store products |
| S5 | Samagri B (pooja items) | 8 | 4x2 | Checklist, Store products |
| S6 | Store categories + kits | 8 | 4x2 | Store tab |
| S7 | Festivals | 8 | 4x2 | Home festival card, Panchangam Festivals |
| S8 | Tab + feature icons (coloured) | 12 | 4x3 | Bottom tabs, Home tiles |
| S9 | Panchangam + Dhyana UI art | 8 | 4x2 | Panchangam header, Dhyana player, japa mala |
| S10 | Empty states + badges | 8 | 4x2 | Empty cart/orders/search, streak badges, success |

Name each slice in the order the objects are listed (left→right, top→bottom). Slice names below.

### S1 — Brand + splash + onboarding (3x2)
Objects, in order:
1. `app-icon-mark`: round-corner square emblem, a glowing brass diya with a small golden Om above the flame, saffron-to-gold gradient tile
2. `splash-diya`: large brass diya with a bright flame resting on an open lotus
3. `logo-mark`: simple golden Om inside a lotus ring, flat
4. `onboard-1-guidance`: a family seated around a small pooja altar, a gentle glowing guide spirit/phone showing guidance
5. `onboard-2-quantity`: a pooja thali with items and a small abacus-like counting motif (calculator without numbers)
6. `onboard-3-voice`: a priest-like gentle figure with sound waves and a mic motif, chanting

### S2 — Deities A (3x2) — each seated/standing on a lotus pedestal, calm face, halo (prabhavali)
1. `deity-ganesha` 2. `deity-lakshmi` 3. `deity-shiva` (Shiva lingam with Nandi? -> Shiva in meditation) 4. `deity-venkateswara` 5. `deity-hanuman` 6. `deity-rama` (Sri Rama with Sita, Lakshmana, Hanuman family portrait as one object)

### S3 — Deities B (3x2)
1. `deity-narayana` (Vishnu reclining or standing with conch+chakra) 2. `deity-krishna` (with flute) 3. `deity-subrahmanya` (with peacock and vel) 4. `deity-durga` (on lion) 5. `deity-saraswati` (with veena) 6. `deity-sai` (Sai Baba seated)

### S4 — Samagri A (4x2)
1. `item-hibiscus` red hibiscus flowers 2. `item-durva` durva grass bundle 3. `item-bananas` bananas 4. `item-marigold-garland` marigold garland 5. `item-coconut` coconut with kumkum 6. `item-kumkum` kumkum and haldi in small brass bowls 7. `item-modak` modak and laddu on a leaf 8. `item-akshata` akshata rice in a brass plate

### S5 — Samagri B (4x2)
1. `item-incense` incense sticks in a holder 2. `item-camphor` camphor on a brass plate with flame 3. `item-diya-oil` diya with oil and ghee 4. `item-red-cloth` folded red asana cloth 5. `item-mat` rolled seating mats 6. `item-betel` betel leaves and nuts 7. `item-bell-aarti` temple bell and aarti plate 8. `item-kalasam` kalasam pot with mango leaves and coconut

### S6 — Store categories + kits (4x2)
1. `cat-kits` gift-like pooja kit box with ribbon 2. `cat-samagri` brass thali of samagri 3. `cat-flowers` basket of flowers & fruits 4. `cat-lamps` lamps and incense 5. `cat-idols` small clay Ganesha idol on a pedestal 6. `cat-cloth` folded cloth and mat 7. `kit-vinayaka-chavithi` Vinayaka Chavithi kit (clay Ganesha, patri, kumkum) 8. `kit-satyanarayana` Satyanarayana kit (kalasam, banana, prasadam bowl)

### S7 — Festivals (4x2) — each a round medallion illustration
1. `fest-ugadi` neem, mango leaves, pachadi 2. `fest-sankranti` kites, sugarcane, rangoli, cow 3. `fest-shivaratri` lingam, bilva leaves, moon 4. `fest-ramanavami` Rama bow & arrow with lotus 5. `fest-vinayaka` Ganesha idol with modaks 6. `fest-dasara` Durga, bow, victory 7. `fest-deepavali` rows of diyas, rangoli 8. `fest-karthika` thousands of tiny diyas on water leaf

### S8 — Tab + feature icons, coloured (4x3)
1. `tab-home` 2. `tab-panchangam` (calendar with sun) 3. `tab-poojas` (open book with diya) 4. `tab-dhyana` (lotus with meditation figure) 5. `tab-store` (brass shop basket) 6. `ic-checklist` 7. `ic-headcount` (family) 8. `ic-muhurat` (clock with sun) 9. `ic-priest-call` (priest + phone) 10. `ic-assistant` (om chat bubble) 11. `ic-reader` (palm-leaf manuscript) 12. `ic-pujari-mode` (priest voice waves)

### S9 — Panchangam + Dhyana UI art (4x2)
1. `pg-sun` rising sun 2. `pg-moon` crescent moon 3. `pg-nakshatra` star cluster 4. `pg-rahu` dark serpent eclipse disc 5. `dh-lotus-player` large open lotus for player 6. `dh-mala` rudraksha japa mala loop 7. `dh-bell` brass temple bell 8. `dh-om` golden Om symbol

### S10 — Empty states + badges (4x2)
1. `empty-cart` empty brass thali 2. `empty-orders` closed gift box 3. `empty-search` lotus with magnifier 4. `empty-offline` diya with a cloud 5. `badge-streak-7` small diya medal 6. `badge-streak-30` lotus medal 7. `badge-streak-108` golden Om medal 8. `success-order` thali with a green tick garland

## Flow tips to conserve credits
- Generate S1 first, check style, then reuse the exact style block for the rest.
- If a sheet comes out with objects touching, use Flow's edit with "separate the objects further apart" before regenerating.
- Do not retry for minor flaws: single objects can be fixed with Flow's image editor on a cropped slice.
