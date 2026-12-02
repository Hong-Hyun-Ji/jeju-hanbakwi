import 'package:flutter/foundation.dart';

import '../my_brews.dart';
import 'safe_notifier.dart';

/// 나의 도감의 상태: 기기 저장소에서 읽은 목록, 담기 · 지우기.
/// 앱 전체(AppScope)에 하나만 두어, 체험 화면에서 담으면 도감 화면 · 전통주 도감의 "N병" 이 함께 바뀝니다.
class MyBrewsController extends ChangeNotifier with SafeNotifier {
  MyBrewsController(this.store);

  final MyBrewsStore store;

  /// null 이면 아직 불러오는 중
  List<MyBrew>? brews;

  Future<void> load() async {
    final raw = await store.read();
    if (isDisposed) return;
    brews = parseMyBrews(raw);
    notifyListeners();
  }

  /// 담았으면 true. 저장소에 못 쓰면 목록을 바꾸지 않고 false (화면이 오류 문구를 보여 줌)
  Future<bool> save(MyBrew brew) => _write((list) => addBrew(list, brew));

  Future<bool> remove(String id) => _write((list) => removeBrew(list, id));

  Future<bool> _write(List<MyBrew> Function(List<MyBrew>) change) async {
    // 아직 못 읽었으면 먼저 읽습니다. 그러지 않으면 빈 목록 위에 써서 예전 술이 지워집니다.
    if (brews == null) await load();
    final next = change(brews ?? const []);
    final ok = await store.write(encodeMyBrews(next));
    if (!ok || isDisposed) return ok;
    brews = next;
    notifyListeners();
    return true;
  }
}
