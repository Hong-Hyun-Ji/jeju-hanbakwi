import 'package:flutter/material.dart';

import '../../app_scope.dart';
import '../../content.dart';
import '../../dict.dart';
import '../../i18n.dart';
import '../../theme.dart';
import '../../widgets/section.dart';

/// 꽃술 3종: 버튼으로 고르면 병 사진과 바탕색(연분홍 · 연노랑 · 연초록)이 함께 바뀝니다. (웹 FlowerShowcase.tsx)
/// 제품 색이 주인공이 되도록 이 구역만 꽃술 색을 바탕으로 씁니다.
class FlowerShowcase extends StatefulWidget {
  const FlowerShowcase({super.key});

  @override
  State<FlowerShowcase> createState() => _FlowerShowcaseState();
}

class _FlowerShowcaseState extends State<FlowerShowcase> {
  int _index = 0;

  @override
  Widget build(BuildContext context) {
    final t = AppScope.dictOf(context);
    final items = t.items('flowers.items');
    final flower = items[_index];
    final asset = flowerAssets[_index];

    return Section(
      tone: Tone.paper,
      color: asset.tone.soft,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Heading(eyebrow: 'Flowers', title: t.text('flowers.title'), center: false),
          const SizedBox(height: 28),
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: [
              for (var i = 0; i < items.length; i++)
                _ToneButton(
                  label: items[i].s('name'),
                  selected: i == _index,
                  tone: flowerAssets[i].tone.strong,
                  onTap: () => setState(() => _index = i),
                ),
            ],
          ),
          const SizedBox(height: 24),
          // 사진이 바뀔 때 살짝 떠오르며 바뀝니다(웹의 rise 효과).
          AnimatedSwitcher(
            duration: const Duration(milliseconds: 500),
            child: Center(
              key: ValueKey(asset.id),
              child: ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 420),
                child: AspectRatio(
                  aspectRatio: 1,
                  // 사진의 흰 바탕이 꽃술 색 바탕에 녹아들도록 곱하기(multiply)로 겹칩니다.
                  child: Image.asset(
                    asset.image,
                    fit: BoxFit.contain,
                    color: asset.tone.soft,
                    colorBlendMode: BlendMode.multiply,
                    semanticLabel: '${flower.s('name')} ${t.text('flowers.imageAlt')}',
                  ),
                ),
              ),
            ),
          ),
          const SizedBox(height: 24),
          Text(
            noJoin(flower.s('season')),
            style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, letterSpacing: 2, color: asset.tone.strong),
          ),
          const SizedBox(height: 8),
          Text(flower.s('name'), style: const TextStyle(fontSize: 28, fontWeight: FontWeight.w700)),
          const SizedBox(height: 12),
          Text(flower.s('story'), style: AppText.body.copyWith(color: AppColors.muted)),
        ],
      ),
    );
  }
}

class _ToneButton extends StatelessWidget {
  const _ToneButton({required this.label, required this.selected, required this.tone, required this.onTap});
  final String label;
  final bool selected;
  final Color tone;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return Semantics(
      selected: selected,
      button: true,
      child: InkWell(
        onTap: onTap,
        child: Container(
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
          decoration: BoxDecoration(
            color: selected ? AppColors.paper : AppColors.paper.withValues(alpha: 0.6),
            border: Border.all(color: selected ? tone : AppColors.line),
          ),
          child: Text(
            label,
            style: TextStyle(
              fontSize: 14,
              color: selected ? tone : AppColors.muted,
              fontWeight: selected ? FontWeight.w700 : FontWeight.w400,
            ),
          ),
        ),
      ),
    );
  }
}
