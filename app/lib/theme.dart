import 'package:flutter/material.dart';

/// 디자인 토큰. 양조장 웹(brewery/src/app/globals.css 의 @theme)과 같은 값입니다.
/// 흰 종이 같은 바탕에 먹색 글자, 넓은 여백, 붉은 낙관 한 점. 이야기가 무거운 구역만 검은 바탕을 씁니다.
/// 색은 이 파일에서만 정합니다. 화면 파일에 Color(0x...) 를 직접 쓰지 마세요.
class AppColors {
  static const dark = Color(0xFF101010); // 검은 구역 바탕 (역사 · 이름 · 체험 · 문의)
  static const paper = Color(0xFFFFFFFF); // 기본 바탕 — 흰 종이
  static const mist = Color(0xFFF4F2EE); // 한 단계 어두운 바탕 — 안개 낀 회색
  static const card = Color(0xFFFAF9F6); // 카드 바탕
  static const ink = Color(0xFF151515); // 본문 글자 — 먹색
  static const muted = Color(0xFF5F5F5F); // 보조 글자 — 회색 바탕(mist) 위에서도 읽히게 조금 진하게
  static const line = Color(0xFFE3E0DA); // 가는 선
  static const red = Color(0xFFB0242C); // 낙관 붉은색 — 강조는 이 색 하나만
  static const gold = Color(0xFFB9A06C); // 검은 바탕 위의 강조
  static const plan = Color(0xFFD8D2C6); // 연혁에서 "계획" 칸의 윗선

  // 꽃술 3종 — 병과 상자 색에 맞춘 강조색
  static const pink = Color(0xFFD9798F);
  static const pinkSoft = Color(0xFFF8E9EC);
  static const yellow = Color(0xFFCFA21F);
  static const yellowSoft = Color(0xFFF8F1DC);
  static const green = Color(0xFF5E9E6E);
  static const greenSoft = Color(0xFFE6F1E8);

  /// 검은 바탕 위 글자. 웹의 text-white/70 처럼 흰색을 조금 투명하게 씁니다.
  static Color onDark([double alpha = 1]) => Colors.white.withValues(alpha: alpha);
}

/// 술 빚기 체험 그림(widgets/brew_art.dart)의 색. 웹 BrewArt.tsx · BrewSimulator.tsx 의 그림 색과 같습니다.
/// 화면 꾸밈 색(위 AppColors)과 섞이지 않게 그림 색만 따로 모았습니다.
class ArtColors {
  // 안내 챗봇 아라(widgets/chat_mascot.dart)
  static const mascotClay = Color(0xFF8A4B2D);
  static const mascotClayDark = Color(0xFF5E3019);
  static const mascotRim = Color(0xFFA45D38);
  static const mascotShine = Color(0xFFC98A5E);
  static const mascotHeadset = Color(0xFF1D1D1D);
  static const mascotCheek = Color(0xFFE8806F);
  static const mascotMouthInk = Color(0xFF3B1D0E);
  static const mascotMouthIn = Color(0xFF7A1F25);

  static const ink = Color(0xFF23201C);
  static const jarInside = Color(0xFF2B2622);
  static const jarClay = Color(0xFF5B3A24);
  static const jarRim = Color(0xFF4A2F1D);
  static const jarBand = Color(0xFF7A5236);
  static const nuruk = Color(0xFFA5782F);
  static const sediment = Color(0xFFC9B78A);
  static const steam = Color(0xFFB8B2A8);
  static const flameRed = Color(0xFFD9472B);
  static const flameOrange = Color(0xFFE98B2A);
  static const gosoriTop = Color(0xFF6B4A30);
  static const coldWater = Color(0xFF8FB4C7);
  static const sool = Color(0xFFE8DCC0); // 고소리 솥 안의 오메기술 (웹 globals.css --color-sool)
  static const pot = Color(0xFF2F2A26);
  static const potRim = Color(0xFF45403B);
  static const stove = Color(0xFF3D3833);
  static const drop = Color(0xFFCFE3EC);
  static const cupLine = Color(0xFFE6E1D8);
  static const spirit = Color(0xFFDFEEF3);
  static const bottleCap = Color(0xFF1E2321);
  static const label = Color(0xFFFBF8F3);
  static const labelLine = Color(0xFFA3313A);
  static const labelSub = Color(0xFF6B655C);

  // 곡식 색 (쌀 · 차조 · 보리)
  static const rice = Color(0xFFF3EFE4);
  static const millet = Color(0xFFE9CF7A);
  static const barley = Color(0xFFC9A46B);

  // 술 색 (탁주 · 약주 · 증류주 · 오크통 숙성)
  static const takju = Color(0xFFEFE8DA);
  static const yakju = Color(0xFFE3C66D);
  static const distilled = Color(0xFFDFEEF3);
  static const oak = Color(0xFFD6A04F);

  // 발효 중 술독 색
  static const mash = Color(0xFFEAD9A6);
  static const mashCalm = Color(0xFFE6CF86);
  static const mashSour = Color(0xFFB9B46A);
  static const clearing = Color(0xFFF0DC95);
}

