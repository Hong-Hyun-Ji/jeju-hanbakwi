import 'package:flutter/material.dart';

import '../brand.dart';
import '../i18n.dart';
import '../theme.dart';

/// 구역 바탕. 흰 종이(paper) · 안개(mist) 를 번갈아 쓰고, 이야기가 무거운 구역만 검은(dark) 바탕을 씁니다.
enum Tone { dark, paper, mist }

Color toneColor(Tone tone) => switch (tone) {
  Tone.dark => AppColors.dark,
  Tone.paper => AppColors.paper,
  Tone.mist => AppColors.mist,
};

/// 모든 구역이 함께 쓰는 틀: 바탕색 + 넓은 여백 + 가운데로 모은 내용. (웹 Section.tsx)
class Section extends StatelessWidget {
  const Section({super.key, required this.tone, required this.child, this.color});

  final Tone tone;
  final Widget child;

  /// 꽃술 구역처럼 바탕색을 따로 줄 때
  final Color? color;

  @override
  Widget build(BuildContext context) {
    final onDark = tone == Tone.dark;
    return AnimatedContainer(
      duration: const Duration(milliseconds: 500),
      color: color ?? toneColor(tone),
      width: double.infinity,
      child: DefaultTextStyle.merge(
        style: TextStyle(color: onDark ? Colors.white : AppColors.ink),
        child: Center(
          child: ConstrainedBox(
            // 태블릿 · 크롬처럼 넓은 화면에서 글줄이 너무 길어지지 않게 합니다.
            constraints: const BoxConstraints(maxWidth: 720),
            child: Padding(padding: const EdgeInsets.fromLTRB(20, 72, 20, 72), child: child),
          ),
        ),
      ),
    );
  }
}

/// 머리글: 자간을 넓게 벌린 영문 머리글 → 붉은 짧은 선 → 제목. (웹 Heading)
class Heading extends StatelessWidget {
  const Heading({super.key, required this.eyebrow, required this.title, this.onDark = false, this.center = true});

  final String eyebrow;
  final String title;
  final bool onDark;
  final bool center;

  @override
  Widget build(BuildContext context) {
    final align = center ? CrossAxisAlignment.center : CrossAxisAlignment.start;
    final textAlign = center ? TextAlign.center : TextAlign.start;
    return Column(
      crossAxisAlignment: align,
      children: [
        Text(
          noJoin(eyebrow).toUpperCase(),
          textAlign: textAlign,
          style: AppText.eyebrow.copyWith(color: onDark ? Colors.white : AppColors.ink),
        ),
        const SizedBox(height: 16),
        Container(width: 40, height: 1, color: onDark ? AppColors.gold : AppColors.red),
        const SizedBox(height: 16),
        Text(
          title,
          textAlign: textAlign,
          style: AppText.title.copyWith(color: onDark ? AppColors.onDark(0.85) : AppColors.ink.withValues(alpha: 0.85)),
        ),
      ],
    );
  }
}

/// 머리글 아래 설명 글 (가운데 정렬)
class Lead extends StatelessWidget {
  const Lead(this.text, {super.key, this.onDark = false});
  final String text;
  final bool onDark;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(top: 24),
      child: Text(
        text,
        textAlign: TextAlign.center,
        style: AppText.body.copyWith(color: onDark ? AppColors.onDark(0.7) : AppColors.muted),
      ),
    );
  }
}

/// 회사소개서에 없어 우리가 지어 쓴 내용에 붙이는 "예시 · 확정 전" 표시.
class DraftBadge extends StatelessWidget {
  const DraftBadge({super.key, required this.label, this.onDark = false});
  final String label;
  final bool onDark;

  @override
  Widget build(BuildContext context) {
    final color = onDark ? AppColors.onDark(0.6) : AppColors.muted;
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
      decoration: BoxDecoration(border: Border.all(color: color.withValues(alpha: 0.6))),
      child: Text(label, style: TextStyle(fontSize: AppText.xsSize, color: color)),
    );
  }
}

/// 위에 가는 선이 있는 글 묶음 (사명 · 사업 영역에서 씀)
class RedCard extends StatelessWidget {
  const RedCard({super.key, required this.label, required this.title, required this.body});
  final String label;
  final String title;
  final String body;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.only(top: 20),
      decoration: BoxDecoration(
        border: Border(top: BorderSide(color: AppColors.ink.withValues(alpha: 0.7))),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(label, style: const TextStyle(fontSize: 13, letterSpacing: 4, color: AppColors.red)),
          const SizedBox(height: 10),
          Text(title, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w700)),
          const SizedBox(height: 10),
          Text(body, style: AppText.small.copyWith(color: AppColors.muted)),
        ],
      ),
    );
  }
}

/// 붉은 낙관. [vertical] 이면 글자를 위에서 아래로 세워 씁니다(세로쓰기).
class Seal extends StatelessWidget {
  const Seal({super.key, this.text = Brand.seal, this.vertical = false, this.size = 14});
  final String text;
  final bool vertical;
  final double size;

  @override
  Widget build(BuildContext context) {
    final style = TextStyle(color: Colors.white, fontWeight: FontWeight.w700, fontSize: size, height: 1.3);
    return Container(
      color: AppColors.red,
      padding: EdgeInsets.symmetric(horizontal: size * 0.45, vertical: size * 0.5),
      child: vertical ? VerticalText(text, style: style) : Text(text, style: style),
    );
  }
}

/// 세로쓰기: 글자를 한 자씩 아래로 쌓습니다. (웹의 writing-mode: vertical-rl)
class VerticalText extends StatelessWidget {
  const VerticalText(this.text, {super.key, required this.style});
  final String text;
  final TextStyle style;

  @override
  Widget build(BuildContext context) {
    return Column(
      mainAxisSize: MainAxisSize.min,
      children: [
        for (final ch in text.characters.where((c) => c != '\u2060'))
          // 띄어쓰기는 글자 한 칸 대신 반 칸만 띄웁니다.
          ch == ' ' ? SizedBox(height: (style.fontSize ?? 14) * 0.5) : Text(ch, style: style),
      ],
    );
  }
}

/// [이름 | 값] 줄이 이어지는 표 (회사 개요 · 찾아가는 양조장 · 체험 프로그램)
class InfoRow extends StatelessWidget {
  const InfoRow({super.key, required this.label, required this.value, this.labelWidth = 96, this.onDark = false, this.trailing});
  final String label;
  final String value;
  final double labelWidth;
  final bool onDark;
  final Widget? trailing;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(vertical: 12),
      decoration: BoxDecoration(
        border: Border(bottom: BorderSide(color: onDark ? AppColors.onDark(0.15) : AppColors.line)),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: labelWidth,
            child: Text(label, style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w700)),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Text(value, style: TextStyle(fontSize: 14, color: onDark ? AppColors.onDark(0.75) : AppColors.muted)),
          ),
          if (trailing != null) ...[const SizedBox(width: 8), trailing!],
        ],
      ),
    );
  }
}
