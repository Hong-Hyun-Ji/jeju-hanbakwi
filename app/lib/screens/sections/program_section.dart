import 'package:flutter/material.dart';

import '../../app_scope.dart';
import '../../brand.dart';
import '../../dict.dart';
import '../../i18n.dart';
import '../../theme.dart';
import '../../widgets/links.dart';
import '../../widgets/section.dart';

/// 체험 프로그램 안내: 클래스 버튼을 누르면 그 프로그램의 시간 · 인원 · 참여 · 가져가는 것 · 진행 순서가 나옵니다.
/// 1일 양조 클래스를 고르면 하루 일정 예시도 함께 보여 줍니다. 예약 · 문의와 시음 안내는 늘 아래에 둡니다. (웹 ProgramSection.tsx)
/// 고른 번호는 [selected] 에 두어, 위 "찾아가는 양조장" 의 "클래스 보기" 에서도 바꿀 수 있게 합니다.
class ProgramSection extends StatelessWidget {
  const ProgramSection({super.key, required this.selected});

  final ValueNotifier<int> selected;

  @override
  Widget build(BuildContext context) {
    final t = AppScope.dictOf(context);
    final items = t.items('program.items');
    return Section(
      tone: Tone.mist,
      child: ValueListenableBuilder<int>(
        valueListenable: selected,
        builder: (context, index, _) {
          final p = items[index.clamp(0, items.length - 1)];
          return Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Heading(eyebrow: t.text('program.eyebrow'), title: t.text('program.title')),
              Lead(t.text('program.lead')),
              const SizedBox(height: 16),
              Center(child: DraftBadge(label: t.text('ui.draft'))),
              const SizedBox(height: 40),
              // 클래스 버튼: 번호 + 이름. 가로로 밀어 봅니다.
              SingleChildScrollView(
                scrollDirection: Axis.horizontal,
                child: Row(
                  children: [
                    for (var i = 0; i < items.length; i++)
                      Padding(
                        padding: const EdgeInsets.only(right: 8),
                        child: _ClassButton(
                          number: twoDigits(i + 1),
                          name: items[i].s('name'),
                          selected: i == index,
                          onTap: () => selected.value = i,
                        ),
                      ),
                  ],
                ),
              ),
              AnimatedSwitcher(
                duration: const Duration(milliseconds: 300),
                child: Container(
                  key: ValueKey('${t.lang}-$index'),
                  color: AppColors.paper,
                  padding: const EdgeInsets.all(24),
                  child: _ProgramPanel(t: t, p: p, showDay: index == 0),
                ),
              ),
              const SizedBox(height: 20),
              _BookBox(t: t),
            ],
          );
        },
      ),
    );
  }
}

