import 'package:flutter/material.dart';

import '../app_scope.dart';
import '../brand.dart';
import '../brew_sim.dart';
import '../controllers/my_brews_controller.dart';
import '../dict.dart';
import '../i18n.dart';
import '../my_brews.dart';
import '../theme.dart';
import '../widgets/brew_art.dart';
import '../widgets/lang_switch.dart';
import '../widgets/chat_bot.dart';
import '../widgets/section.dart';
import 'brew_screen.dart';

/// 나의 도감: 술 빚기 체험에서 담은 술을 도감 카드처럼 모아 보여 줍니다. (웹 /my, MyCollection.tsx)
/// 불러오는 중 · 비었음(체험하러 가기) · 목록 세 상태를 그립니다. 저장은 이 휴대폰(my_brews.dart).
class MyBrewsScreen extends StatelessWidget {
  /// 체험 화면에서 왔으면, "한 병 더 빚기" 는 새 체험 화면을 쌓지 않고 돌아가서 처음부터 다시 시작합니다.
  const MyBrewsScreen({super.key, this.onBrewAgain});
  final VoidCallback? onBrewAgain;

  void _brew(BuildContext context) {
    final again = onBrewAgain;
    if (again != null) {
      Navigator.of(context).pop();
      again();
    } else {
      Navigator.of(context).pushReplacement(
        MaterialPageRoute<bool>(builder: (_) => const BrewScreen()),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    final t = AppScope.dictOf(context);
    final controller = AppScope.of(context).myBrews;
    return Scaffold(
      floatingActionButton: const ChatBotButton(),
      appBar: AppBar(
        titleSpacing: 0,
        leading: IconButton(
          tooltip: t.text('my.back'),
          icon: const Icon(Icons.arrow_back),
          onPressed: () => Navigator.of(context).pop(),
        ),
        title: Row(
          children: [
            Seal(text: Brand.seal.substring(0, 1), size: 13),
            const SizedBox(width: 10),
            Flexible(
              child: Text(
                t.text('my.back'),
                overflow: TextOverflow.ellipsis,
                style: const TextStyle(fontSize: 14),
              ),
            ),
          ],
        ),
        actions: const [LangSwitch(), SizedBox(width: 8)],
      ),
      body: ListenableBuilder(
        listenable: controller,
        builder: (context, _) => SingleChildScrollView(
          child: Center(
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 560),
              child: Padding(
                padding: const EdgeInsets.fromLTRB(20, 40, 20, 40),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Heading(
                      eyebrow: t.text('my.eyebrow'),
                      title: t.text('my.title'),
                    ),
                    Lead(t.text('my.lead')),
                    const SizedBox(height: 32),
                    ..._body(context, t, controller),
                    const SizedBox(height: 32),
                    Text(
                      t.text('my.noteApp'),
                      textAlign: TextAlign.center,
                      style: const TextStyle(
                        fontSize: AppText.xsSize,
                        color: AppColors.muted,
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }

  List<Widget> _body(
    BuildContext context,
    Dict t,
    MyBrewsController controller,
  ) {
    final brews = controller.brews;
    if (brews == null) {
      return [
        Text(
          t.text('my.loading'),
          textAlign: TextAlign.center,
          style: const TextStyle(color: AppColors.muted),
        ),
      ];
    }
    if (brews.isEmpty) {
      return [
        Container(
          padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 40),
          decoration: BoxDecoration(
            color: AppColors.mist,
            border: Border.all(color: AppColors.line),
          ),
          child: Column(
            children: [
              Text(
                t.text('my.empty'),
                textAlign: TextAlign.center,
                style: AppText.small.copyWith(color: AppColors.muted),
              ),
              const SizedBox(height: 20),
              FilledButton(
                onPressed: () => _brew(context),
                child: Text('${t.text('my.emptyCta')} →'),
              ),
            ],
          ),
        ),
      ];
    }
    return [
      _summary(t, brews),
      const SizedBox(height: 24),
      for (final b in brews) ...[
        _BrewCard(
          key: ValueKey(b.id),
          brew: b,
          onRemove: () => controller.remove(b.id),
        ),
        const SizedBox(height: 20),
      ],
      const SizedBox(height: 8),
      OutlinedButton(
        onPressed: () => _brew(context),
        child: Text('+ ${t.text('my.brewAgain')}'),
      ),
    ];
  }

  /// 빚은 술 N병 · 탁주 a · 약주 b · 증류주 c
  Widget _summary(Dict t, List<MyBrew> brews) {
    final counts = countByPath(brews);
    final parts = [
      for (final p in BrewPath.values)
        if (counts[p]! > 0)
          '${t.text('liquor.types.${finalType(p)}')} ${counts[p]}',
    ];
    return Container(
      padding: const EdgeInsets.only(bottom: 12),
      decoration: const BoxDecoration(
        border: Border(bottom: BorderSide(color: AppColors.line)),
      ),
      child: Text.rich(
        TextSpan(
          children: [
            TextSpan(
              text: t.fill('my.count', [brews.length]),
              style: const TextStyle(color: AppColors.ink),
            ),
            if (parts.isNotEmpty) TextSpan(text: '$dot${parts.join(dot)}'),
          ],
        ),
        textAlign: TextAlign.center,
        style: const TextStyle(fontSize: 14, color: AppColors.muted),
      ),
    );
  }
}

class _BrewCard extends StatefulWidget {
  const _BrewCard({super.key, required this.brew, required this.onRemove});
  final MyBrew brew;
  final VoidCallback onRemove;

  @override
  State<_BrewCard> createState() => _BrewCardState();
}

class _BrewCardState extends State<_BrewCard> {
  // 지우기는 한 번 더 묻습니다(실수로 누르면 되돌릴 수 없어서).
  bool _asking = false;

  @override
  Widget build(BuildContext context) {
    final t = AppScope.dictOf(context);
    final brew = widget.brew;
    final kind = finalType(brew.path);
    // 저장된 글이 비어 있을 수도 있습니다 → 기본 이름
    final name = brew.name.trim().isEmpty
        ? t.text('brew.result.defaultName')
        : brew.name;
    final abv = abvText(brew.abv);
    const label = TextStyle(fontSize: 14, color: AppColors.muted);
    Widget row(String k, String v) => Padding(
      padding: const EdgeInsets.symmetric(vertical: 3),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(width: 72, child: Text(k, style: label)),
          Expanded(child: Text(v, style: const TextStyle(fontSize: 14))),
        ],
      ),
    );

    return Container(
      decoration: BoxDecoration(
        color: AppColors.card,
        border: Border.all(color: AppColors.line),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Container(
            color: AppColors.mist,
            padding: const EdgeInsets.symmetric(vertical: 12),
            child: SizedBox(
              height: 180,
              child: ResultBottle(
                name: name,
                abv: abv,
                kind: kind,
                color: bottleColor(brew.path, brew.vessel),
                still: true,
              ),
            ),
          ),
          Padding(
            padding: const EdgeInsets.all(20),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  '${t.text('liquor.types.$kind')}$dot$abv%',
                  style: const TextStyle(
                    fontSize: AppText.xsSize,
                    color: AppColors.red,
                  ),
                ),
                const SizedBox(height: 4),
                Text(
                  name,
                  style: const TextStyle(
                    fontSize: 20,
                    fontWeight: FontWeight.w700,
                  ),
                ),
                const SizedBox(height: 12),
                row(
                  t.text('brew.result.grain'),
                  t.text('brew.grain.items.${brew.grain.name}.name'),
                ),
                row(
                  t.text('brew.result.ferment'),
                  '${brew.days}${t.text('brew.ferment.dayUnit')}$dot${t.text('brew.ferment.temps.${brew.temp.name}')}',
                ),
                row(
                  t.text('brew.result.aging'),
                  t.text('brew.age.items.${brew.vessel.name}.name'),
                ),
                if (brew.ml != null)
                  row(t.text('brew.result.volume'), '${brew.ml}ml'),
                row(t.text('my.madeOn'), formatDate(brew.createdAt)),
                if (brew.sour)
                  Container(
                    margin: const EdgeInsets.only(top: 10),
                    padding: const EdgeInsets.all(8),
                    color: AppColors.mist,
                    child: Text(
                      t.text('brew.result.sour'),
                      style: const TextStyle(fontSize: AppText.xsSize),
                    ),
                  ),
                const SizedBox(height: 14),
                Text(
                  t.text('brew.result.similar'),
                  style: const TextStyle(
                    fontSize: AppText.xsSize,
                    color: AppColors.muted,
                  ),
                ),
                const SizedBox(height: 6),
                Wrap(
                  spacing: 6,
                  runSpacing: 6,
                  children: [
                    for (final n in similarLiquors(brew.grain, brew.path))
                      Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 8,
                          vertical: 2,
                        ),
                        decoration: BoxDecoration(
                          border: Border.all(color: AppColors.red),
                        ),
                        child: Text(
                          n,
                          style: const TextStyle(
                            fontSize: AppText.xsSize,
                            color: AppColors.red,
                          ),
                        ),
                      ),
                  ],
                ),
                const SizedBox(height: 12),
                Align(alignment: Alignment.centerRight, child: _removeArea(t)),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _removeArea(Dict t) {
    if (!_asking) {
      return TextButton(
        onPressed: () => setState(() => _asking = true),
        child: Text(
          t.text('my.remove'),
          style: const TextStyle(
            color: AppColors.muted,
            decoration: TextDecoration.underline,
          ),
        ),
      );
    }
    return Wrap(
      alignment: WrapAlignment.end,
      crossAxisAlignment: WrapCrossAlignment.center,
      spacing: 8,
      runSpacing: 4,
      children: [
        Text(
          t.text('my.removeAsk'),
          style: const TextStyle(
            fontSize: AppText.xsSize,
            color: AppColors.muted,
          ),
        ),
        FilledButton(onPressed: widget.onRemove, child: Text(t.text('my.yes'))),
        OutlinedButton(
          onPressed: () => setState(() => _asking = false),
          child: Text(t.text('my.no')),
        ),
      ],
    );
  }
}
