import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../models/news_item.dart';

/// Per-device reading state, kept like the alert bell's "seen" timestamp:
/// which stories were opened, when the reader last visited the News tab, and
/// the story text size. Nothing here goes to the server.
class ReadState extends ChangeNotifier {
  static const _prefRead = 'read_story_ids';
  static const _prefVisit = 'read_last_visit';
  static const _prefActive = 'read_last_active';
  static const _prefTextStep = 'read_text_step';

  /// Read IDs kept on the device; the oldest drop off first.
  static const maxRead = 500;

  /// A gap this long between two looks at the News tab starts a new visit.
  static const visitGap = Duration(minutes: 30);

  /// Story body text sizes, A− to A+. Step 1 is the default (16px).
  static const textScales = [0.875, 1.0, 1.125, 1.25, 1.4];
  static const defaultTextStep = 1;

  /// Oldest first, newest last.
  List<String> _read = [];
  Set<String> _readSet = {};
  DateTime? _baseline;
  DateTime? _baselineStored;
  DateTime? _lastActive;
  int _textStep = defaultTextStep;
  bool _loaded = false;

  bool isRead(String id) => _readSet.contains(id);
  int get readCount => _read.length;

  /// Stories captured after this are "new since your last visit". Null on the
  /// first visit, when nothing is flagged.
  DateTime? get lastVisit => _baseline;

  int get textStep => _textStep;
  double get textScale => textScales[_textStep];
  bool get canShrink => _textStep > 0;
  bool get canGrow => _textStep < textScales.length - 1;

  Future<void> start() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      _read = prefs.getStringList(_prefRead) ?? [];
      _readSet = _read.toSet();
      _baselineStored = _ms(prefs.getInt(_prefVisit));
      _lastActive = _ms(prefs.getInt(_prefActive));
      _textStep = (prefs.getInt(_prefTextStep) ?? defaultTextStep).clamp(0, textScales.length - 1);
    } catch (_) {
      /* no prefs: start fresh */
    }
    _loaded = true;
    notifyListeners();
  }

  static DateTime? _ms(int? v) => v == null ? null : DateTime.fromMillisecondsSinceEpoch(v, isUtc: true);

  // -------------------------------------------------------------------------
  // Read marks

  Future<void> markRead(String id) async {
    if (id.isEmpty) return;
    final next = addRead(_read, id);
    if (identical(next, _read)) return;
    _read = next;
    _readSet = _read.toSet();
    notifyListeners();
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setStringList(_prefRead, _read);
    } catch (_) {}
  }

  /// [ids] with [id] appended as the newest, capped at [cap] (oldest dropped).
  /// Returns [ids] itself when [id] is already the newest.
  @visibleForTesting
  static List<String> addRead(List<String> ids, String id, {int cap = maxRead}) {
    if (ids.isNotEmpty && ids.last == id) return ids;
    final next = [...ids.where((e) => e != id), id];
    return next.length > cap ? next.sublist(next.length - cap) : next;
  }

  // -------------------------------------------------------------------------
  // Last visit

  /// The News tab was looked at. Within [visitGap] of the last look it is the
  /// same visit and the baseline holds; after a longer gap the previous look
  /// becomes the baseline.
  Future<void> touchVisit([DateTime? at]) async {
    if (!_loaded) await start();
    final now = (at ?? DateTime.now()).toUtc();
    final v = nextVisit(lastActive: _lastActive, baseline: _baselineStored, now: now);
    final changed = v.baseline != _baseline;
    _baseline = v.baseline;
    _baselineStored = v.baseline;
    _lastActive = now;
    if (changed) notifyListeners();
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setInt(_prefActive, now.millisecondsSinceEpoch);
      if (v.baseline != null) {
        await prefs.setInt(_prefVisit, v.baseline!.millisecondsSinceEpoch);
      } else {
        await prefs.remove(_prefVisit);
      }
    } catch (_) {}
  }

  @visibleForTesting
  static ({DateTime? baseline}) nextVisit({DateTime? lastActive, DateTime? baseline, required DateTime now, Duration gap = visitGap}) {
    if (lastActive == null) return (baseline: null); // first visit ever
    if (now.difference(lastActive) >= gap) return (baseline: lastActive); // a new visit
    return (baseline: baseline); // still the same visit
  }

  /// Captured after the last visit and not opened yet.
  bool isNew(NewsItem item) => isNewSince(item, _baseline) && !isRead(item.id);

  @visibleForTesting
  static bool isNewSince(NewsItem item, DateTime? baseline) {
    final at = item.capturedAt ?? item.published;
    return baseline != null && at != null && at.isAfter(baseline);
  }

  // -------------------------------------------------------------------------
  // Text size

  Future<void> setTextStep(int step) async {
    final s = step.clamp(0, textScales.length - 1);
    if (s == _textStep) return;
    _textStep = s;
    notifyListeners();
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setInt(_prefTextStep, s);
    } catch (_) {}
  }
}

/// "N min read" at about 230 words a minute, never under one.
const wordsPerMinute = 230;

int readingMinutes(String text) {
  final words = RegExp(r'\S+').allMatches(text).length;
  final m = (words / wordsPerMinute).ceil();
  return m < 1 ? 1 : m;
}

/// Everything a reader reads on the story screen: dek, plain English, summary,
/// why it matters, what is new, who it affects, analysis.
int storyReadingMinutes(NewsItem item) => readingMinutes([
      item.headline,
      item.industryLine,
      item.summary,
      item.impact,
      item.whatIsNew,
      item.whoCares,
      item.analysis,
    ].whereType<String>().join(' '));
