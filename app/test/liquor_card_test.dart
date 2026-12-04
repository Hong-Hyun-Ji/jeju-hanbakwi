// 도감 카드가 고른 언어의 이름 · 설명을 보여 주는지 확인합니다 (서버 없이 카드 하나만).
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/i18n.dart';
import 'package:jeju_hanbakwi/models/liquor.dart';
import 'package:jeju_hanbakwi/screens/sections/liquor_catalog.dart';

import 'support.dart';

void main() {
  final dicts = loadTestDicts();

  Future<void> pumpCard(WidgetTester tester, Lang lang, Liquor liquor) async {
    await tester.pumpWidget(MaterialApp(home: Scaffold(body: SingleChildScrollView(child: LiquorCard(liquor: liquor, t: dicts[lang]!)))));
    await tester.pumpAndSettle();
  }

  testWidgets('영어: 번역된 이름 · 설명을 보여 주고 한국어 이름을 아래에 함께 둡니다', (tester) async {
    await pumpCard(tester, Lang.en, Liquor.fromJson(liquorJson(i18n: i18nJson())));
    expect(find.text('Gosori-sul'), findsOneWidget);
    expect(find.text('고소리술'), findsOneWidget); // 한국어 원래 이름
    expect(find.textContaining('A distilled spirit.'), findsOneWidget);
    expect(find.textContaining('Black pork'), findsOneWidget);
    expect(find.textContaining(keepAll('맛 설명')), findsNothing);
  });

  testWidgets('중국어: 번역된 글을 보여 줍니다', (tester) async {
    await pumpCard(tester, Lang.zh, Liquor.fromJson(liquorJson(i18n: i18nJson())));
    expect(find.text('古所里酒'), findsOneWidget);
    expect(find.textContaining('蒸馏酒。'), findsOneWidget);
  });

  testWidgets('한국어: 번역이 있어도 한국어 그대로, 이름이 두 번 나오지 않습니다', (tester) async {
    await pumpCard(tester, Lang.ko, Liquor.fromJson(liquorJson(i18n: i18nJson())));
    expect(find.text('고소리술'), findsOneWidget);
    expect(find.text('Gosori-sul'), findsNothing);
    expect(find.textContaining(keepAll('맛 설명')), findsOneWidget);
  });

  testWidgets('번역이 없는 술은 영어 화면에서도 한국어로 대신 보여 줍니다', (tester) async {
    await pumpCard(tester, Lang.en, Liquor.fromJson(liquorJson()));
    expect(find.text('고소리술'), findsOneWidget); // 이름은 한 번만
    expect(find.textContaining(keepAll('맛 설명')), findsOneWidget);
  });
}
