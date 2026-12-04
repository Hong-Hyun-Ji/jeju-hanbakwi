import 'package:flutter/foundation.dart';

import '../consent.dart';
import 'safe_notifier.dart';

/// 챗봇 이용 동의 상태. (웹 hooks/useChatConsent.ts 를 옮김)
/// 챗봇 창과 개인정보 처리방침 화면이 같은 컨트롤러를 보므로, 한쪽에서 철회하면 다른 쪽도 바로 바뀝니다.
class ChatConsentController extends ChangeNotifier with SafeNotifier {
  ChatConsentController(this.store, {int Function()? now}) : _now = now ?? (() => DateTime.now().millisecondsSinceEpoch);

  final ConsentStore store;
  final int Function() _now;

  /// 지금 방침에 동의했는지. 저장소를 읽기 전에는 "아직 안 함" 입니다.
  bool agreed = false;

  Future<void> load() async {
    final stored = await store.read();
    if (isDisposed) return;
    agreed = isConsentValid(stored);
    notifyListeners();
  }

  Future<void> agree() async {
    agreed = true;
    notifyListeners();
    await store.write(makeConsent(_now()));
  }

  /// 철회. 지울 동의가 있었는지 돌려줍니다.
  Future<bool> withdraw() async {
    final had = agreed;
    agreed = false;
    notifyListeners();
    await store.clear();
    return had;
  }
}
