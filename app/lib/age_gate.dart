import 'package:shared_preferences/shared_preferences.dart';

/// 나이 확인(19세 이상) 기억하기. (웹 brewery/src/lib/ageGate.ts 와 같은 규칙)
/// "예" 를 누른 때를 기기에 적어 두고, 30일 동안은 다시 묻지 않습니다.
const String ageGateKey = 'tamna-age-ok';
const int ageGateDays = 30;

const int _dayMs = 24 * 60 * 60 * 1000;

/// 적어 둔 값(누른 때의 밀리초 숫자 글자)이 아직 유효한지. 없거나 이상한 값이면 false.
bool isAgeConfirmed(String? stored, int nowMs) {
  if (stored == null || stored.isEmpty) return false;
  final at = int.tryParse(stored);
  if (at == null || at > nowMs) return false;
  return nowMs - at < ageGateDays * _dayMs;
}

/// 기기 저장소에 읽고 쓰는 부분. 테스트에서는 [MemoryAgeStore] 를 넣습니다.
abstract class AgeStore {
  Future<String?> read();
  Future<void> write(String value);
}

/// 기기 저장소(안드로이드 SharedPreferences · 웹 localStorage).
class DeviceAgeStore implements AgeStore {
  @override
  Future<String?> read() async {
    try {
      return (await SharedPreferences.getInstance()).getString(ageGateKey);
    } catch (_) {
      return null; // 저장소가 막혀 있으면 "아직 확인 안 됨" 으로 봅니다.
    }
  }

  @override
  Future<void> write(String value) async {
    try {
      await (await SharedPreferences.getInstance()).setString(ageGateKey, value);
    } catch (_) {
      // 저장이 안 되면 이번 실행에만 통과합니다.
    }
  }
}

/// 메모리에만 두는 저장소(테스트용).
class MemoryAgeStore implements AgeStore {
  MemoryAgeStore([this.value]);
  String? value;

  @override
  Future<String?> read() async => value;

  @override
  Future<void> write(String value) async => this.value = value;
}
