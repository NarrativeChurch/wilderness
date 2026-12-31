# Intentional Wilderness

The participant website for **Intentional Wilderness**, a 70-day journey for the men of [Narrative Church](https://www.narrative.church): January 18 to Easter Sunday, March 28, 2027.

*Simple. Relational. Gospel centered.*

## Pages

- **Home** (`index.html`): an overview of how the 70 days work, the four pillars, and a **Today's Disciplines** button.
- **Today** (`today.html`): the day's morning section (Luther's Morning Prayer, Scripture, Large Catechism, prayer), evening section (examen with three questions, then Luther's Evening Prayer) and checklist. Before January 18 it shows Day 1 as a preview, and after Easter a closing page. Add `?day=24` to the address to see any day.
- **Calendar** (`calendar.html`): all 70 days by week.
- **Disciplines** (`disciplines.html`): the four pillars (Prayer, Discipline, Fraternity, Service) and the Sunday meeting guide.
- **My checklist** (`checklist.html`): each man's private record. It's saved only in his own browser and never sent anywhere.

## Turn on GitHub Pages

1. In this repository, go to **Settings → Pages**.
2. Under **Build and deployment**, set **Source** to *Deploy from a branch*, choose the **main** branch and the **/ (root)** folder, and save.
3. After a minute or two the site is live at `https://<account>.github.io/<repository>/`.

## Editing

Everything the site shows lives in `assets/data.js`:

- **Group details:** fill in `meeting`, `contact` and `email` at the top of the file to show the meeting time and place and a contact on the site. Leave a value as `""` to hide it.
- **Readings:** each of the 70 days has its `reading`, `scripture`, `churchYear`, `fast` and `note`.
- **Disciplines and meeting guide:** the lists under `IW_DISCIPLINES` and `IW_MEETING`.
- **Morning and evening prayers, examen steps and the three questions:** the `DEVOTION` block near the top of `assets/app.js`.

Colors and type follow the Intentional Wilderness design system: slate `#34495e`, sand, ember and sage, set in Montserrat. They live in `assets/site.css`.

There's no build step. Edit a file, commit, and GitHub Pages updates the site.
