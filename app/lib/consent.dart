import 'dart:convert';

import 'package:shared_preferences/shared_preferences.dart';

/// 챗봇 이용 동의 기록. (웹 brewery/src/lib/consent.ts 와 같은 규칙)
/// 챗봇에 쓴 글은 외부 AI(Google Gemini)로 전달되므로, 처음 쓸 때 동의를 받고 기기에 기록합니다.
/// 처리방침 내용을 바꾸면 [consentVersion] 을 올립니다 → 예전 동의는 무효가 되어 다시 묻습니다.
const String consentKey = 'tamna-chat-consent';
const String consentVersion = '2026-12-04'; // 개인정보 처리방침 시행일과 같게 둡니다

/// 저장할 글: 어느 버전에 언제 동의했는지
String makeConsent(int nowMs) => jsonEncode({'version': consentVersion, 'at': nowMs});

/// 적어 둔 값이 지금 방침 버전에 대한 동의인지. 없거나 깨졌거나 옛 버전이면 false.
bool isConsentValid(String? stored) {
  if (stored == null || stored.isEmpty) return false;
  try {
    final data = jsonDecode(stored);
    return data is Map && data['version'] == consentVersion;
  } catch (_) {
    return false;
  }
}

/// 기기 저장소에 읽고 쓰는 부분. 테스트에서는 [MemoryConsentStore] 를 넣습니다.
abstract class ConsentStore {
  Future<String?> read();
  Future<void> write(String value);
  Future<void> clear();
}

/// 기기 저장소(안드로이드 SharedPreferences · 웹 localStorage).
class DeviceConsentStore implements ConsentStore {
  @override
  Future<String?> read() async {
    try {
      return (await SharedPreferences.getInstance()).getString(consentKey);
    } catch (_) {
      return null; // 저장소가 막혀 있으면 "아직 동의 안 함" 으로 봅니다.
    }
  }

  @override
  Future<void> write(String value) async {
    try {
      await (await SharedPreferences.getInstance()).setString(consentKey, value);
    } catch (_) {
      // 저장이 안 되면 이번 실행에만 적용됩니다.
    }
  }

  @override
  Future<void> clear() async {
    try {
      await (await SharedPreferences.getInstance()).remove(consentKey);
    } catch (_) {}
  }
}

/// 메모리에만 두는 저장소(테스트용).
class MemoryConsentStore implements ConsentStore {
  MemoryConsentStore([this.value]);
  String? value;

  @override
  Future<String?> read() async => value;

  @override
  Future<void> write(String value) async => this.value = value;

  @override
  Future<void> clear() async => value = null;
}
