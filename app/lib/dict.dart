import 'dart:convert';

import 'package:flutter/services.dart';

import 'i18n.dart';

/// 화면 글 사전. assets/dict/(ko · en · zh).json 을 읽어 "history.title" 같은 경로로 글을 꺼냅니다.
///
/// 원본은 웹의 brewery/src/lib/dict/*.ts 입니다. 앱에 글을 따로 적지 않고 같은 사전을 쓰려고,
/// tool/export_dict.mjs 로 JSON 을 만들어 넣었습니다. (웹 글을 고치면 스크립트를 다시 돌립니다)
///
/// 없는 경로를 꺼내면 바로 오류를 냅니다. 오타가 있으면 화면 테스트에서 걸리게 하려는 것입니다.
class Dict {
  /// 읽을 때 모든 한글 글에 [keepAll] 을 입혀, 화면 어디서든 낱말 중간에서 줄이 바뀌지 않게 합니다.
  /// 가운뎃점 앞에서도 줄이 바뀌지 않게 [glueDots] 를 함께 입힙니다.
  Dict(this.lang, Map<String, dynamic> root) : _root = _keepAllDeep(root) as Map<String, dynamic>;

  final Lang lang;
  final Map<String, dynamic> _root;

  /// 경로의 값을 그대로 꺼냅니다. "liquor.types.탁주" 처럼 점으로 나눕니다.
  dynamic raw(String path) {
    dynamic node = _root;
    for (final key in path.split('.')) {
      if (node is Map<String, dynamic> && node.containsKey(key)) {
        node = node[key];
      } else {
        throw ArgumentError('글 사전(${lang.name})에 "$path" 가 없습니다.');
      }
    }
    return node;
  }

  String text(String path) => raw(path) as String;

  bool flag(String path) => raw(path) as bool;

  List<String> texts(String path) => (raw(path) as List).cast<String>();

  /// 글 묶음의 목록. 예: history.items → [{era, title, body}, …]
  List<Map<String, dynamic>> items(String path) => (raw(path) as List).cast<Map<String, dynamic>>();

  /// [이름, 값] 짝의 목록. 예: overview.rows → [["회사명", "탐라아라길 …"], …]
  List<List<String>> pairs(String path) => (raw(path) as List).map((row) => (row as List).cast<String>()).toList();

  /// "{0}가지" 의 {0}, {1} … 을 차례로 채웁니다. 예: fill('liquor.count', [20]) → "20가지"
  String fill(String path, List<Object> args) => fillTemplate(text(path), args);
}

// 서버에 보내거나 서로 맞춰 보는 값(종류 · id)은 글자를 바꾸면 안 되므로 그대로 둡니다.
const _codeKeys = {'type', 'id'};

dynamic _keepAllDeep(dynamic v) {
  if (v is String) return keepAll(glueDots(v));
  if (v is List) return v.map(_keepAllDeep).toList();
  if (v is Map) {
    return <String, dynamic>{for (final e in v.entries) e.key as String: _codeKeys.contains(e.key) ? e.value : _keepAllDeep(e.value)};
  }
  return v;
}

/// "{0}가지" 같은 글의 자리에 값을 넣습니다. 화면 없이 테스트하려고 따로 뺐습니다.
String fillTemplate(String template, List<Object> args) {
  var out = template;
  for (var i = 0; i < args.length; i++) {
    out = out.replaceAll('{$i}', '${args[i]}');
  }
  return out;
}

/// 세 언어의 사전을 한꺼번에 읽습니다. 앱을 켤 때 한 번 부릅니다.
Future<Map<Lang, Dict>> loadDicts([AssetBundle? bundle]) async {
  final source = bundle ?? rootBundle;
  final result = <Lang, Dict>{};
  for (final lang in Lang.values) {
    final text = await source.loadString('assets/dict/${lang.name}.json');
    result[lang] = Dict(lang, jsonDecode(text) as Map<String, dynamic>);
  }
  return result;
}

/// 글 묶음(Map)에서 글을 꺼내는 짧은 이름. 예: item.s('title')
extension DictItem on Map<String, dynamic> {
  String s(String key) => this[key] as String;
  bool b(String key) => this[key] as bool;
  List<String> ls(String key) => (this[key] as List).cast<String>();
  List<Map<String, dynamic>> lm(String key) => (this[key] as List).cast<Map<String, dynamic>>();
}
