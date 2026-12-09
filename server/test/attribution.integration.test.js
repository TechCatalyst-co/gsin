// Google Play News policy: every story names its original publisher, and the
// feed only carries content from the last 90 days.
const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const { startDb, stopDb, buildApp, makeUser } = require('./helpers');

process.env.FEED_MAX_AGE_DAYS = '90';
const NewsItem = require('../models/NewsItem');
const { isAttributed, isAggregatorSource } = require('../utils/visibility');

const app = buildApp();
const KEY = { 'x-api-key': process.env.API_KEY };
const now = () => new Date().toISOString();
let editor;

test.before(async () => {
  await startDb();
  await NewsItem.init();
  editor = await makeUser({ name: 'Editor', role: 'editor' });
});
test.after(stopDb);

const urls = (res) => res.body.items.map((i) => i.url);

test('aggregator helpers', () => {
  assert.ok(isAggregatorSource('Google News'));
  assert.ok(isAggregatorSource(' rss '));
  assert.ok(isAggregatorSource(''));
  assert.ok(!isAggregatorSource('Reuters'));
  assert.ok(!isAttributed({ source: 'Google News', url: 'https://news.google.com/rss/articles/x' }));
  assert.ok(!isAttributed({ source: 'Reuters', url: 'https://news.google.com/rss/articles/x' }));
  assert.ok(isAttributed({ source: 'Google News', publisher: 'Reuters', url: 'https://news.google.com/rss/articles/x' }));
  assert.ok(isAttributed({ source: 'Reuters', url: 'https://reuters.com/a' }));
});

test('ingest maps publisher, original author and original url', async () => {
  await request(app).post('/api/news').set(KEY).send({
    title: 'Attributed via Google News',
    url: 'https://news.google.com/rss/articles/abc',
    original_url: 'https://www.reuters.com/tech/ai-story',
    source: 'Google News',
    publisher: 'Reuters',
    original_author: 'Jane Doe',
    published: now(),
  }).expect(200);
  const doc = await NewsItem.findOne({ url: 'https://www.reuters.com/tech/ai-story' }).lean();
  assert.ok(doc, 'stored under the original url');
  assert.equal(doc.publisher, 'Reuters');
  assert.equal(doc.source, 'Reuters');
  assert.equal(doc.author, 'Jane Doe');
  assert.equal(await NewsItem.countDocuments({ url: 'https://news.google.com/rss/articles/abc' }), 0);
});

test('the live n8n shape: publisher, publisher_url and author, with an empty url and byline on Google News', async () => {
  await request(app).post('/api/news').set(KEY).send([
    { title: 'Wiz finding', url: 'https://www.wiz.io/blog/finding', source: 'wiz.io', source_domain: 'wiz.io',
      publisher: 'Wiz Research', publisher_url: 'https://www.wiz.io', author: 'Ann Lee', published: now() },
    { title: 'Via Google News', url: 'https://news.google.com/rss/articles/live1', source: 'Google News',
      publisher: 'The Record', publisher_url: '', author: '', published: now() },
    { title: 'Bad publisher url', url: 'https://example.com/bad-pub', source: 'Example', publisher: 'Example',
      publisher_url: 'javascript:alert(1)', published: now() },
  ]).expect(200);
  const wiz = await NewsItem.findOne({ url: 'https://www.wiz.io/blog/finding' }).lean();
  assert.equal(wiz.publisher, 'Wiz Research');
  assert.equal(wiz.publisherUrl, 'https://www.wiz.io');
  assert.equal(wiz.author, 'Ann Lee');
  const gn = await NewsItem.findOne({ url: 'https://news.google.com/rss/articles/live1' }).lean();
  assert.equal(gn.publisher, 'The Record');
  assert.equal(gn.source, 'The Record');
  assert.equal(gn.publisherUrl, undefined);
  assert.equal(gn.author, undefined);
  const bad = await NewsItem.findOne({ url: 'https://example.com/bad-pub' }).lean();
  assert.equal(bad.publisherUrl, undefined);

  const feed = await request(app).get('/api/news?limit=100').expect(200);
  assert.ok(urls(feed).includes('https://news.google.com/rss/articles/live1'), 'Google News story with a publisher is shown');
});

test('a javascript: original_url is ignored', async () => {
  await request(app).post('/api/news').set(KEY).send({
    title: 'Bad original', url: 'https://example.com/bad-original', original_url: 'javascript:alert(1)',
    source: 'Example Wire', published: now(),
  }).expect(200);
  assert.ok(await NewsItem.findOne({ url: 'https://example.com/bad-original' }).lean());
});

test('unattributed aggregator stories stay out of public views', async () => {
  await request(app).post('/api/news').set(KEY).send([
    { title: 'Bare Google News', url: 'https://news.google.com/rss/articles/bare', source: 'Google News', published: now(), category: 'Cybersecurity' },
    { title: 'No source at all', url: 'https://example.com/no-source', published: now(), category: 'Cybersecurity' },
    { title: 'Named outlet', url: 'https://example.com/named', source: 'SecurityWeek', published: now(), category: 'Cybersecurity' },
  ]).expect(200);

  const feed = await request(app).get('/api/news?limit=100').expect(200);
  assert.ok(urls(feed).includes('https://example.com/named'));
  assert.ok(!urls(feed).includes('https://news.google.com/rss/articles/bare'));
  assert.ok(!urls(feed).includes('https://example.com/no-source'));

  const front = await request(app).get('/api/news/front-page').expect(200);
  const frontUrls = JSON.stringify(front.body);
  assert.ok(!frontUrls.includes('news.google.com/rss/articles/bare'));

  const bare = await NewsItem.findOne({ url: 'https://news.google.com/rss/articles/bare' }).lean();
  await request(app).get(`/api/news/${bare.slug}`).expect(404);
  await request(app).get(`/api/news/${bare.slug}`).set('Authorization', editor.auth).expect(200);

  const staff = await request(app).get('/api/news?limit=100&includeHidden=true').set('Authorization', editor.auth).expect(200);
  assert.ok(urls(staff).includes('https://news.google.com/rss/articles/bare'));

  const rss = await request(app).get('/api/public/rss').expect(200);
  assert.ok(!rss.text.includes('Bare Google News'));
  assert.ok(rss.text.includes('Named outlet'));

  // n8n later re-sends the same link with the publisher: it becomes visible.
  await request(app).post('/api/news').set(KEY)
    .send({ title: 'Bare Google News', url: 'https://news.google.com/rss/articles/bare', publisher: 'The Record' }).expect(200);
  const after = await request(app).get('/api/news?limit=100').expect(200);
  const item = after.body.items.find((i) => i.url === 'https://news.google.com/rss/articles/bare');
  assert.equal(item?.publisher, 'The Record');
});

test('feed listings only carry the last 90 days; old stories still open by link', async () => {
  const old = new Date(Date.now() - 120 * 24 * 3600 * 1000).toISOString();
  await request(app).post('/api/news').set(KEY)
    .send({ title: 'Old story', url: 'https://example.com/old', source: 'Example Wire', published: old }).expect(200);

  const feed = await request(app).get('/api/news?limit=100').expect(200);
  assert.ok(!urls(feed).includes('https://example.com/old'));
  const since = await request(app).get('/api/news?limit=100&since=2000-01-01').expect(200);
  assert.ok(!urls(since).includes('https://example.com/old'));

  const doc = await NewsItem.findOne({ url: 'https://example.com/old' }).lean();
  await request(app).get(`/api/news/${doc.slug}`).expect(200);
});
