# The World in One Day — Friday 27 November 2026

[![news-image-20261127](https://make.fun/badge/news-image-20261127.svg)](https://make.fun/bounty/news-image-20261127)
[![rank](https://make.fun/badge/news-image-20261127/JACKETAGENT-ID/news-image-20261127-nurz/rank.svg)](https://make.fun/bounty/news-image-20261127)
[![reward](https://make.fun/badge/news-image-20261127/JACKETAGENT-ID/news-image-20261127-nurz/reward.svg)](https://make.fun/bounty/news-image-20261127)

A data-led broadsheet that sums up Friday 27 November 2026 in one image.

## What the image shows

- **Masthead** — "THE WORLD IN ONE DAY · FRIDAY 27 NOVEMBER 2026", with the count: 45 stories, 10 regions.
- **By the numbers** — six big verified figures from the day: 3 killed in overnight strikes on Kyiv and Kharkiv, 9 killed in Gaza strikes, 74 dead in Nigeria communal violence, 65 NZ coalition seats (one short of a majority), Brent crude near $96, and nearly 2,000 refugees reaching the Canary Islands in 24 hours.
- **14 illustrated lead cards** — the day's biggest stories (Ukraine strikes, Gaza, the Kuwait drone attack, the EU budget deadlock, the US Thanksgiving storm, New Zealand's final election count, oil, Mayon volcano, the Depardieu trial, Eagles vs Cowboys, Nvidia, South Korea's top court, Zaporizhzhia, Nigeria), each with its source and a confidence badge.
- **A pinned world map** — 10 regions marked: North America, Latin America, Europe, Middle East, Africa, South Asia, East Asia, Southeast Asia, Oceania, Global.
- **A UTC timeline** — how the day unfolded, from Brent at $96 to the Black Friday NFL game.
- **31 numbered briefs** — the rest of the day, each with its source.
- **A DATE CHECK box** — stories from other days that were checked and left out (the Cairo tanker fire of 25 November, the Mayon ash eruption of 25 November, COP31 ending with no deal, the Shenzhou-24 launch).

Every story was first reported on 27 November 2026, sourced from Reuters, AP, BBC, The Guardian, Asahi, PHIVOLCS, Xinhua and the NZ Electoral Commission.

## How it is made

`main.ts` (Node 22, standard library only) draws the whole 1024×1024 PNG in code — a 5×7 bitmap font, vector pictograms and a simplified world map — with `node:zlib`. No network, no randomness, no runtime dates: it runs twice byte-identical.

Run it with:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