/// 웹은 모서리를 거의 둥글리지 않습니다(각진 종이 · 낙관 느낌). 앱도 같게 둡니다.
class AppRadius {
  static const double none = 0;
  static const double dot = 999;
}

/// 글자 모양. 웹의 명조(serif) 제목 · 넓은 자간 영문 머리글을 앱에서는 굵기와 자간으로 흉내 냅니다.
/// (명조 글꼴을 더 넣으면 앱이 무거워져, 넣어 둔 Pretendard 하나로 맞췄습니다)
class AppText {
  /// 가장 작은 글자 크기(출처 · 용량 · 시간 같은 보조 글). 12 는 읽기 힘들어 13 으로 둡니다. (웹 text-xs 와 같음)
  static const double xsSize = 13;

  /// HISTORY 처럼 자간을 넓게 벌린 영문 머리글
  static const eyebrow = TextStyle(fontSize: 18, fontWeight: FontWeight.w400, letterSpacing: 6);

  /// 구역 제목
  static const title = TextStyle(fontSize: 19, fontWeight: FontWeight.w700, height: 1.6);

  /// 본문 (웹의 leading-loose)
  static const body = TextStyle(fontSize: 15, height: 1.9);

  /// 작은 보조 글
  static const small = TextStyle(fontSize: 13, height: 1.7);

  /// 큰 숫자 · 연도 (웹의 font-display)
  static const display = TextStyle(fontSize: 30, fontWeight: FontWeight.w300, height: 1.1);
}

ThemeData buildTheme() {
  final scheme = ColorScheme.fromSeed(seedColor: AppColors.red, brightness: Brightness.light).copyWith(
    primary: AppColors.red,
    secondary: AppColors.dark,
    surface: AppColors.paper,
    onSurface: AppColors.ink,
    outline: AppColors.line,
  );
  const square = RoundedRectangleBorder(borderRadius: BorderRadius.zero);
  return ThemeData(
    useMaterial3: true,
    colorScheme: scheme,
    scaffoldBackgroundColor: AppColors.paper,
    // 글꼴은 앱에 함께 넣은 Pretendard 를 씁니다. (pubspec.yaml 의 fonts)
    // textTheme 은 따로 주지 않습니다. Typography.xxx 를 넣으면 Roboto 가 덮어써 한글 너비가 틀어집니다.
    fontFamily: 'Pretendard',
    appBarTheme: const AppBarTheme(
      backgroundColor: AppColors.paper,
      foregroundColor: AppColors.ink,
      elevation: 0,
      scrolledUnderElevation: 0,
      shape: Border(bottom: BorderSide(color: AppColors.line)),
    ),
    filledButtonTheme: FilledButtonThemeData(
      style: ButtonStyle(
        shape: const WidgetStatePropertyAll(square),
        backgroundColor: WidgetStateProperty.resolveWith((s) {
          if (s.contains(WidgetState.disabled)) return AppColors.line;
          return s.contains(WidgetState.pressed) ? AppColors.dark : AppColors.red;
        }),
        foregroundColor: WidgetStateProperty.resolveWith((s) => s.contains(WidgetState.disabled) ? AppColors.muted : Colors.white),
        padding: const WidgetStatePropertyAll(EdgeInsets.symmetric(horizontal: 24, vertical: 16)),
        textStyle: const WidgetStatePropertyAll(TextStyle(fontFamily: 'Pretendard', fontSize: 16)),
      ),
    ),
    outlinedButtonTheme: OutlinedButtonThemeData(
      style: ButtonStyle(
        shape: const WidgetStatePropertyAll(square),
        side: WidgetStateProperty.resolveWith((s) => BorderSide(color: s.contains(WidgetState.disabled) ? AppColors.line : AppColors.ink)),
        foregroundColor: WidgetStateProperty.resolveWith((s) => s.contains(WidgetState.disabled) ? AppColors.line : AppColors.ink),
        padding: const WidgetStatePropertyAll(EdgeInsets.symmetric(horizontal: 20, vertical: 14)),
        textStyle: const WidgetStatePropertyAll(TextStyle(fontFamily: 'Pretendard', fontSize: 15)),
      ),
    ),
    textButtonTheme: const TextButtonThemeData(style: ButtonStyle(foregroundColor: WidgetStatePropertyAll(AppColors.muted))),
    inputDecorationTheme: const InputDecorationTheme(
      filled: true,
      fillColor: AppColors.paper,
      contentPadding: EdgeInsets.symmetric(horizontal: 16, vertical: 14),
      border: OutlineInputBorder(
        borderRadius: BorderRadius.zero,
        borderSide: BorderSide(color: AppColors.line),
      ),
      enabledBorder: OutlineInputBorder(
        borderRadius: BorderRadius.zero,
        borderSide: BorderSide(color: AppColors.line),
      ),
      focusedBorder: OutlineInputBorder(
        borderRadius: BorderRadius.zero,
        borderSide: BorderSide(color: AppColors.ink),
      ),
    ),
    sliderTheme: const SliderThemeData(activeTrackColor: AppColors.red, thumbColor: AppColors.red),
    dividerTheme: const DividerThemeData(color: AppColors.line, thickness: 1, space: 1),
  );
}
