// 나의 도감: 술 빚기 체험에서 완성한 술을 이 휴대폰에 모아 둡니다. (웹 brewery/src/lib/myBrews.ts 와 같은 규칙)
// 로그인이 없어서 서버가 아니라 기기 저장소(SharedPreferences)에 둡니다.
// 저장된 글이 깨졌을 수도 있어서, 읽을 때 모양을 하나하나 확인하고 이상한 항목은 버립니다.
import 'dart:convert';

import 'package:flutter/widgets.dart' show StringCharacters;
import 'package:shared_preferences/shared_preferences.dart';

import 'brew_sim.dart';

const myBrewsKey = 'tamra-aragil:my-brews';

/// 너무 많이 쌓이지 않게 최근 것만 남깁니다.
const maxBrews = 30;
const nameMax = 12;

class MyBrew {
  const MyBrew({
    required this.id,
    required this.name,
    required this.createdAt,
    required this.grain,
    required this.temp,
    required this.days,
    required this.path,
    required this.vessel,
    required this.abv,
    required this.ml,
    required this.sour,
  });

  final String id;
  final String name;
  final int createdAt; // 밀리초
  final Grain grain;
  final Temp temp;
  final int days;
  final BrewPath path;
  final Vessel vessel;
  final double abv;

  /// 증류주만 받은 양(ml). 탁주 · 약주는 null
  final int? ml;
  final bool sour;

  Map<String, Object?> toJson() => {
    'id': id,
    'name': name,
    'createdAt': createdAt,
    'grain': grain.name,
    'temp': temp.name,
    'days': days,
    'path': path.name,
    'vessel': vessel.name,
    'abv': abv,
    'ml': ml,
    'sour': sour,
  };

  /// 모양이 틀리면 null (버림)
  static MyBrew? tryParse(Object? v) {
    if (v is! Map) return null;
    T? pick<T extends Enum>(List<T> values, Object? name) =>
        values.where((e) => e.name == name).firstOrNull;
    final grain = pick(Grain.values, v['grain']);
    final temp = pick(Temp.values, v['temp']);
    final path = pick(BrewPath.values, v['path']);
    final vessel = pick(Vessel.values, v['vessel']);
    final ml = v['ml'];
    if (v['id'] is! String ||
        v['name'] is! String ||
        v['createdAt'] is! num ||
        v['days'] is! num ||
        v['abv'] is! num ||
        v['sour'] is! bool ||
        (ml != null && ml is! num) ||
        grain == null ||
        temp == null ||
        path == null ||
        vessel == null) {
      return null;
    }
    return MyBrew(
      id: v['id'] as String,
      name: v['name'] as String,
      createdAt: (v['createdAt'] as num).toInt(),
      grain: grain,
      temp: temp,
      days: (v['days'] as num).toInt(),
      path: path,
      vessel: vessel,
      abv: (v['abv'] as num).toDouble(),
      ml: (ml as num?)?.toInt(),
      sour: v['sour'] as bool,
    );
  }
}

/// 저장소에서 읽은 글 → 목록. 비었거나 깨졌으면 빈 목록, 모양이 틀린 항목은 버립니다.
List<MyBrew> parseMyBrews(String? raw) {
  if (raw == null || raw.isEmpty) return [];
  try {
    final data = jsonDecode(raw);
    if (data is! List) return [];
    return [for (final v in data) ?MyBrew.tryParse(v)];
  } catch (_) {
    return [];
  }
}

String encodeMyBrews(List<MyBrew> list) =>
    jsonEncode([for (final b in list) b.toJson()]);

/// 체험 결과 → 저장할 술 한 병. 이름이 비었으면 기본 이름, 길면 자릅니다.
MyBrew makeBrew({
  required String name,
  required String defaultName,
  required Grain grain,
  required Temp temp,
  required int days,
  required BrewPath path,
  required Vessel vessel,
  required double abv,
  required int? ml,
  required bool sour,
  required int now,
  required String id,
}) {
  final trimmed = name.trim();
  final short = trimmed.characters.length > nameMax
      ? trimmed.characters.take(nameMax).toString()
      : trimmed;
  return MyBrew(
    id: id,
    name: short.isEmpty ? defaultName : short,
    createdAt: now,
    grain: grain,
    temp: temp,
    days: days,
    path: path,
    vessel: vessel,
    abv: abv,
    ml: ml,
    sour: sour,
  );
}

/// 새 술을 맨 앞에 넣고, 최대 개수를 넘으면 오래된 것을 버립니다.
List<MyBrew> addBrew(List<MyBrew> list, MyBrew brew) =>
    [brew, ...list.where((b) => b.id != brew.id)].take(maxBrews).toList();

List<MyBrew> removeBrew(List<MyBrew> list, String id) =>
    list.where((b) => b.id != id).toList();

/// 종류별 개수
Map<BrewPath, int> countByPath(List<MyBrew> list) {
  final out = {for (final p in BrewPath.values) p: 0};
  for (final b in list) {
    out[b.path] = out[b.path]! + 1;
  }
  return out;
}

/// 2026.12.02 (언어와 상관없이 같은 모양)
String formatDate(int ms) {
  final d = DateTime.fromMillisecondsSinceEpoch(ms);
  String p(int n) => n.toString().padLeft(2, '0');
  return '${d.year}.${p(d.month)}.${p(d.day)}';
}

/// 기기 저장소에 읽고 쓰는 부분. 테스트에서는 [MemoryMyBrewsStore] 를 넣습니다.
abstract class MyBrewsStore {
  Future<String?> read();

  /// 저장했으면 true
  Future<bool> write(String value);
}

class DeviceMyBrewsStore implements MyBrewsStore {
  @override
  Future<String?> read() async {
    try {
      return (await SharedPreferences.getInstance()).getString(myBrewsKey);
    } catch (_) {
      return null;
    }
  }

  @override
  Future<bool> write(String value) async {
    try {
      return await (await SharedPreferences.getInstance()).setString(
        myBrewsKey,
        value,
      );
    } catch (_) {
      return false;
    }
  }
}

class MemoryMyBrewsStore implements MyBrewsStore {
  MemoryMyBrewsStore([this.value]);
  String? value;
  bool failWrites = false;

  @override
  Future<String?> read() async => value;

  @override
  Future<bool> write(String value) async {
    if (failWrites) return false;
    this.value = value;
    return true;
  }
}
