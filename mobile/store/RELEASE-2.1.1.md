# Release 2.1.1 (6): Google Play News policy fixes

Google Play rejected 2.1.0 (5) under the News & Magazines policy. This release fixes what the rejection listed. Build steps are in [../RELEASE.md](../RELEASE.md). Anything not mentioned here is unchanged from [RELEASE-2.1.0.md](RELEASE-2.1.0.md).

| | |
|---|---|
| Version | **2.1.1** (iOS "Version", Android `versionName`) |
| Build | **6** (iOS "Build", Android `versionCode`) |
| Bundle / application ID | `co.techcatalyst.gsin` |
| Release name (Play) | **2.1.1 (6): Contact page and source attribution** |
| Google Play status | Resubmit as an update. 2.1.0 (5) was rejected, so the live version is still 2.0.3 |
| App Store status | Optional. Ship it as 2.1.1 to keep the two stores in step |
| Uploads | `build/app/outputs/bundle/release/app-release.aab` (and `build/ios/ipa/*.ipa` if shipping iOS) |

## What Google asked for, and what changed

| Google's request | Fix | Where |
|---|---|---|
| A website and in-app contact page with an email or phone number | New **Contact us** page on the web at `/contact` and a native **Contact us** screen in the app (Account → Contact us). Both show `support@techcatalyst.co` and the publisher, Sirlopu Technology Services, LLC d/b/a TechCatalyst. The web footer and About page link to it. | `client/src/pages/Contact.jsx`, `mobile/lib/screens/contact_screen.dart` |
| Content less than three months old | The API's feeds, front page, topics, RSS and alerts only carry stories from the last 90 days (`FEED_MAX_AGE_DAYS`). Older stories still open by direct link. | `server/utils/visibility.js` |
| Original source (author or publisher) for all articles | Since 2026-12-08, n8n sends `publisher` (always filled), `publisher_url` and `author` on every story and brief item. Older stories fall back to `source`. Stories read through an aggregator (Google News, a bare "RSS" label) are shown under the real publisher and link to the publisher's article. Any story with no identifiable publisher is kept out of the app and site. Every story shows "By {author} · {publisher}" and "Originally published by {publisher}". Brief items show "Source: {publisher}, by {author}". | `server/utils/ingest.js`, `server/utils/visibility.js`, story and brief screens |

**Deploy the API (Render) and the web (Netlify) before you resubmit.** The app reads the live API, so the reviewer sees the attributed, filtered feed and the web contact page straight away.

---

## 1. What's New / release notes

### Google Play: "Release notes" (max 500)

```
<en-US>
• New Contact us screen (Account → Contact us) to reach the editors by email.
• Every story now names its original publisher and, where available, the author, with a link to the original article.
• The feed focuses on the most recent coverage.
</en-US>
```

### App Store: "What's New in This Version"

```
• New Contact us screen (Account → Contact us) to reach the editors by email.
• Every story now names its original publisher and, where available, the author, with a link to the original article.
• The feed focuses on the most recent coverage.
```

## 2. Play Console checklist (do these before sending for review)

1. **Policy → App content → News apps declaration.** Answer that this is a news app. Website: `https://globalsinews.com`. Contact page: `https://globalsinews.com/contact`. Contact email: `support@techcatalyst.co`. Make sure every answer matches what the app does today.
2. **Store presence → Store settings → App category.** Category: **News & Magazines**.
3. **Store settings → Store listing contact details.** Email `support@techcatalyst.co`, website `https://globalsinews.com`.
4. **Check the newsroom.** Open the app or `https://gsin-api.onrender.com/api/v1/news?limit=5` and confirm stories from the last few hours. If n8n has stalled, fix it first: the reviewer has to see current content.
5. **Upload** the 2.1.1 (6) AAB to the production track (or the track 2.1.0 was rejected on), paste the release notes above, and send for review.
6. **Notes for the reviewer** (App content → App access, or the review notes field):

```
Contact page: in the app, Account tab → "Contact us" (email support@techcatalyst.co). On the web: https://globalsinews.com/contact
Sources: every story names its original publisher and author where available ("Originally published by …") and links to the original article. The feed carries only content from the last 90 days.
```
