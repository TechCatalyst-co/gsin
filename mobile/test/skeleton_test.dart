import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:gsin/theme/app_theme.dart';
import 'package:gsin/widgets/common.dart';

Widget host({required bool still}) => MaterialApp(
      theme: buildAppTheme(Brightness.light),
      home: MediaQuery(
        data: MediaQueryData(disableAnimations: still),
        child: const Scaffold(body: SingleChildScrollView(child: FeedSkeleton())),
      ),
    );

double opacity(WidgetTester t) => t.widget<FadeTransition>(find.descendant(of: find.byType(Skeleton), matching: find.byType(FadeTransition))).opacity.value;

void main() {
  testWidgets('skeleton pulses when motion is allowed', (t) async {
    await t.pumpWidget(host(still: false));
    final a = opacity(t);
    await t.pump(const Duration(milliseconds: 500));
    expect(opacity(t), isNot(a));
    expect(t.binding.hasScheduledFrame, isTrue);
  });

  testWidgets('skeleton is still with reduced motion', (t) async {
    await t.pumpWidget(host(still: true));
    await t.pump(const Duration(milliseconds: 500));
    expect(opacity(t), 1.0);
    expect(t.binding.hasScheduledFrame, isFalse);
  });
}
