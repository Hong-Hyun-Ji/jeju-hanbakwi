// 찾아가는 양조장(어두운 바탕), 맨 끝의 문의(체험 예약 · 단체 · 거래처 모두 · 바닥글). (웹 VisitSections.tsx)
// 체험 프로그램의 자세한 진행안은 program_section.dart 에 있습니다.
import 'package:flutter/material.dart';

import '../../app_scope.dart';
import '../../brand.dart';
import '../../content.dart';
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
                Text('CONTACT', style: AppText.eyebrow.copyWith(color: Colors.white)),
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
