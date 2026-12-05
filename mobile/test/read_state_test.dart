import 'package:flutter_test/flutter_test.dart';
import 'package:gsin/models/news_item.dart';
import 'package:gsin/screens/signal_screen.dart' show firstSeenPerGroup;
import 'package:gsin/state/read_state.dart';
import 'package:shared_preferences/shared_preferences.dart';

NewsItem item(String id, {DateTime? at, String? category, String? summary, String? analysis}) =>
    NewsItem(id: id, title: 't$id', url: 'https://x', source: 's', capturedAt: at, category: category, summary: summary, analysis: analysis);

String words(int n) => List.filled(n, 'word').join(' ');

void main() {
  group('read marks', () {
    test('appends newest last and moves a re-read story to the end', () {
      expect(ReadState.addRead(['a', 'b'], 'c'), ['a', 'b', 'c']);
      expect(ReadState.addRead(['a', 'b', 'c'], 'a'), ['b', 'c', 'a']);
    });

    test('already newest returns the same list', () {
      final ids = ['a', 'b'];
      expect(identical(ReadState.addRead(ids, 'b'), ids), isTrue);
    });

    test('caps at the limit, dropping the oldest first', () {
      var ids = <String>[];
      for (var i = 0; i < 505; i++) {
        ids = ReadState.addRead(ids, 'id$i');
      }
      expect(ids.length, ReadState.maxRead);
      expect(ids.first, 'id5');
      expect(ids.last, 'id504');
      expect(ReadState.addRead(['a', 'b', 'c'], 'd', cap: 3), ['b', 'c', 'd']);
    });

    test('markRead persists and survives a restart', () async {
      SharedPreferences.setMockInitialValues({});
      final s = ReadState();
      await s.start();
      await s.markRead('x');
      expect(s.isRead('x'), isTrue);
      final again = ReadState();
      await again.start();
      expect(again.isRead('x'), isTrue);
      expect(again.isRead('y'), isFalse);
    });
  });

  group('last visit', () {
    final t0 = DateTime.utc(2026, 12, 1, 9);

    test('first visit has no baseline', () {
      expect(ReadState.nextVisit(lastActive: null, baseline: null, now: t0).baseline, isNull);
    });

    test('a look within the gap keeps the baseline', () {
      final base = t0.subtract(const Duration(days: 1));
      final r = ReadState.nextVisit(lastActive: t0, baseline: base, now: t0.add(const Duration(minutes: 10)));
      expect(r.baseline, base);
    });

    test('after the gap the previous look becomes the baseline', () {
      final r = ReadState.nextVisit(lastActive: t0, baseline: null, now: t0.add(const Duration(hours: 3)));
      expect(r.baseline, t0);
    });

    test('touchVisit rolls the baseline across sessions', () async {
      SharedPreferences.setMockInitialValues({});
      final s = ReadState();
      await s.start();
      await s.touchVisit(t0);
      expect(s.lastVisit, isNull);
      await s.touchVisit(t0.add(const Duration(minutes: 5)));
      expect(s.lastVisit, isNull);

      final later = ReadState();
      await later.start();
      await later.touchVisit(t0.add(const Duration(hours: 2)));
      expect(later.lastVisit, t0.add(const Duration(minutes: 5)));

      final fresh = item('n', at: t0.add(const Duration(hours: 1)));
      final old = item('o', at: t0);
      expect(later.isNew(fresh), isTrue);
      expect(later.isNew(old), isFalse);
      await later.markRead('n');
      expect(later.isNew(fresh), isFalse, reason: 'opened stories are no longer new');
    });

    test('first seen story per desk sits under the new ones', () {
      final news = {'a', 'c'};
      final items = [
        item('a', category: 'X'),
        item('b', category: 'X'),
        item('d', category: 'X'),
        item('c', category: 'Y'),
        item('e', category: 'Z'),
        item('f', category: 'Z'),
      ];
      expect(firstSeenPerGroup(items, (i) => news.contains(i.id)), {'b'});
    });
  });

  group('reading time', () {
    test('at 230 words a minute with a one-minute floor', () {
      expect(readingMinutes(''), 1);
      expect(readingMinutes(words(10)), 1);
      expect(readingMinutes(words(230)), 1);
      expect(readingMinutes(words(231)), 2);
      expect(readingMinutes(words(1150)), 5);
    });

    test('counts summary and body text together', () {
      expect(storyReadingMinutes(item('a', summary: words(200), analysis: words(300))), 3);
      expect(storyReadingMinutes(item('a')), 1);
    });
  });

  group('text size', () {
    test('steps stay in range and persist', () async {
      SharedPreferences.setMockInitialValues({});
      final s = ReadState();
      await s.start();
      expect(s.textScale, 1.0);
      await s.setTextStep(99);
      expect(s.textStep, ReadState.textScales.length - 1);
      expect(s.canGrow, isFalse);
      final again = ReadState();
      await again.start();
      expect(again.textStep, ReadState.textScales.length - 1);
    });
  });
}
