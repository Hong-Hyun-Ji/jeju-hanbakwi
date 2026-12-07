import 'dart:convert';
import 'dart:io';
import 'package:flutter/material.dart' show TextField;
import 'package:flutter_test/flutter_test.dart' show find;

import 'package:jeju_hanbakwi/api/api_client.dart';
import 'package:jeju_hanbakwi/chat.dart';
import 'package:jeju_hanbakwi/dict.dart';
import 'package:jeju_hanbakwi/i18n.dart';
import 'package:jeju_hanbakwi/models/liquor.dart';
import 'package:jeju_hanbakwi/screens/sections/liquor_catalog.dart' show liquorSearchKey;

/// 테스트에서 쓰는 전통주 JSON (docs/api.md 의 Liquor 모양).
Map<String, dynamic> liquorJson({int id = 1, String name = '고소리술', String type = '증류주', int? price, String? image = '/bottles/j01.svg', Map<String, dynamic>? i18n}) =>
    {
      'id': id,
      'code': 'j${id.toString().padLeft(2, '0')}',
      'name': name,
      'brewery': '제주고소리술익는집',
      'type': type,
      'abv': 40.0,
      'volume_ml': 400,
      'ingredients': ['차조', '누룩'],
      'area': '서귀포시 표선면',
      'price': price,
      'tasting_note': '맛 설명',
      'pairing': '흑돼지',
      'image': image,
      'is_sample': false,
      'source': '더술닷컴',
      'source_url': 'https://www.thesool.com/front/x',
      'i18n': i18n,
    };

/// 번역이 든 서버 응답의 i18n 부분(영어 · 중국어 다섯 칸).
Map<String, dynamic> i18nJson() => {
  'en': {'name': 'Gosori-sul', 'brewery': 'Jeju Gosori-sul Ikneun Jip', 'area': 'Pyoseon-myeon, Seogwipo City', 'tasting_note': 'A distilled spirit.', 'pairing': 'Black pork'},
  'zh': {'name': '古所里酒', 'brewery': '济州酒坊', 'area': '西归浦市 表善面', 'tasting_note': '蒸馏酒。', 'pairing': '黑猪肉'},
};

/// 서버 없이 화면을 시험하기 위한 가짜 ApiClient. 어떤 종류로 불렸는지 기록합니다.
class FakeApi extends ApiClient {
  FakeApi({List<Liquor>? items, this.fail = false}) : items = items ?? [Liquor.fromJson(liquorJson())], super(baseUrl: 'http://fake');

  final List<Liquor> items;
  bool fail;
  final List<String> calls = [];
  final List<String> queries = [];
  final List<int?> cursors = [];
  int pageSize = 50; // 한 번에 주는 개수(커서 시험에서 작게 바꿈)

  // 챗봇: 정해 둔 답을 주거나 오류 번호로 실패하고, 받은 대화를 기록합니다.
  String chatReply = '고소리술은 증류주예요.';
  int? chatStatus; // 값이 있으면 그 번호로 실패(null 이어도 chatOffline 이면 서버에 닿지 못함)
  bool chatOffline = false;
  final List<List<ChatMessage>> chatCalls = [];
  final List<Lang> chatLangs = [];

  @override
  Future<String> postChat(List<ChatMessage> messages, Lang lang) async {
    chatCalls.add(messages);
    chatLangs.add(lang);
    if (chatOffline) throw const ApiException('서버에 연결할 수 없습니다.');
    if (chatStatus != null) throw ApiException('서버가 $chatStatus 로 답했습니다.', statusCode: chatStatus);
    return chatReply;
  }

  @override
  Future<LiquorList> getLiquors(String type, {String q = '', int? cursor}) async {
    calls.add(type);
    queries.add(q);
    cursors.add(cursor);
    if (fail) throw const ApiException('서버에 연결할 수 없습니다.');
    var list = type == allTypes ? items : items.where((l) => l.type == type).toList();
    if (q.isNotEmpty) list = list.where((l) => l.name.contains(q) || l.brewery.contains(q)).toList();
    final total = list.length;
    list = list.where((l) => cursor == null || l.id > cursor).toList();
    final page = list.take(pageSize).toList();
    return LiquorList(items: page, total: total, nextCursor: list.length > pageSize ? page.last.id : null);
  }
}

/// 테스트는 app/ 폴더에서 돌아가므로 글 사전 파일을 바로 읽습니다.
Map<Lang, Dict> loadTestDicts() => {
  for (final lang in Lang.values)
    lang: Dict(lang, jsonDecode(File('assets/dict/${lang.name}.json').readAsStringSync()) as Map<String, dynamic>),
};

/// 챗봇 입력칸. 화면에는 도감 검색 칸(TextField)도 있어서 열쇠로 구분합니다.
final chatInput = find.byWidgetPredicate((w) => w is TextField && w.key != liquorSearchKey);
