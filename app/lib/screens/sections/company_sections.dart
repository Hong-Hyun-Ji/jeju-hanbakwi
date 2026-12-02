// 탐라아라길을 소개하는 구역: 이름의 뜻 · 양조 기술, 그리고 맨 아래 회사 정보(사명 · 개요 · 사업 영역 · 연혁).
// 관광객이 먼저 볼 술 · 체험을 다 본 뒤에 회사 정보를 짧게 모아 둡니다. (웹 CompanySections.tsx · ProductSections.tsx)
import 'package:flutter/material.dart';

import '../../app_scope.dart';
import '../../content.dart';
import '../../dict.dart';
import '../../theme.dart';
import '../../widgets/section.dart';

class NameSection extends StatelessWidget {
  const NameSection({super.key});

  @override
  Widget build(BuildContext context) {
    final t = AppScope.dictOf(context);
    return Section(
      tone: Tone.dark,
      child: Column(
        children: [
          Heading(eyebrow: 'Our Name', title: t.text('name.title'), onDark: true),
          const SizedBox(height: 40),
          for (final p in t.items('name.parts'))
            Padding(
              padding: const EdgeInsets.only(bottom: 36),
              child: Column(
                children: [
                  Text(
                    p.s('word'),
                    style: const TextStyle(fontSize: 44, fontWeight: FontWeight.w700, color: AppColors.gold),
                  ),
                  const SizedBox(height: 10),
                  Text(
                    p.s('body'),
                    textAlign: TextAlign.center,
                    style: AppText.small.copyWith(color: AppColors.onDark(0.75)),
                  ),
                ],
              ),
            ),
        ],
      ),
    );
  }
}

class CraftSection extends StatelessWidget {
  const CraftSection({super.key});

  @override
  Widget build(BuildContext context) {
    final t = AppScope.dictOf(context);
    final items = t.items('craft.items');
    return Section(
      tone: Tone.mist,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Center(
            child: Heading(eyebrow: 'Craft', title: t.text('craft.title')),
          ),
          const SizedBox(height: 40),
          for (var i = 0; i < items.length; i++)
            Padding(
              padding: const EdgeInsets.only(bottom: 36),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  AspectRatio(
                    aspectRatio: 2.2,
                    child: Image.asset(craftImages[i], fit: BoxFit.cover, semanticLabel: items[i].s('title')),
                  ),
                  const SizedBox(height: 16),
                  Text(items[i].s('step'), style: const TextStyle(fontSize: 13, color: AppColors.red)),
                  const SizedBox(height: 4),
                  Text(items[i].s('title'), style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w700)),
                  const SizedBox(height: 8),
                  Text(items[i].s('body'), style: AppText.small.copyWith(color: AppColors.muted)),
                ],
              ),
            ),
        ],
      ),
    );
  }
}

/// 회사 정보: 사명 한 줄 → 회사 개요 표 → 사업 영역 → 연혁. 카드 대신 한 줄씩 적어 짧게 읽히게 합니다.
class CompanySection extends StatelessWidget {
  const CompanySection({super.key});

  @override
  Widget build(BuildContext context) {
    final t = AppScope.dictOf(context);
    return Section(
      tone: Tone.paper,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Center(child: Heading(eyebrow: 'Company', title: t.text('mission.title'))),
          Lead(t.text('mission.lead')),
          const SizedBox(height: 40),
          _SmallTitle(t.text('overview.title')),
          const Divider(),
          for (final row in t.pairs('overview.rows')) InfoRow(label: row[0], value: row[1]),
          const SizedBox(height: 40),
          _SmallTitle(t.text('business.title')),
          const Divider(),
          for (final b in t.items('business.items')) _Line(title: b.s('title'), body: b.s('body')),
          const SizedBox(height: 40),
          _SmallTitle(t.text('milestones.title')),
          const Divider(),
          for (final m in t.items('milestones.items'))
            // 지나온 일은 붉은 연도, 앞으로의 계획은 옅은 연도 + '계획' 표시로 나눕니다.
            _Line(
              lead: Text(m.s('year'), style: AppText.display.copyWith(fontSize: 16, color: m.b('done') ? AppColors.red : AppColors.muted)),
              title: m.s('title'),
              tag: m.b('done') ? null : t.text('ui.plan'),
              body: m.s('body'),
            ),
        ],
      ),
    );
  }
}

class _SmallTitle extends StatelessWidget {
  const _SmallTitle(this.text);
  final String text;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 12),
      child: Text(text, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w700)),
    );
  }
}

/// 회사 구역의 한 줄: (앞 칸) + 굵은 제목 (+ 표시) + 아래 설명.
class _Line extends StatelessWidget {
  const _Line({required this.title, required this.body, this.lead, this.tag});
  final String title;
  final String body;
  final Widget? lead;
  final String? tag;

  @override
  Widget build(BuildContext context) {
    final text = Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Wrap(
          spacing: 8,
          crossAxisAlignment: WrapCrossAlignment.center,
          children: [
            Text(title, style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w700)),
            if (tag != null)
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 6),
                decoration: BoxDecoration(border: Border.all(color: AppColors.red)),
                child: Text(tag!, style: const TextStyle(fontSize: AppText.xsSize, color: AppColors.red)),
              ),
          ],
        ),
        const SizedBox(height: 2),
        Text(body, style: AppText.small.copyWith(color: AppColors.muted)),
      ],
    );
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.symmetric(vertical: 10),
      decoration: const BoxDecoration(border: Border(bottom: BorderSide(color: AppColors.line))),
      child: lead == null
          ? text
          : Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [SizedBox(width: 56, child: lead), Expanded(child: text)],
            ),
    );
  }
}
