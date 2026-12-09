# Release 2.1.0 (5): store submission copy

Everything to paste into App Store Connect and Google Play Console for this release. Build steps are in [../RELEASE.md](../RELEASE.md). Anything not mentioned here is unchanged from [RELEASE-2.0.3.md](RELEASE-2.0.3.md).

| | |
|---|---|
| Version | **2.1.0** (iOS "Version", Android `versionName`) |
| Build | **5** (iOS "Build", Android `versionCode`) |
| Bundle / application ID | `co.techcatalyst.gsin` |
| Release name (Play) | **2.1.0 (5): Reading upgrades** |
| App Store status | Update to the live app (id6824711002). If 2.0.3 is still unsubmitted in "Prepare for Submission", change that version's number to 2.1.0 and swap in build 5 instead of creating a new version |
| Google Play status | Update to 2.0.3 |
| Uploads | `build/ios/ipa/*.ipa` and `build/app/outputs/bundle/release/app-release.aab` |

### What changed since 2.0.3

| Change | Commit |
|---|---|
| Reading time ("N min read") on every feed card and at the top of each story. | `a129728` |
| Read marks: stories you have opened are dimmed in the feeds (the last 500 are remembered on the device). | `a129728` |
| News tab: a "N new stories" pill that jumps to the top, new stories listed first in each desk, and a "Before your last visit" rule. A new visit starts after 30 minutes away. | `a129728` |
| Text size: A− / A+ on the story screen (5 steps). | `a129728` |
| Loading placeholders (skeletons) on the News tab, topic and search feeds, the story screen and the brief. They don't pulse when Reduce Motion is on. | `a129728` |
| Android build tooling: Gradle 9.1, Android Gradle Plugin 9.0.1, Kotlin 2.3.20 (built-in Kotlin); Firebase plugins updated. No visible change. | `77c8ddb`, `115ba31` |
| Web only: reading features above, plus SEO and AI-crawler support. Needs no app update. | `232ccf0`, `8326f6c` |

No server change is needed for this release: read marks, last-visit and text size live on the device.

---

## 1. What's New / release notes

### App Store: "What's New in This Version" (max 4000)

```
Read your way.

• See how long a story takes to read, right on the card.
• Stories you've already opened are dimmed, so you can spot what's new at a glance.
• The News tab now shows how many stories arrived since your last visit and lists them first, with a marker where your last visit ended.
• Adjust the story text size with A− and A+.
• Smoother loading across the app.
• Bug fixes and performance improvements.
```

### Google Play: release notes (max 500 per language)

```
<en-US>
Read your way.
• Reading time on every story
• Stories you've opened are dimmed
• See what's new since your last visit, listed first
• Adjust story text size with A− and A+
• Smoother loading
• Bug fixes and performance improvements
</en-US>
```

---

## 2. Store listing (both stores)

The name, subtitle, short description and keywords are unchanged. Update the promotional text and the full description; the only change in the description is the NEWS section.

### App Store promotional text (max 170; you can change this without a new review)

```
New in 2.1: reading time, read marks, what's new since your last visit, and adjustable text size. Free to read, no account needed.
```

### Full description (App Store max 4000 / Play max 4000)

```
Global Super Intelligence News is a graded feed of artificial intelligence and the path to superintelligence. Every 30 minutes, the radar sweeps 44 primary sources, including lab announcements, research papers, security research teams, government releases and company filings, and grades every story against a strict rubric. Analysis and forecasts are always labelled as such.

Real intelligence. A clearer tomorrow.

TWO BRIEFS A DAY
The app opens on the latest brief. A morning edition and an evening edition condense the day into what matters:
• Yesterday's calls, graded: what we said would happen, and whether it did
• Critical intelligence
• Trends and cross-domain insights
• A watchlist for the next 24 to 72 hours
Tap the date to open a calendar and read any past brief.

BREAKING NEWS
When a real breaking story lands, it scrolls across the top of every screen. Tap it to read. Turn on alerts to be notified the moment it happens, and open the bell to catch up on any alert you missed. Breaking is reserved for news that is actually breaking.

NEWS
Start with the lead story, then read one clean list grouped by topic, busiest first. Stories that arrived since your last visit come first, every card shows its reading time, and the ones you've read are dimmed. Use the topic pills to stick to what you follow, and A− / A+ to set the text size.

WATCHLIST
See what is coming next across the field, in one place.

TEN DESKS
Frontier Models & AGI · Defense & National Security · Cybersecurity · Medical & Life Sciences · Policy & Regulation · Private Sector & Enterprise · Compute & Chips · Robotics & Autonomy · AI Safety & Alignment · Open Source & Developer Tools

SOURCES FIRST
Every story links to its original source. Summaries are there to help you decide what to read, not to replace the source.

FREE TO READ
Every story and every brief is free, with no paywall and no account. A free account lets you save stories and join the discussion.

Global Super Intelligence News is operated by Sirlopu Technology Services, LLC (dba TechCatalyst).
```

Unchanged (copy from [RELEASE-2.0.2.md](RELEASE-2.0.2.md)): app name, App Store subtitle, Play short description, App Store keywords.

---

## 3. URLs, categories, ratings and privacy forms

All unchanged. This release collects no new data: read marks, the last-visit time and the text size are stored only on the device and never sent to the server. The App Privacy and Data safety answers stay the same.

The age-rating caveat still applies: **the app can't block users yet**, which Apple guideline 1.2 asks for in apps with user comments.

---

## 4. Review notes

### App Store: App Review Information

Keep the existing notes. Replace the "NEW IN 2.0.3" section at the end with:

```
NEW IN 2.1.0
- Reading time: each feed card and story shows "N min read".
- Read marks: stories you have opened are dimmed in the feeds.
- News tab: after 30 minutes away, a "N new stories" pill appears, new stories are listed first in each topic, and a "Before your last visit" line marks older ones.
- Text size: A− / A+ on the story screen.
All of this is stored on the device only; no new data is collected.
```

- **Sign-in required:** stays checked with the existing demo account. Confirm it still signs in.
- **Contact:** unchanged.
- To see the "new stories" pill, open the News tab, leave the app for more than 30 minutes, and come back after new stories have arrived.

### Google Play: App access

Unchanged.

---

## 5. Assets

The screenshots are still from 2.0.1. They don't show the ticker, the bell, reading times or read marks. They are still accurate enough to reuse; to recapture, follow section 5 of [RELEASE-2.0.3.md](RELEASE-2.0.3.md).

---

## 6. Submission checklist

**iOS**
- [ ] Upload the `.ipa` with Transporter or Xcode Organizer
- [ ] App Store Connect: + Version → **2.1.0**, attach build **5** (or renumber an unsubmitted 2.0.3, see the table above)
- [ ] Paste What's New, and update the promotional text and full description
- [ ] Replace the "NEW IN 2.0.3" review-notes section with the one above; confirm the demo account still signs in
- [ ] On a real iPhone: open a story (it dims in the feed), change the text size, and check the "new stories" pill after a 30-minute gap
- [ ] Submit for review

**Android**
- [ ] Check the bundle is signed with the upload key: `keytool -printcert -jarfile build/app/outputs/bundle/release/app-release.aab | head -3` must not say `androiddebugkey`
- [ ] Create the release **2.1.0 (5): Reading upgrades**, upload the `.aab`, and paste the release notes
- [ ] Update the full description
- [ ] Run the same check on a real Android phone
- [ ] Roll out
