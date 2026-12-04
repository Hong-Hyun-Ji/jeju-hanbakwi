// 표지 · 제주 술의 역사 · 양조장 이야기. (웹 HeroSection · HistorySection · StorySection)
import 'package:flutter/material.dart';
import 'package:flutter_svg/flutter_svg.dart';

import '../../app_scope.dart';
import '../../brand.dart';
import '../../content.dart';
import '../../dict.dart';
import '../../i18n.dart';
import '../../theme.dart';
import '../../widgets/section.dart';

/// 첫 화면: 흰 바탕 아래로 수묵화처럼 번지는 한라산과 오름, 제목과 붉은 낙관.
/// 한국어 · 중국어는 세로쓰기, 영어는 세로로 세우면 읽기 어려워 가로로 둡니다.
class HeroSection extends StatelessWidget {
  const HeroSection({super.key, required this.onHistory, required this.onProgram});

  /// "제주 술의 역사 보기" 를 눌렀을 때
  final VoidCallback onHistory;

  /// "체험 프로그램 보기" 를 눌렀을 때
  final VoidCallback onProgram;

  @override
  Widget build(BuildContext context) {
    final t = AppScope.dictOf(context);
    final vertical = t.flag('brand.verticalTitle');
    final lines = t.texts('brand.heroTitle');
    const titleStyle = TextStyle(fontSize: 30, fontWeight: FontWeight.w700, height: 1.5, color: AppColors.ink);

    final title = vertical
        // 세로쓰기는 오른쪽 줄부터 읽습니다. 그래서 둘째 줄을 왼쪽에 둡니다.
        ? Row(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              VerticalText(lines[1], style: titleStyle),
              const SizedBox(width: 12),
              VerticalText(lines[0], style: titleStyle),
            ],
          )
        : Text('${lines[0]}\n${lines[1]}', style: titleStyle.copyWith(fontSize: 34, height: 1.25));

    final body = Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          Brand.latin,
          style: AppText.small.copyWith(color: AppColors.muted, letterSpacing: 5, fontWeight: FontWeight.w400),
        ),
        const SizedBox(height: 20),
        Text(t.text('brand.heroSub'), style: AppText.body.copyWith(color: AppColors.ink.withValues(alpha: 0.75))),
        const SizedBox(height: 24),
        // 이 사이트가 바라는 행동이 '체험' 이라 붉은 버튼으로 눈에 띄게 두고, 역사는 글 링크로 둡니다. (웹과 같음)
        Align(
          alignment: Alignment.centerLeft,
          child: FilledButton(
            onPressed: onProgram,
            style: FilledButton.styleFrom(
              backgroundColor: AppColors.red,
              foregroundColor: Colors.white,
              shape: const RoundedRectangleBorder(),
              padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 14),
            ),
            child: Text(noJoin(t.text('brand.heroCta')), style: const TextStyle(fontSize: 14, letterSpacing: 2)),
          ),
        ),
        const SizedBox(height: 20),
        Align(
          alignment: Alignment.centerLeft,
          child: InkWell(
            onTap: onHistory,
            child: Container(
              padding: const EdgeInsets.only(bottom: 4),
              decoration: const BoxDecoration(
                border: Border(bottom: BorderSide(color: AppColors.ink)),
              ),
              child: Text(noJoin(t.text('brand.heroLink')), style: const TextStyle(fontSize: 14, letterSpacing: 3)),
            ),
          ),
        ),
      ],
    );

    // 웹처럼 첫 화면이 한 화면 높이를 채우게 해서, 수묵 풍경이 화면 맨 아래에 놓이게 합니다.
    // (위 줄 · 구역 메뉴가 차지하는 높이를 뺍니다)
    final media = MediaQuery.of(context);
    final minHeight = media.size.height - media.padding.vertical - kToolbarHeight - 44;
    return Container(
      color: AppColors.paper,
      width: double.infinity,
      constraints: BoxConstraints(minHeight: minHeight),
      child: Stack(
        children: [
          Positioned(
            left: 0,
            right: 0,
            bottom: 0,
            child: Opacity(opacity: 0.9, child: SvgPicture.asset(heroArt, fit: BoxFit.fitWidth)),
          ),
          Padding(
            padding: const EdgeInsets.fromLTRB(24, 40, 24, 200),
            // 세로쓰기(한국어 · 중국어)는 글을 왼쪽, 제목을 오른쪽에 나란히 두어 빈 자리가 생기지 않게 합니다. (웹과 같음)
            // 영어는 가로 제목이라 위아래로 쌓습니다.
            child: vertical
                ? Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Expanded(child: body),
                      const SizedBox(width: 16),
                      title,
                      const SizedBox(width: 12),
                      const Padding(padding: EdgeInsets.only(top: 6), child: Seal(vertical: true)),
                    ],
                  )
                : Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      Row(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Flexible(child: title),
                          const SizedBox(width: 16),
                          const Padding(padding: EdgeInsets.only(top: 6), child: Seal(vertical: true)),
                        ],
                      ),
                      const SizedBox(height: 40),
                      body,
                    ],
                  ),
          ),
        ],
      ),
    );
  }
}

