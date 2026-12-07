import 'dart:async';

import 'package:flutter/foundation.dart';

import '../api/api_client.dart';
import '../models/liquor.dart';
import 'safe_notifier.dart';

/// 화면이 그릴 세 가지 상태: 불러오는 중 · 다 받음 · 오류. (결과 없음은 "다 받음" 인데 목록이 빈 것)
enum LoadStatus { loading, ok, error }

/// 전통주 도감의 상태. (웹 brewery/src/hooks/useLiquors.ts 를 옮김)
/// 고른 종류의 술을 서버에서 받아 오고, 종류를 바꾸면 다시 받습니다.
class LiquorsController extends ChangeNotifier with SafeNotifier {
  LiquorsController({required this.api});

  final ApiClient api;

  String type = allTypes;
  String q = ''; // 검색어 (이름 · 양조장 · 지역 · 맛 · 음식에서 찾음)
  LoadStatus status = LoadStatus.loading;
  List<Liquor> items = const [];
  int total = 0;
  int? nextCursor; // 더 있으면 이어 받을 커서, 끝이면 null
  bool loadingMore = false;
  String? message;

  // 종류를 빨리 바꾸면 늦게 온 옛 답이 화면을 덮을 수 있습니다. 몇 번째 요청인지 세어 마지막 답만 씁니다.
  int _request = 0;
  Timer? _debounce;

  Future<void> load() async {
    final mine = ++_request;
    status = LoadStatus.loading;
    message = null;
    notifyListeners();
    try {
      final list = await api.getLiquors(type, q: q);
      if (isDisposed || mine != _request) return;
      items = list.items;
      total = list.total;
      nextCursor = list.nextCursor;
      loadingMore = false;
      status = LoadStatus.ok;
    } on ApiException catch (e) {
      if (isDisposed || mine != _request) return;
      // 서버가 꺼져 있어도 화면은 죽지 않고 안내를 보여 줍니다.
      message = e.message;
      status = LoadStatus.error;
    }
    notifyListeners();
  }

  /// 커서 방식: 서버가 준 next_cursor 부터 이어서 받아 뒤에 붙입니다.
  /// 그 사이 종류나 검색어를 바꿨다면(_request 가 달라짐) 옛 답은 버립니다. 실패해도 받은 목록은 그대로 둡니다.
  Future<void> loadMore() async {
    final cursor = nextCursor;
    if (cursor == null || loadingMore || status != LoadStatus.ok) return;
    final mine = _request;
    loadingMore = true;
    notifyListeners();
    try {
      final list = await api.getLiquors(type, q: q, cursor: cursor);
      if (isDisposed || mine != _request) return;
      items = [...items, ...list.items];
      total = list.total;
      nextCursor = list.nextCursor;
    } on ApiException {
      if (isDisposed || mine != _request) return;
    }
    loadingMore = false;
    notifyListeners();
  }

  /// 종류 탭을 눌렀을 때. 같은 종류면 다시 받지 않습니다.
  Future<void> select(String next) async {
    if (next == type && status != LoadStatus.error) return;
    type = next;
    await load();
  }

  /// 검색 상자에 글자를 칠 때. 칠 때마다 요청하지 않도록 0.3초 쉬고 보냅니다.
  void search(String text) {
    _debounce?.cancel();
    _debounce = Timer(const Duration(milliseconds: 300), () => submit(text));
  }

  /// 검색어를 바로 적용합니다. 같은 검색어면 다시 받지 않습니다.
  Future<void> submit(String text) async {
    _debounce?.cancel();
    final next = text.trim();
    if (next == q && status != LoadStatus.error) return;
    q = next;
    await load();
  }

  /// "다시 시도"
  Future<void> retry() => load();

  @override
  void dispose() {
    _debounce?.cancel();
    super.dispose();
  }
}
