# LinkedIn daily system for The Data Guy (strict)

The user's rule: every LinkedIn post copies **Karina Samsonova's LinkedIn style**, in the user's niche. Claude decides everything else. 3 posts a day, finished end to end. The user only copies and posts.

## Audience and lanes
- Indian freshers, non-tech graduates and career switchers, aged 20–26. Assume zero coding knowledge.
- Lanes: Excel, SQL, Python, Power BI, AI/LLM words. Rotation: Excel 35%, SQL 30%, Python 25%, Power BI/AI 10%.
- Use Indian context: ₹, IIT/NPTEL, Indian company examples.
- **Never** write about salary, LPA or packages. Never invent experience, jobs, stats or results. The only allowed proof is real code runs, the page's real reach, or a named public source.

## Daily slots (IST)
| Slot | Pillar rotation (pick one per slot, vary daily) |
|---|---|
| 8:30 AM | Roadmap with links: "If I were learning X in 2027, I'd skip ___ and build seven small things, one at a time." (one hook per tool, never repeat a tool within 14 days) · or famous name + free resources |
| 1:00 PM | Concept decision guide: a paradox or confession opening, a tiny worked example with real numbers, "Here's how I decide:", 6–8 lines in the form "X, when Y", one rule, then "Each card in the visual has one line of code and the result…" |
| 6:30 PM | Famous name + free (IIT, Microsoft, Google, Kaggle…) · tier list · before-you-apply checklist · "Stop X. Do Y instead." · borrowed public data (with a named source only) |

## Writing rules (Karina's style)
- Open with a fact or a confession. No greeting, no question opener, no emoji in the text, no hashtags.
- Numbered points, each one line starting with a verb or "when…". Put a link on its own line under each point when there's a resource.
- Short sentences, plain English, no hype words.
- End with exactly one of: proof, a question to carry, or a share line ("Send this to the friend who…").
- At most 1 promotional post in 10.
- Concept and tier-list posts end with a P.S. line like hers: "P.S. I explain one data topic simply every day. Follow The Data Guy so the next one reaches you." Once the user gives a newsletter or Topmate link, add it there.

## Visuals (Karina's 3 looks, branded "The Data Guy")
1. **Hand-drawn decision card** (template days/2026-12-18/card2.html): Kalam/Patrick Hand, warm white, blue rounded boxes, green code pill, orange output pill, a yellow takeaway note.
2. **Editorial newspaper card** (template days/2026-12-18/card3.html): cream #FBF6EE, a masthead "THE DATA GUY | <SECTION> | VOL. 01 · <date>", a black serif headline with the key phrase in red #B3121B, an italic dek with a red bar, a ruled table with dark-green number boxes and highlighted phrases.
3. **Tier list** (red/orange/yellow/green rows). Use text tiles only, since remote cover images can't be loaded.
- Roadmap posts are text only (LinkedIn shows a link preview).
- The 6:30 PM post always also gets a moving MP4: `node animate.js days/<date>/card3.html site/img/<date>-3.mp4` (blocks slide in, highlights sweep, 4s hold). Set "video" in posts.json. LinkedIn autoplays native video muted in the feed.
- 1080×1350. Every card is filled top to bottom (render.js prints the gap; it must be about 0). Body text 22px or larger.
- Every number in a card comes from a real run (Python/sqlite3/pandas) done that day.

## Build steps
1. Read `used.json` from the artifact (slug f7f1461e-3f58-4cf5-ba7a-65f81b78989d) and never repeat a title or hook+tool pair.
2. Write the 3 posts. Run the code behind every number.
3. Copy a template into days/<date>/cardN.html, edit it, then run `node render.js days/<date>` and look at each PNG.
4. Write site/posts.json (date, posts[slot, pillar, title, text, image, note]) and append to site/used.json. Republish with publish_files: index.html, posts.json, used.json, img/<date>-N.png, removing the previous day's images (latest day only).
