// What readers may see. Google Play's News policy (and our own principle that
// summaries serve the original source) requires every story to name its
// original publisher, and the app to carry content under three months old.
//
// - Attribution: a story whose only "source" is an aggregator (Google News, a
//   bare "RSS" label) and has no `publisher` is kept in the database but left
//   out of every public listing and permalink until n8n supplies the publisher.
// - Freshness: listings only carry stories from the last MAX_AGE_DAYS. Older
//   stories still open by direct link.

// FEED_MAX_AGE_DAYS overrides the window (tests that load the fixed-date
// samples set it high). Read per call so a test can change it.
const MAX_AGE_DAYS = 90;
const maxAgeDays = () => parseInt(process.env.FEED_MAX_AGE_DAYS, 10) || MAX_AGE_DAYS;

const AGGREGATOR_SOURCE_RX = /^\s*(google news|news\.google\.com|rss)\s*$/i;
const AGGREGATOR_URL_RX = /^https?:\/\/news\.google\.com\//i;

const isAggregatorSource = (s) => !s || !String(s).trim() || AGGREGATOR_SOURCE_RX.test(String(s));
const isAggregatorUrl = (u) => AGGREGATOR_URL_RX.test(String(u || ''));

// True when a reader can tell who originally published the story.
function isAttributed(item = {}) {
  if (item.publisher && String(item.publisher).trim()) return true;
  return !isAggregatorSource(item.source) && !isAggregatorUrl(item.url);
}

// Mongo condition matching stories with no identifiable publisher.
const UNATTRIBUTED = {
  publisher: { $in: [null, ''] },
  $or: [
    { source: { $in: [null, '', AGGREGATOR_SOURCE_RX] } },
    { url: AGGREGATOR_URL_RX },
  ],
};

const freshCutoff = () => new Date(Date.now() - maxAgeDays() * 24 * 3600 * 1000);

// Base filter for anything a reader sees. `fresh: false` for permalinks and
// the sitemap, where an older story may still be opened.
function publicFilter({ fresh = true } = {}) {
  const f = { hidden: { $ne: true }, $nor: [UNATTRIBUTED] };
  if (fresh) f.published = { $gte: freshCutoff() };
  return f;
}

// The later of a caller's own lower bound and the freshness cutoff.
function freshSince(date) {
  const cutoff = freshCutoff();
  return date && date > cutoff ? date : cutoff;
}

module.exports = {
  MAX_AGE_DAYS,
  isAggregatorSource,
  isAggregatorUrl,
  isAttributed,
  publicFilter,
  freshSince,
  freshCutoff,
};
