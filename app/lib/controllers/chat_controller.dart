import 'package:flutter/foundation.dart';

import '../api/api_client.dart';
import '../chat.dart';
import '../i18n.dart';
import 'safe_notifier.dart';

/// 화면이 그릴 상태: 기다림 · 답을 기다리는 중 · 오류(다시 시도 가능)
enum ChatPhase { idle, sending, error }

/// 아라와의 대화. (웹 brewery/src/hooks/useChat.ts 를 옮김)
/// 서버는 대화를 저장하지 않으므로 이전 대화를 매번 함께 보냅니다.
class ChatController extends ChangeNotifier with SafeNotifier {
  ChatController({required this.api, this.onConsentRequired});

  final ApiClient api;

  /// 서버가 "동의한 방침 버전이 달라요(403)" 라고 하면 불립니다. 화면이 동의 기록을 지우고 안내를 다시 보여 줍니다.
  final VoidCallback? onConsentRequired;

  /// 동의가 바뀌어 다시 받아야 하는 상태인지(동의 안내 위에 문구를 보여 줌)
  bool consentChanged = false;

  void clearConsentChanged() {
    consentChanged = false;
    notifyListeners();
  }

  List<ChatMessage> messages = const [];
  ChatPhase phase = ChatPhase.idle;
  ChatErrorKind? error;

  // 새 대화로 바꾼 뒤 늦게 온 옛 답이 화면을 덮지 않게, 몇 번째 요청인지 세어 마지막 답만 씁니다.
  int _request = 0;

  Future<void> send(String text, Lang lang) => _ask(withQuestion(messages, text), lang);

  /// 오류 뒤 같은 질문을 다시 보냅니다. (질문은 이미 messages 의 마지막에 있음)
  Future<void> retry(Lang lang) => _ask(messages, lang);

  void reset() {
    _request++;
    messages = const [];
    phase = ChatPhase.idle;
    error = null;
    notifyListeners();
  }

  Future<void> _ask(List<ChatMessage> conversation, Lang lang) async {
    final mine = ++_request;
    messages = conversation;
    phase = ChatPhase.sending;
    error = null;
    notifyListeners();
    try {
      final reply = await api.postChat(conversation, lang);
      if (isDisposed || mine != _request) return;
      messages = [...conversation, ChatMessage('assistant', reply)];
      phase = ChatPhase.idle;
    } on ApiException catch (e) {
      if (isDisposed || mine != _request) return;
      final kind = errorKind(e.statusCode);
      if (kind == ChatErrorKind.consent) {
        // 대화를 비우고 동의를 다시 받습니다. (오류 상자는 보이지 않음)
        messages = const [];
        phase = ChatPhase.idle;
        consentChanged = true;
        notifyListeners();
        onConsentRequired?.call();
        return;
      }
      error = kind;
      phase = ChatPhase.error;
    }
    notifyListeners();
  }
}