/// 제주 술의 역사: 검은 바탕 위에 시대(큰 글씨)와 이야기를 한 줄씩 내려 읽게 합니다.
class HistorySection extends StatelessWidget {
  const HistorySection({super.key});

  @override
  Widget build(BuildContext context) {
    final t = AppScope.dictOf(context);
    return Section(
      tone: Tone.dark,
      child: Column(
        children: [
          Heading(eyebrow: 'History', title: t.text('history.title'), onDark: true),
          Lead(t.text('history.lead'), onDark: true),
          const SizedBox(height: 48),
          Container(
            decoration: BoxDecoration(
              border: Border(top: BorderSide(color: AppColors.onDark(0.15))),
            ),
            child: Column(
              children: [
                for (final h in t.items('history.items'))
                  Container(
                    width: double.infinity,
                    padding: const EdgeInsets.symmetric(vertical: 28),
                    decoration: BoxDecoration(
                      border: Border(bottom: BorderSide(color: AppColors.onDark(0.15))),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(h.s('era'), style: const TextStyle(fontSize: 24, color: AppColors.gold)),
                        const SizedBox(height: 10),
                        Text(
                          h.s('title'),
                          style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w700, color: Colors.white),
                        ),
                        const SizedBox(height: 10),
                        Text(h.s('body'), style: AppText.small.copyWith(color: AppColors.onDark(0.7), height: 1.9)),
                      ],
                    ),
                  ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

/// 양조장 이야기: 제주본초(2017) → 꽃술(2019) → 탐라아라길(2026) → 양조장의 자리(김녕).
class StorySection extends StatelessWidget {
  const StorySection({super.key});

  @override
  Widget build(BuildContext context) {
    final t = AppScope.dictOf(context);
    return Section(
      tone: Tone.mist,
      child: Column(
        children: [
          Heading(eyebrow: 'Our Story', title: t.text('story.title')),
          Lead(t.text('story.lead')),
          const SizedBox(height: 48),
          for (final c in t.items('story.chapters'))
            Padding(
              padding: const EdgeInsets.only(bottom: 48),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(c.s('when'), style: AppText.display.copyWith(fontSize: 52, color: AppColors.red.withValues(alpha: 0.9))),
                  const SizedBox(height: 12),
                  Container(
                    width: double.infinity,
                    padding: const EdgeInsets.only(top: 16),
                    decoration: BoxDecoration(
                      border: Border(top: BorderSide(color: AppColors.ink.withValues(alpha: 0.7))),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(c.s('title'), style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w700)),
                        const SizedBox(height: 10),
                        Text(c.s('body'), style: AppText.small.copyWith(color: AppColors.ink.withValues(alpha: 0.75), height: 1.9)),
                        if (c.b('draft')) ...[const SizedBox(height: 12), DraftBadge(label: t.text('ui.draft'))],
                      ],
                    ),
                  ),
                ],
              ),
            ),
        ],
      ),
    );
  }
}
