import 'package:flutter/material.dart';

import '../../app_scope.dart';
import '../../dict.dart';
import '../../i18n.dart';
import '../../theme.dart';
import '../../widgets/section.dart';

/// 술은 이렇게 빚습니다: 누룩 → 곡식 찌기 → 밑술 · 덧술 → 발효 → 거르기 → 증류 → 숙성. (웹 ProcessSection.tsx)
/// 술이 갈라지는 자리(거르기 → 탁주 · 약주, 증류 → 증류주)에 붉은 표를 붙여
/// "한 술독에서 세 가지 술" 이 나오는 흐름을 한눈에 보이게 합니다. 아래에 [체험해 보기] 버튼.
class ProcessSection extends StatelessWidget {
  const ProcessSection({super.key, required this.onBrew});

  /// [체험해 보기] → 술 빚기 화면
  final VoidCallback onBrew;

  @override
  Widget build(BuildContext context) {
    final t = AppScope.dictOf(context);
    final steps = t.items('process.steps');
    final outcomes = t.items('process.outcomes');
    return Section(
      tone: Tone.paper,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Heading(eyebrow: "How It's Made", title: t.text('process.title')),
          Lead(t.text('process.lead')),
          const SizedBox(height: 48),
          for (var i = 0; i < steps.length; i++)
            _Step(
              number: twoDigits(i + 1),
              step: steps[i],
              timeLabel: t.text('process.timeLabel'),
              branches: outcomes.where((o) => o['afterStep'] == i).toList(),
              last: i == steps.length - 1,
            ),
          const SizedBox(height: 8),
          Text(
            t.text('process.note'),
            textAlign: TextAlign.center,
            style: const TextStyle(fontSize: AppText.xsSize, color: AppColors.muted),
          ),
          const SizedBox(height: 40),
          // 체험해 보기: 따로 만든 술 빚기 화면으로 갑니다.
          Container(
            padding: const EdgeInsets.fromLTRB(24, 28, 24, 28),
            decoration: BoxDecoration(
              color: AppColors.mist,
              border: Border.all(color: AppColors.ink.withValues(alpha: 0.8)),
            ),
            child: Column(
              children: [
                Text(t.text('brew.cta'), style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w700)),
                const SizedBox(height: 8),
                Text(
                  t.text('brew.ctaLead'),
                  textAlign: TextAlign.center,
                  style: const TextStyle(fontSize: 14, color: AppColors.muted),
                ),
                const SizedBox(height: 20),
                FilledButton(onPressed: onBrew, child: Text('${t.text('brew.cta')} →')),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _Step extends StatelessWidget {
  const _Step({required this.number, required this.step, required this.timeLabel, required this.branches, required this.last});
  final String number;
  final Map<String, dynamic> step;
  final String timeLabel;
  final List<Map<String, dynamic>> branches;
  final bool last;

  @override
  Widget build(BuildContext context) {
    return IntrinsicHeight(
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          // 번호 네모와 단계를 잇는 세로선
          SizedBox(
            width: 40,
            child: Column(
              children: [
                Container(
                  width: 38,
                  height: 38,
                  alignment: Alignment.center,
                  decoration: BoxDecoration(
                    color: AppColors.paper,
                    border: Border.all(color: AppColors.red),
                  ),
                  child: Text(number, style: const TextStyle(fontSize: 17, color: AppColors.red)),
                ),
                if (!last) Expanded(child: Container(width: 1, color: AppColors.line)),
              ],
            ),
          ),
          const SizedBox(width: 16),
          Expanded(
            child: Padding(
              padding: const EdgeInsets.only(bottom: 36),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(step.s('title'), style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w700)),
                  const SizedBox(height: 4),
                  Text('$timeLabel$dot${step.s('time')}', style: const TextStyle(fontSize: AppText.xsSize, color: AppColors.muted)),
                  const SizedBox(height: 8),
                  Text(step.s('body'), style: AppText.small.copyWith(color: AppColors.ink.withValues(alpha: 0.75), height: 1.9)),
                  if (branches.isNotEmpty) ...[
                    const SizedBox(height: 12),
                    Wrap(
                      spacing: 8,
                      runSpacing: 8,
                      children: [
                        for (final b in branches)
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                            decoration: BoxDecoration(
                              color: AppColors.red.withValues(alpha: 0.05),
                              border: Border.all(color: AppColors.red),
                            ),
                            child: Text.rich(
                              TextSpan(
                                children: [
                                  TextSpan(
                                    // 이 type 은 언어마다 이미 번역된 글입니다(사전 그대로 씀).
                                    text: '→ ${b.s('type')}',
                                    style: const TextStyle(fontWeight: FontWeight.w700, color: AppColors.red, fontSize: 14),
                                  ),
                                  TextSpan(
                                    text: '  ${b.s('note')}',
                                    style: const TextStyle(fontSize: AppText.xsSize, color: AppColors.muted),
                                  ),
                                ],
                              ),
                            ),
                          ),
                      ],
                    ),
                  ],
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}
