// 회사를 소개하는 구역: 회사 개요(표) → 이름의 뜻 → 사명 → 사업 영역 → 양조 기술.
// (웹 CompanySections.tsx · ProductSections.tsx)
import 'package:flutter/material.dart';

import '../../app_scope.dart';
import '../../content.dart';
import '../../dict.dart';
import '../../i18n.dart';
import '../../theme.dart';
import '../../widgets/section.dart';

class OverviewSection extends StatelessWidget {
  const OverviewSection({super.key});

  @override
  Widget build(BuildContext context) {
    final t = AppScope.dictOf(context);
    return Section(
      tone: Tone.paper,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Image.asset(overviewImage, width: double.infinity, fit: BoxFit.cover, semanticLabel: t.text('overview.imageAlt')),
          const SizedBox(height: 40),
          Heading(eyebrow: t.text('overview.eyebrow'), title: t.text('overview.title'), center: false),
          const SizedBox(height: 28),
          const Divider(),
          for (final row in t.pairs('overview.rows')) InfoRow(label: row[0], value: row[1]),
        ],
      ),
    );
  }
}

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

class MissionSection extends StatelessWidget {
  const MissionSection({super.key});

  @override
  Widget build(BuildContext context) {
    final t = AppScope.dictOf(context);
    return Section(
      tone: Tone.mist,
      child: Column(
        children: [
          Heading(eyebrow: 'Mission', title: t.text('mission.title')),
          Lead(t.text('mission.lead')),
          const SizedBox(height: 40),
          for (final c in t.items('mission.cards'))
            Padding(
              padding: const EdgeInsets.only(bottom: 32),
              child: RedCard(label: c.s('label'), title: c.s('title'), body: c.s('body')),
            ),
        ],
      ),
    );
  }
}

class BusinessSection extends StatelessWidget {
  const BusinessSection({super.key});

  @override
  Widget build(BuildContext context) {
    final t = AppScope.dictOf(context);
    final items = t.items('business.items');
    return Section(
      tone: Tone.paper,
      child: Column(
        children: [
          Heading(eyebrow: 'Business', title: t.text('business.title')),
          const SizedBox(height: 40),
          for (var i = 0; i < items.length; i++)
            Padding(
              padding: const EdgeInsets.only(bottom: 32),
              child: RedCard(label: twoDigits(i + 1), title: items[i].s('title'), body: items[i].s('body')),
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
