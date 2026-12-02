import 'package:flutter/foundation.dart';

import '../brew_sim.dart';

/// 꾹 누르는 버튼 세 가지: 찌기 · 가라앉히기 · 고소리 불 지피기
enum HoldKind { steam, settle, distill }

/// 술 빚기 체험의 상태. (웹 brewery/src/components/brew/BrewSimulator.tsx 의 useState 들을 옮김)
/// 곡식 → 찌기 → 누룩 → 발효 → 거르기/내리기 → 숙성 → 완성.
/// 계산은 brew_sim.dart, 그림은 widgets/brew_art.dart, 글은 글 사전의 brew 에 있습니다.
class BrewController extends ChangeNotifier {
  static const nurukTimes = 3;
  static const stirTimes = 5;
  static const lastStep = 7;

  int step = 0; // 0 시작 화면, 1~7 단계
  Grain? grain;
  int sprinkles = 0;
  int days = 7;
  Temp temp = Temp.mild;
  BrewPath? path;
  int stirs = 0;
  bool scooped = false;
  bool distilled = false;
  Vessel? vessel;
  String name = '';

  /// 꾹 누르기 진행 정도(0~1)와 지금 누르고 있는지. 시간 흐름은 화면의 HoldButton 이 맡습니다.
  final Map<HoldKind, double> progress = {for (final k in HoldKind.values) k: 0};
  final Map<HoldKind, bool> holding = {for (final k in HoldKind.values) k: false};

  // ---- 계산 값 ----
  double get baseAbv => fermentAbv(days, temp);
  bool get sour => isSour(days, temp);
  FermentState get state => fermentState(days, temp);
  double get fraction => progress[HoldKind.distill]!;
  bool finished(HoldKind kind) => progress[kind]! >= 1;

  /// 거르기 · 내리기 단계를 마쳤는지
  bool get processDone => switch (path) {
    BrewPath.takju => stirs >= stirTimes,
    BrewPath.yakju => scooped,
    BrewPath.distill => distilled,
    null => false,
  };

  /// 이 단계를 마쳤는지 (다음 버튼을 켤지)
  bool get canNext => switch (step) {
    0 => true,
    1 => grain != null,
    2 => finished(HoldKind.steam),
    3 => sprinkles >= nurukTimes,
    4 => days >= 1,
    5 => processDone,
    6 => vessel != null,
    _ => false,
  };

  double get resultAbv => path == null ? 0 : finalAbv(path!, baseAbv, fraction, sour);

  // ---- 조작 ----
  void next() {
    if (!canNext || step >= lastStep) return;
    step++;
    notifyListeners();
  }

  void chooseGrain(Grain g) => _set(() => grain = g);

  void sprinkle() => _set(() => sprinkles = (sprinkles + 1).clamp(0, nurukTimes));

  void setDays(int d) => _set(() => days = d.clamp(1, 30));

  void setTemp(Temp t) => _set(() => temp = t);

  void choosePath(BrewPath p) => _set(() => path = p);

  void stir() => _set(() => stirs = (stirs + 1).clamp(0, stirTimes));

  /// 약주: 다 가라앉힌 뒤에만 맑은 윗술을 뜰 수 있습니다.
  void scoop() {
    if (!finished(HoldKind.settle)) return;
    _set(() => scooped = true);
  }

  void chooseVessel(Vessel v) => _set(() => vessel = v);

  void setName(String value) => _set(() => name = value);

  void setHoldProgress(HoldKind kind, double value) {
    progress[kind] = value.clamp(0, 1);
    // 고소리는 끝까지 받으면 저절로 멈춥니다(더 나올 술이 없음).
    if (kind == HoldKind.distill && value >= 1) distilled = true;
    notifyListeners();
  }

  void setHolding(HoldKind kind, bool value) {
    if (holding[kind] == value) return;
    holding[kind] = value;
    notifyListeners();
  }

  /// 고소리 "그만 받기". 조금(10%)은 받아야 누를 수 있습니다.
  bool get canStopDistill => fraction >= 0.1 && !distilled;

  void stopDistill() {
    if (!canStopDistill) return;
    holding[HoldKind.distill] = false;
    _set(() => distilled = true);
  }

  void restart() {
    step = 0;
    grain = null;
    sprinkles = 0;
    days = 7;
    temp = Temp.mild;
    path = null;
    stirs = 0;
    scooped = false;
    distilled = false;
    vessel = null;
    name = '';
    for (final k in HoldKind.values) {
      progress[k] = 0;
      holding[k] = false;
    }
    notifyListeners();
  }

  void _set(VoidCallback change) {
    change();
    notifyListeners();
  }
}
