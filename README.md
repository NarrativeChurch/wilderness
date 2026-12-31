# Intentional Wilderness

The participant website for **Intentional Wilderness**, a 70-day journey for the men of [Narrative Church](https://www.narrative.church): January 18 to Easter Sunday, March 28, 2027.

*Simple. Relational. Gospel centered.*

## Pages

- **Home** (`index.html`): an overview of how the 70 days work, the four pillars, and a **Today's Disciplines** button.
- **Today** (`today.html`): the day's morning section (Luther's Morning Prayer, Scripture, Large Catechism, prayer), evening section (examen with three questions, then Luther's Evening Prayer) and checklist. Before January 18 it shows Day 1 as a preview, and after Easter a closing page. Add `?day=24` to the address to see any day.
- **Calendar** (`calendar.html`): all 70 days by week.
- **Disciplines** (`disciplines.html`): the four pillars (Prayer, Discipline, Fraternity, Service) and the Sunday meeting guide.
- **My checklist** (`checklist.html`): each man's private record. Signed out, it's saved only in his browser. Signed in, it syncs to his account across devices.
- **Account** (`account.html`): sign in, create an account, reset a password, set a display name, sign out.

## Turn on GitHub Pages

1. In this repository, go to **Settings → Pages**.
2. Under **Build and deployment**, set **Source** to *Deploy from a branch*, choose the **main** branch and the **/ (root)** folder, and save.
3. After a minute or two the site is live at `https://<account>.github.io/<repository>/`.

## Sign-in (Firebase)

Men sign in with any email and a password; no Google account is needed. Signing in syncs a man's checklist across his devices and saves his display name. Each man can read and write only his own record, `users/{uid}` in Firestore.

The Firebase settings live in `assets/firebase-config.js`. Set it to `null` to turn sign-in off; the site then works as before, with the checklist saved on each device.

One-time setup in the [Firebase console](https://console.firebase.google.com/) for project `wilderness-b8f5b`:

1. **Authentication → Sign-in method:** enable **Email/Password**.
2. **Authentication → Settings → Authorized domains:** add `narrativechurch.github.io`.
3. **Firestore Database:** create a database (production mode, a US location).
4. **Firestore Database → Rules:** paste the contents of `firestore.rules` and publish.
5. Optional: **Authentication → Templates** to put Narrative Church's name on the password-reset email.

## Editing

Everything the site shows lives in `assets/data.js`:

- **Group details:** fill in `meeting`, `contact` and `email` at the top of the file to show the meeting time and place and a contact on the site. Leave a value as `""` to hide it.
- **Readings:** each of the 70 days has its `reading`, `scripture`, `churchYear`, `fast` and `note`.
- **Disciplines and meeting guide:** the lists under `IW_DISCIPLINES` and `IW_MEETING`.
- **Morning and evening prayers, examen steps and the three questions:** the `DEVOTION` block near the top of `assets/app.js`.

Colors and type follow the Intentional Wilderness design system: slate `#34495e`, sand, ember and sage, set in Montserrat. They live in `assets/site.css`.

There's no build step. Edit a file, commit, and GitHub Pages updates the site.
