/// 챗봇의 순수 계산. 화면 없이 테스트합니다. (웹 brewery/src/lib/chat.ts 와 같음, 약속은 docs/api.md 의 POST /chat)
library;

import 'i18n.dart';

/// 서버가 받는 한 글의 길이 한도와 대화 개수 한도(서버와 같게 맞춥니다).
const int maxChars = 500;
const int maxMessages = 20;

class ChatMessage {
  const ChatMessage(this.role, this.content);

  /// 'user' 또는 'assistant'
  final String role;
  final String content;

  Map<String, String> toJson() => {'role': role, 'content': content};
}

/// 서버가 돌려준 상태 번호를 화면의 오류 종류로 바꿉니다. 문구는 글 사전의 chat.errors 에 있습니다.
enum ChatErrorKind { busy, notReady, failed, consent }

ChatErrorKind errorKind(int? status) {
  if (status == 403) return ChatErrorKind.consent; // 서버가 요구하는 처리방침 버전과 다름 → 동의를 다시 받음
  if (status == 429) return ChatErrorKind.busy;
  if (status == 503) return ChatErrorKind.notReady;
  return ChatErrorKind.failed; // 502 · 네트워크 끊김(status 없음) · 그 밖의 값
}

/// 보내기 전 검사 결과. 통과하면 [text] 에 앞뒤 공백을 뗀 글이, 아니면 [reason] 이 들어 있습니다.
class InputCheck {
  const InputCheck.ok(String this.text) : reason = null;
  const InputCheck.bad(String this.reason) : text = null;

  final String? text;

  /// 'empty' 또는 'tooLong'
  final String? reason;

  bool get ok => text != null;
}

/// 글 사전의 한글에는 줄바꿈용 보이지 않는 표시(U+2060, keepAll)가 들어 있어, 추천 질문을 그대로 보내면
/// 서버에 그 표시까지 갑니다. 보내기 전에 [noJoin] 으로 뺍니다.
InputCheck checkInput(String raw) {
  final text = noJoin(raw).trim();
  if (text.isEmpty) return const InputCheck.bad('empty');
  if (text.length > maxChars) return const InputCheck.bad('tooLong');
  return InputCheck.ok(text);
}

/// 새 질문을 이어 붙이되, 서버 한도(20개)를 넘으면 오래된 것부터 버립니다. 마지막은 항상 새 질문(user).
List<ChatMessage> withQuestion(List<ChatMessage> history, String text) {
  final all = [...history, ChatMessage('user', text)];
  return all.length > maxMessages ? all.sublist(all.length - maxMessages) : all;
}
