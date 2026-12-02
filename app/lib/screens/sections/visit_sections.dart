// 찾아가는 양조장(어두운 바탕) → 연혁 → 함께할 파트너(문의 · 바닥글). (웹 VisitSections.tsx)
// 체험 프로그램의 자세한 진행안은 program_section.dart 에 있습니다.
import 'package:flutter/material.dart';

import '../../app_scope.dart';
import '../../brand.dart';
import '../../content.dart';
import '../../dict.dart';
import '../../i18n.dart';
import '../../theme.dart';
import '../../widgets/links.dart';
import '../../widgets/section.dart';

class ExperienceSection extends StatelessWidget {
  const ExperienceSection({super.key, required this.onProgram});

  /// "클래스 보기 →" 를 누르면 아래 체험 프로그램의 그 번호 클래스를 엽니다.
  final ValueChanged<int> onProgram;

  @override
  Widget build(BuildContext context) {
    final t = AppScope.dictOf(context);
    final rows = t.pairs('experience.rows');
    return Section(
      tone: Tone.dark,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          ConstrainedBox(
            constraints: const BoxConstraints(maxHeight: 420),
            child: Image.asset(experienceImage, width: double.infinity, fit: BoxFit.cover, semanticLabel: t.text('experience.imageAlt')),
          ),
          const SizedBox(height: 40),
          Heading(eyebrow: 'Visit', title: t.text('experience.title'), onDark: true, center: false),
          const SizedBox(height: 20),
          Text(t.text('experience.lead'), style: AppText.body.copyWith(color: AppColors.onDark(0.8))),
          const SizedBox(height: 28),
          Divider(color: AppColors.onDark(0.15)),
          for (var i = 0; i < rows.length; i++)
            InfoRow(
              label: rows[i][0],
              value: rows[i][1],
              labelWidth: 84,
              onDark: true,
              trailing: experienceToProgram[i] == null
                  ? null
                  : InkWell(
                      onTap: () => onProgram(experienceToProgram[i]!),
                      child: Text('${t.text('experience.more')} →', style: const TextStyle(fontSize: AppText.xsSize, color: AppColors.gold)),
                    ),
            ),
        ],
      ),
    );
  }
}

class MilestonesSection extends StatelessWidget {
  const MilestonesSection({super.key});

  @override
  Widget build(BuildContext context) {
    final t = AppScope.dictOf(context);
    return Section(
      tone: Tone.paper,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Center(
            child: Heading(eyebrow: 'Milestones', title: t.text('milestones.title')),
          ),
          const SizedBox(height: 40),
          for (final m in t.items('milestones.items'))
            // 지나온 일은 붉은 선, 앞으로의 계획은 옅은 선으로 나눕니다.
            Container(
              width: double.infinity,
              margin: const EdgeInsets.only(bottom: 32),
              padding: const EdgeInsets.only(top: 18),
              decoration: BoxDecoration(
                border: Border(top: BorderSide(color: m.b('done') ? AppColors.red : AppColors.plan)),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(m.s('year'), style: AppText.display.copyWith(fontSize: 34, color: AppColors.red)),
                  const SizedBox(height: 8),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 2),
                    decoration: BoxDecoration(
                      color: m.b('done') ? AppColors.dark : null,
                      border: m.b('done') ? null : Border.all(color: AppColors.red),
                    ),
                    child: Text(
                      t.text(m.b('done') ? 'ui.done' : 'ui.plan'),
                      style: TextStyle(fontSize: AppText.xsSize, fontWeight: FontWeight.w700, color: m.b('done') ? Colors.white : AppColors.red),
                    ),
                  ),
                  const SizedBox(height: 12),
                  Text(m.s('title'), style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w700)),
                  const SizedBox(height: 6),
                  Text(m.s('body'), style: AppText.small.copyWith(color: AppColors.muted)),
                ],
              ),
            ),
        ],
      ),
    );
  }
}

class PartnerSection extends StatelessWidget {
  const PartnerSection({super.key});

  @override
  Widget build(BuildContext context) {
    final t = AppScope.dictOf(context);
    final title = t.texts('partner.title');
    final small = AppText.small.copyWith(color: AppColors.onDark(0.65));
    return Container(
      color: AppColors.dark,
      width: double.infinity,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(20, 72, 20, 64),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('PARTNER', style: AppText.eyebrow.copyWith(color: Colors.white)),
                const SizedBox(height: 16),
                Container(width: 40, height: 1, color: AppColors.gold),
                const SizedBox(height: 20),
                Text(
                  '${title[0]}\n${title[1]}',
                  style: const TextStyle(fontSize: 28, fontWeight: FontWeight.w700, height: 1.35, color: Colors.white),
                ),
                const SizedBox(height: 20),
                Text(t.texts('partner.fields').join(dot), style: TextStyle(color: AppColors.onDark(0.8))),
                const SizedBox(height: 28),
                Text('${t.text('brand.company')}$dot${t.text('brand.ceoLabel')} ${t.text('brand.ceo')}', style: small),
                Text(t.text('brand.address'), style: small),
                Wrap(
                  crossAxisAlignment: WrapCrossAlignment.center,
                  children: [
                    LinkText(Brand.phone, url: 'tel:${Brand.phone}', color: AppColors.onDark(0.65), fontSize: 13),
                    Text('  ·  ', style: small),
                    LinkText(Brand.email, url: 'mailto:${Brand.email}', color: AppColors.onDark(0.65), fontSize: 13),
                  ],
                ),
              ],
            ),
          ),
          // 바닥글: 음주 경고 · 학습용 표시
          Container(
            width: double.infinity,
            padding: const EdgeInsets.fromLTRB(20, 20, 20, 28),
            decoration: BoxDecoration(
              border: Border(top: BorderSide(color: AppColors.onDark(0.1))),
            ),
            child: Column(
              children: [
                Text(
                  t.text('brand.drinkingWarning'),
                  textAlign: TextAlign.center,
                  style: TextStyle(fontSize: AppText.xsSize, height: 1.6, color: AppColors.onDark(0.6)),
                ),
                const SizedBox(height: 4),
                Text(
                  t.text('brand.notice'),
                  textAlign: TextAlign.center,
                  style: TextStyle(fontSize: AppText.xsSize, height: 1.6, color: AppColors.onDark(0.6)),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
