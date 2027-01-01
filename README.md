# MuniLens

I built MuniLens to turn 330 pages of public bond documents into a two-page client brief. It takes one real hospital bond sale, compares its three documents, and shows what changed, what to ask the client, and the exact page behind every fact.

**Deal:** Stanford Health Care, California Health Facilities Financing Authority Revenue Bonds, 2026 Series A and B.

## What it does

- **Coverage Brief:** six key developments, five client discussion priorities, and pro forma principal by fiscal year as a skyline, chart, or table. You can edit it and export it as a PDF.
- **Transaction Review:** the proposal, official statement, and audit side by side, a timeline of when the bonds can change, and open items with an owner and a status.
- **Structuring:** sizes a new bond issue under three repayment structures, and shows what a rise in yields does. It also has a pricing check that matches both published prices to three decimals, and a yield sensitivity table.
- **Validation:** how the AI did on my 41 questions with known answers, which mistakes my checks catch and miss, and my plan for launching it at a bank.
- **Analyze a document:** replays a recorded AI run with its evidence, or finds the pages most likely to answer ten common questions in any readable bond PDF, on your own device.

## How it works

1. A search picks the pages most likely to hold an answer.
2. An AI reads those pages and gives an answer with an exact quote.
3. Plain code checks that the quote is on the page and the number matches. It does not judge meaning, so a person still reviews it.
4. Plain code does all of the pricing math.

The opening picture is also a chart. Each window in the five front buildings is $1 million of principal due. `scene/towers.py` renders it in Blender.

See the [product specification](public/MuniLens-Product-Specification.pdf) for requirements, architecture, evaluation, and controls.

## Test results, December 31, 2026

| Test | Result |
| --- | --- |
| Bond prices | 2 of 2 match exactly |
| Debt sizing | Rebuilds the real Series B principal, $178,035,000, from a $500M target |
| Finding facts | 28 to 30 of 31, depending on the set-up |
| Questions the documents cannot answer | 0 of 4 answers made up, in every set-up |
| Harder questions with math across documents | 8 and 6 of 10 |
| Planted copying mistakes caught by code | 127 of 127 |
| A real number used for the wrong question, caught by code | 0 of 20 |

I ran this as a small test on one deal. The saved answers are in `src/data/runs.json`.

## Run it

```
npm install
npm run dev
npm test
```

AI reading of new documents is off by default. To turn it on, set `ANTHROPIC_API_KEY` and `MUNILENS_UPLOADS=on` on the server. The key never reaches the browser.

## Notes

Built by Katie Robinson with React, the open-source Salt Design System, and AI coding tools. It uses only public documents. It is independent, and it is not affiliated with or approved by JPMorganChase or Stanford Health Care. It is not financial advice.