class _ClassButton extends StatelessWidget {
  const _ClassButton({required this.number, required this.name, required this.selected, required this.onTap});
  final String number;
  final String name;
  final bool selected;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return Semantics(
      selected: selected,
      button: true,
      child: InkWell(
        onTap: onTap,
        child: Container(
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 16),
          decoration: BoxDecoration(
            color: selected ? AppColors.dark : AppColors.paper,
            border: Border.all(color: selected ? AppColors.dark : AppColors.line),
          ),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.baseline,
            textBaseline: TextBaseline.alphabetic,
            children: [
              Text(number, style: TextStyle(fontSize: 20, color: selected ? AppColors.gold : AppColors.red)),
              const SizedBox(width: 10),
              Text(
                name,
                style: TextStyle(fontSize: 14, fontWeight: FontWeight.w700, color: selected ? Colors.white : AppColors.ink),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _ProgramPanel extends StatelessWidget {
  const _ProgramPanel({required this.t, required this.p, required this.showDay});
  final Dict t;
  final Map<String, dynamic> p;
  final bool showDay;

  @override
  Widget build(BuildContext context) {
    final label = AppText.small.copyWith(color: AppColors.muted);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(p.s('name'), style: const TextStyle(fontSize: 24, fontWeight: FontWeight.w700)),
        const SizedBox(height: 12),
        Text(p.s('summary'), style: AppText.body.copyWith(color: AppColors.ink.withValues(alpha: 0.75))),
        const SizedBox(height: 24),
        const Divider(),
        const SizedBox(height: 8),
        for (final key in ['duration', 'people', 'age', 'takeHome'])
          Padding(
            padding: const EdgeInsets.symmetric(vertical: 5),
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                SizedBox(width: 100, child: Text(t.text('program.labels.$key'), style: label)),
                Expanded(child: Text(p.s(key), style: const TextStyle(fontSize: 14, height: 1.6))),
              ],
            ),
          ),
        const SizedBox(height: 24),
        Text(t.text('program.labels.flow'), style: const TextStyle(fontSize: 14, color: AppColors.red)),
        const SizedBox(height: 12),
        for (final (i, step) in p.ls('flow').indexed)
          Container(
            padding: const EdgeInsets.symmetric(vertical: 10),
            decoration: const BoxDecoration(
              border: Border(bottom: BorderSide(color: AppColors.line)),
            ),
            child: Row(
              children: [
                SizedBox(
                  width: 36,
                  child: Text('${i + 1}', style: const TextStyle(fontSize: 22, color: AppColors.red)),
                ),
                Expanded(
                  child: Text(step, style: TextStyle(fontSize: 15, color: AppColors.ink.withValues(alpha: 0.8))),
                ),
              ],
            ),
          ),
        // 1일 양조 클래스(첫 번째)일 때만 하루 일정 예시
        if (showDay) ...[
          const SizedBox(height: 28),
          Text(t.text('program.dayTitle'), style: const TextStyle(fontSize: 14, color: AppColors.red)),
          const SizedBox(height: 12),
          Container(
            decoration: BoxDecoration(
              border: Border(left: BorderSide(color: AppColors.red.withValues(alpha: 0.4))),
            ),
            padding: const EdgeInsets.only(left: 16),
            child: Column(
              children: [
                for (final row in t.pairs('program.day'))
                  Padding(
                    padding: const EdgeInsets.symmetric(vertical: 5),
                    child: Row(
                      children: [
                        SizedBox(
                          width: 64,
                          child: Text(row[0], style: const TextStyle(fontSize: 15, color: AppColors.red)),
                        ),
                        Expanded(
                          child: Text(row[1], style: TextStyle(fontSize: 14, color: AppColors.ink.withValues(alpha: 0.8))),
                        ),
                      ],
                    ),
                  ),
              ],
            ),
          ),
        ],
      ],
    );
  }
}

/// 예약 · 문의 (모든 클래스 공통)와 시음 안내
class _BookBox extends StatelessWidget {
  const _BookBox({required this.t});
  final Dict t;

  @override
  Widget build(BuildContext context) {
    return Container(
      color: AppColors.dark,
      padding: const EdgeInsets.all(24),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            t.text('program.bookTitle'),
            style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w700, color: Colors.white),
          ),
          const SizedBox(height: 10),
          Text(t.text('program.bookBody'), style: AppText.small.copyWith(color: AppColors.onDark(0.75))),
          const SizedBox(height: 12),
          Wrap(
            spacing: 16,
            children: [
              LinkText(Brand.phone, url: 'tel:${Brand.phone}', color: Colors.white, fontSize: 14),
              LinkText(Brand.email, url: 'mailto:${Brand.email}', color: Colors.white, fontSize: 14),
            ],
          ),
          const SizedBox(height: 16),
          Divider(color: AppColors.onDark(0.15)),
          const SizedBox(height: 12),
          for (final r in t.texts('program.rules'))
            Padding(
              padding: const EdgeInsets.only(bottom: 4),
              child: Text('· $r', style: TextStyle(fontSize: AppText.xsSize, height: 1.6, color: AppColors.onDark(0.6))),
            ),
        ],
      ),
    );
  }
}
