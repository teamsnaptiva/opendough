# OpenDough compared with leading dough apps

Researched on 2026-12-19 from the App Store and Play Store listings, release notes and user reviews linked below. "?" means the listing did not say. Ratings are the US App Store figures at that date. OpenDough's column describes this repository, and every row is covered by a test in `docs/ACCEPTANCE.md`.

Apps reviewed:
- [PizzApp+](https://apps.apple.com/us/app/pizzapp/id1228158792): the most established pizza calculator, 4.4★ from 188 ratings.
- [Ooni Pizza Ovens](https://apps.apple.com/us/app/ooni-pizza-ovens/id1043854726): the most-rated app in this space, 4.8★ from 5.1K ratings.
- [PizzAssistant](https://apps.apple.com/us/app/-/id1537301255)
- [Doughminator](https://apps.apple.com/app/id6745183523)
- [PizzaPlan](https://apps.apple.com/app/id6760261800)
- [breadly](https://apps.apple.com/us/app/id1521410011)
- [Sour & Dough](https://apps.apple.com/app/id6462694910)

Pizzalator and Sourdough Timer were checked, but their Play Store pages could not be read in full, so they are not in the table.

| Feature | OpenDough | PizzApp+ | Ooni | PizzAssistant | Doughminator | PizzaPlan |
|---|---|---|---|---|---|---|
| Price / model | **Free, open source (MIT)** | Free with ads and tracking | Free, login for saved calcs | Subscription, ads | Subscription / lifetime | Free + one-time Pro |
| Platforms | Any browser, installable PWA (iOS, Android, desktop) | iOS | iOS, Android | iOS | iOS | Apple platforms |
| Account / tracking | **None; data never leaves the device** | Tracking IDs | Tracking | Tracking IDs | No data collected | No account |
| Turkish | **Yes, with all 22 recipes fully translated** | Yes | No | No | No | No |
| Offline | **Yes (tested offline reopen)** | Refuses to start behind ad-blockers or VPNs (reviews) | ? | ? | ? | Yes |
| Baker's % and scaling by count/weight | Yes, from flour or target dough; 2/4/6 shortcuts | Yes | Yes | Yes | Yes | Yes |
| Preferment mass balance | **Direct, partial and 100 % biga, poolish, levain (feed ratio + hydration); invalid inputs rejected with a reason** | Yes, but reviews report negative poolish at 100 % and wrong multi-flour biga | Sourdough option | Yes | Yes | Pro |
| Yeast type conversion | Yes, assumption and source shown | Yes | Yes | ? | ? | Yes |
| Yeast from time and temperature | **Sourced reference table, applied only on request, plus a room-temperature time adjustment; no unsourced formula** | Yes (core feature) | Yes | Yes | Yes | Yes |
| Backward planning from serving time | **Yes, with start window, infeasible-target window, oven rounds and parallel preheat** | No | No | Yes | Yes | Yes |
| Step-by-step bake mode with timers | Yes, and it survives a reload | No | No | Yes | Yes | Yes |
| Calendar export | **Yes (.ics with reminders)** | No | No | ? | ? | Yes |
| Recipe library | 22 styles, each with its own steps, sources and troubleshooting, incl. Turkish pide, lahmacun, simit, bazlama | Several pizza styles | Hundreds of recipes | ? | 3 styles | 10 pizza styles + breads |
| Sources and geographical indications cited | **Yes, every recipe** | No | No | No | No | No |
| Bake journal with photos and ratings | Yes, with snapshot, actual amounts and per-pizza notes; an empty score is never zero | Partial | No | Yes | Yes | Yes |
| Recipe versioning, diff, branch, revert | **Yes** | No | No | No | No | No |
| Experiments and insights with n and tables | **Yes** | No | No | No | No | No |
| Costing per currency | **Yes** | No | No | No | No | No (shopping list) |
| Oven profiles and fit check | **Yes: size, capacity, max temperature; suggests size or count** | No | Bluetooth thermometer | No | No | Overlap warnings |
| Pan sizing by g/cm² | **Yes, rectangular and round** | Roman pan style | ? | ? | ? | ? |
| Desired dough temperature | Yes | Yes | No | Yes | ? | Hint only |
| Backup / export | **Versioned JSON with photos, preview, conflict resolution, atomic restore; readable Markdown** | Share | No | ? | Share | Backup, PDF |
| Accessibility checks | **axe in 2 engines × 2 languages × 2 themes × 4 widths; keyboard; 44 px targets** | Reviews mention warning colours that are not colour-blind safe | ? | ? | ? | ? |

## Where OpenDough leads

- It is the only open-source tool in the set, and the only one combining recipe versioning and diffs, costing, oven fitting and a cited source for every recipe.
- Its preferment maths is exact and validated: a 100 % biga at 45 % leaves 0 g flour and 250 g water. Contradictory inputs are refused with a reason. This is the area where reviews of the most popular calculator report errors.
- It runs entirely on the device: no account, no tracking, no ads, and it works offline after the first visit.
- It has the most complete Turkish catalogue (pide, lahmacun, simit, bazlama) with registration references.

## Where others are still ahead

- **Native integrations:** Live Activities, widgets and Bluetooth oven thermometers need native apps. OpenDough offers calendar export instead, so the calendar app can deliver background reminders.
- **Yeast model:** the commercial apps compute yeast from time and temperature with formulas they do not publish. OpenDough does not invent one. It shows the published reference points with their sources and adjusts fermentation times for room temperature under a stated rule of thumb.
- **Breadth:** Ooni has hundreds of recipes, PizzaPlan has flour profiles, and PizzAssistant has a community. OpenDough has 22 deeply documented styles and lets users create their own versions.
