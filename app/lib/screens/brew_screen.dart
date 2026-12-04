import 'dart:math';

import 'package:flutter/material.dart';

import '../app_scope.dart';
import '../brand.dart';
import '../brew_sim.dart';
import '../controllers/brew_controller.dart';
import '../dict.dart';
import '../i18n.dart';
import '../my_brews.dart';
import '../theme.dart';
import '../widgets/brew_art.dart';
import '../widgets/hold_button.dart';
import '../widgets/lang_switch.dart';
import '../widgets/chat_bot.dart';
import '../widgets/section.dart';
import 'my_brews_screen.dart';

// 그림 색 (곡식). 술 색은 brew_art.dart 의 pathColor · bottleColor (나의 도감과 함께 씀)
const Map<Grain, Color> _grainColor = {Grain.rice: ArtColors.rice, Grain.millet: ArtColors.millet, Grain.barley: ArtColors.barley};

// 꾹 누르는 시간 (웹과 같음)
const _steamTime = Duration(milliseconds: 2500);
const _settleTime = Duration(milliseconds: 2000);
const _distillTime = Duration(milliseconds: 7000);

/// 나만의 제주 술 빚기: 곡식 → 찌기 → 누룩 → 발효 → 거르기/내리기 → 숙성 → 완성. (웹 /brew, BrewSimulator.tsx)
/// 단계마다 직접 누르고(꾹 누르기 · 여러 번 누르기 · 슬라이더) 그 결과가 다음 단계에 이어집니다.
/// 결과의 "전통주 도감에서 보기" 를 누르면 true 를 들고 돌아갑니다(소개 화면이 도감으로 내려감).
class BrewScreen extends StatefulWidget {
  const BrewScreen({super.key});

  @override
  State<BrewScreen> createState() => _BrewScreenState();
}

class _BrewScreenState extends State<BrewScreen> {
  final _brew = BrewController();
  final _nameField = TextEditingController();

  // 나의 도감에 담은 결과: 아직(null) · 담음(true) · 저장 실패(false). 한 번 담으면 버튼이 "보기" 로 바뀌어 같은 술을 두 번 담지 않습니다.
  bool? _saved;
  bool _saving = false;

  @override
  void dispose() {
    _brew.dispose();
    _nameField.dispose();
    super.dispose();
  }

  void _restart() {
    _nameField.clear();
    setState(() => _saved = null);
    _brew.restart();
  }

  @override
  Widget build(BuildContext context) {
    final t = AppScope.dictOf(context);
    return Scaffold(
      floatingActionButton: const ChatBotButton(),
      appBar: AppBar(
        titleSpacing: 0,
        leading: IconButton(
          tooltip: t.text('brew.back'),
          icon: const Icon(Icons.arrow_back),
          onPressed: () => Navigator.of(context).pop(false),
        ),
        title: Row(
          children: [
            Seal(text: Brand.seal.substring(0, 1), size: 13),
            const SizedBox(width: 10),
            Flexible(
              child: Text(t.text('brew.back'), overflow: TextOverflow.ellipsis, style: const TextStyle(fontSize: 14)),
            ),
          ],
        ),
        actions: const [LangSwitch(), SizedBox(width: 8)],
      ),
      body: ListenableBuilder(
        listenable: _brew,
        builder: (context, _) => SingleChildScrollView(
          child: Center(
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 560),
              child: Padding(padding: const EdgeInsets.fromLTRB(20, 24, 20, 40), child: _brew.step == 0 ? _intro(t) : _steps(t)),
            ),
          ),
        ),
      ),
    );
  }

  // ---------- 시작 화면 ----------
  Widget _intro(Dict t) {
    final names = t.texts('brew.stepNames');
    return Column(
      children: [
        const SizedBox(height: 220, child: Jar(fill: 0, color: ArtColors.millet)),
        const SizedBox(height: 20),
        Text(
          t.text('brew.title'),
          textAlign: TextAlign.center,
          style: const TextStyle(fontSize: 28, fontWeight: FontWeight.w700),
        ),
        const SizedBox(height: 16),
        Text(
          t.text('brew.lead'),
          textAlign: TextAlign.center,
          style: AppText.body.copyWith(color: AppColors.muted),
        ),
        const SizedBox(height: 24),
        Wrap(
          alignment: WrapAlignment.center,
          spacing: 6,
          runSpacing: 6,
          children: [
            for (var i = 0; i < names.length; i++)
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                decoration: BoxDecoration(border: Border.all(color: AppColors.line)),
                child: Text('${i + 1}. ${names[i]}', style: const TextStyle(fontSize: AppText.xsSize, color: AppColors.muted)),
              ),
          ],
        ),
        const SizedBox(height: 32),
        FilledButton(
          onPressed: _brew.next,
          child: Text('${t.text('brew.start')} →', style: const TextStyle(fontSize: 18)),
        ),
        ListenableBuilder(
          listenable: AppScope.of(context).myBrews,
          builder: (context, _) {
            final n = AppScope.of(context).myBrews.brews?.length ?? 0;
            if (n == 0) return const SizedBox.shrink();
            return Padding(
              padding: const EdgeInsets.only(top: 12),
              child: TextButton(onPressed: _openMyBrews, child: Text('${t.fill('my.viewCount', [n])} →')),
            );
          },
        ),
        const SizedBox(height: 24),
        Text(
          t.text('brew.disclaimer'),
          textAlign: TextAlign.center,
          style: const TextStyle(fontSize: AppText.xsSize, color: AppColors.muted),
        ),
      ],
    );
  }

  // ---------- 단계 화면 ----------
  Widget _steps(Dict t) {
    final names = t.texts('brew.stepNames');
    final step = _brew.step;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        // 단계 표시: 지난 단계는 붉은 선, 지금은 먹색 굵은 글자
        SingleChildScrollView(
          scrollDirection: Axis.horizontal,
          child: Row(
            children: [
              for (var i = 0; i < names.length; i++)
                Container(
                  width: 86,
                  margin: const EdgeInsets.only(right: 4),
                  padding: const EdgeInsets.only(top: 6),
                  decoration: BoxDecoration(
                    border: Border(
                      top: BorderSide(width: 4, color: i + 1 < step ? AppColors.red : (i + 1 == step ? AppColors.dark : AppColors.line)),
                    ),
                  ),
                  child: Text(
                    '${i + 1}. ${names[i]}',
                    overflow: TextOverflow.ellipsis,
                    style: TextStyle(
                      fontSize: AppText.xsSize,
                      color: i + 1 <= step ? AppColors.ink : AppColors.muted,
                      fontWeight: i + 1 == step ? FontWeight.w700 : FontWeight.w400,
                    ),
                  ),
                ),
            ],
          ),
        ),
        const SizedBox(height: 20),
        Container(
          color: AppColors.mist,
          padding: const EdgeInsets.symmetric(vertical: 16),
          child: SizedBox(height: 260, child: Center(child: _stage(t))),
        ),
        const SizedBox(height: 24),
        AnimatedSwitcher(
          duration: const Duration(milliseconds: 300),
          child: KeyedSubtree(key: ValueKey('$step-${_brew.path}'), child: _controls(t)),
        ),
        if (step < BrewController.lastStep) ...[
          const SizedBox(height: 24),
          FilledButton(onPressed: _brew.canNext ? _brew.next : null, child: Text('${t.text('brew.next')} →')),
        ],
        const SizedBox(height: 8),
        TextButton(
          onPressed: _restart,
          child: Text(t.text('brew.restart'), style: const TextStyle(decoration: TextDecoration.underline)),
        ),
        const SizedBox(height: 24),
        Text(
          t.text('brew.disclaimer'),
          textAlign: TextAlign.center,
          style: const TextStyle(fontSize: AppText.xsSize, color: AppColors.muted),
        ),
      ],
    );
  }

  // ---------- 그림(무대) ----------
  Widget _stage(Dict t) {
    final b = _brew;
    final step = b.step;
    final path = b.path;
    final grainColor = b.grain == null ? ArtColors.millet : _grainColor[b.grain]!;

    if (step == 5 && path == BrewPath.distill) {
      return Gosori(heat: b.holding[HoldKind.distill]!, fraction: b.fraction);
    }
    if (step >= 7 && path != null) {
      final color = bottleColor(path, b.vessel);
      return ResultBottle(
        name: b.name.isEmpty ? t.text('brew.result.defaultName') : b.name,
        abv: abvText(b.resultAbv),
        kind: finalType(path),
        color: color,
      );
    }

    var color = grainColor;
    var bubbles = 0;
    if (step >= 3 && b.sprinkles > 0) bubbles = 3 + b.sprinkles * 2;
    if (step >= 4) {
      bubbles = switch (b.state) {
        FermentState.start => 3,
        FermentState.bubbling => 16,
        FermentState.calm => 5,
        FermentState.sour => 10,
      };
      color = b.sour ? ArtColors.mashSour : (b.state == FermentState.calm ? ArtColors.mashCalm : ArtColors.mash);
    }
    if (step == 5 && path == BrewPath.takju && b.stirs > 0) color = ArtColors.takju;
    if (step == 5 && path == BrewPath.yakju && b.progress[HoldKind.settle]! > 0.2) color = ArtColors.clearing;
    if (step >= 6 && path != null) color = pathColor(path);
    final steaming = b.holding[HoldKind.steam]!;

    return Jar(
      fill: b.grain == null ? 0 : (step == 1 ? 0.45 : 0.7),
      color: color,
      grainColor: grainColor,
      dropping: step == 1 && b.grain != null,
      steam: step == 2 ? (steaming ? 1 : (b.finished(HoldKind.steam) ? 0.3 : 0)) : 0,
      fire: step == 2 && steaming ? 1 : 0,
      bubbles: bubbles,
      sprinkles: step == 3 ? b.sprinkles : 0,
      layered: step == 5 && path == BrewPath.yakju && b.progress[HoldKind.settle]! > 0.3,
    );
  }

  // ---------- 조작 ----------
  Widget _controls(Dict t) {
    final b = _brew;
    switch (b.step) {
      case 1:
        return _Panel(
          title: t.text('brew.grain.title'),
          hint: t.text('brew.grain.hint'),
          children: [
            for (final g in [Grain.millet, Grain.rice, Grain.barley])
              _Choice(
                selected: b.grain == g,
                onTap: () => b.chooseGrain(g),
                title: t.text('brew.grain.items.${g.name}.name'),
                desc: t.text('brew.grain.items.${g.name}.desc'),
                swatch: _grainColor[g],
              ),
            if (b.grain != null) _Done(t.text('brew.grain.added')),
          ],
        );
      case 2:
        final millet = b.grain == Grain.millet;
        return _Panel(
          title: t.text(millet ? 'brew.steam.titleMillet' : 'brew.steam.title'),
          hint: t.text('brew.steam.hint'),
          children: [
            _hold(HoldKind.steam, t.text(millet ? 'brew.steam.holdMillet' : 'brew.steam.hold'), _steamTime),
            if (b.finished(HoldKind.steam)) _Done(t.text('brew.steam.done')),
          ],
        );
      case 3:
        return _Panel(
          title: t.text('brew.nuruk.title'),
          hint: t.text('brew.nuruk.hint'),
          children: [
            _TapButton(
              label: '${t.text('brew.nuruk.button')} (${b.sprinkles}/${BrewController.nurukTimes})',
              onTap: b.sprinkles >= BrewController.nurukTimes ? null : b.sprinkle,
            ),
            if (b.sprinkles >= BrewController.nurukTimes) _Done(t.text('brew.nuruk.done')),
          ],
        );
      case 4:
        return _Panel(
          title: t.text('brew.ferment.title'),
          hint: t.text('brew.ferment.hint'),
          children: [
            Text.rich(
              TextSpan(
                style: const TextStyle(fontSize: 14, color: AppColors.muted),
                children: [
                  TextSpan(text: '${t.text('brew.ferment.days')}: '),
                  TextSpan(
                    text: '${b.days}',
                    style: const TextStyle(fontSize: 24, color: AppColors.ink),
                  ),
                  TextSpan(text: t.text('brew.ferment.dayUnit')),
                ],
              ),
            ),
            Slider(
              value: b.days.toDouble(),
              min: 1,
              max: 30,
              divisions: 29,
              label: '${b.days}${t.text('brew.ferment.dayUnit')}',
              onChanged: (v) => b.setDays(v.round()),
            ),
            const SizedBox(height: 12),
            Text(t.text('brew.ferment.temp'), style: const TextStyle(fontSize: 14, color: AppColors.muted)),
            const SizedBox(height: 8),
            Row(
              children: [
                for (final x in Temp.values)
                  Expanded(
                    child: Padding(
                      padding: EdgeInsets.only(right: x == Temp.hot ? 0 : 8),
                      child: _ToggleBox(label: t.text('brew.ferment.temps.${x.name}'), selected: b.temp == x, onTap: () => b.setTemp(x)),
                    ),
                  ),
              ],
            ),
            const SizedBox(height: 20),
            const Divider(),
            const SizedBox(height: 12),
            Row(
              children: [
                SizedBox(
                  width: 90,
                  child: Text(t.text('brew.ferment.abv'), style: const TextStyle(fontSize: 14, color: AppColors.muted)),
                ),
                Text('${abvText(b.baseAbv)}%', style: TextStyle(fontSize: 36, color: b.sour ? AppColors.muted : AppColors.red)),
              ],
            ),
            const SizedBox(height: 8),
            Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                SizedBox(
                  width: 90,
                  child: Text(t.text('brew.ferment.state'), style: const TextStyle(fontSize: 14, color: AppColors.muted)),
                ),
                Expanded(
                  child: Text(
                    t.text('brew.ferment.states.${b.state.name}'),
                    style: TextStyle(
                      fontSize: 14,
                      color: b.sour ? AppColors.red : AppColors.ink,
                      fontWeight: b.sour ? FontWeight.w700 : FontWeight.w400,
                    ),
                  ),
                ),
              ],
            ),
          ],
        );
      case 5:
        return _processControls(t);
      case 6:
        return _Panel(
          title: t.text('brew.age.title'),
          hint: t.text('brew.age.hint'),
          children: [
            for (final v in Vessel.values)
              _Choice(
                selected: b.vessel == v,
                onTap: () => b.chooseVessel(v),
                title: t.text('brew.age.items.${v.name}.name'),
                desc: t.text('brew.age.items.${v.name}.desc'),
              ),
          ],
        );
      case 7:
        return _result(t);
      default:
        return const SizedBox.shrink();
    }
  }

  Widget _processControls(Dict t) {
    final b = _brew;
    switch (b.path) {
      case null:
        return _Panel(
          title: t.text('brew.path.title'),
          hint: t.text('brew.path.hint'),
          children: [
            for (final p in BrewPath.values)
              _Choice(
                selected: false,
                onTap: () => b.choosePath(p),
                title: t.text('brew.path.items.${p.name}.name'),
                desc: t.text('brew.path.items.${p.name}.desc'),
                swatch: pathColor(p),
              ),
          ],
        );
      case BrewPath.takju:
        return _Panel(
          title: t.text('brew.takju.title'),
          hint: t.text('brew.takju.hint'),
          children: [
            _TapButton(
              label: '${t.text('brew.takju.button')} (${b.stirs}/${BrewController.stirTimes})',
              onTap: b.stirs >= BrewController.stirTimes ? null : b.stir,
            ),
            if (b.stirs >= BrewController.stirTimes) _Done(t.text('brew.takju.done')),
          ],
        );
      case BrewPath.yakju:
        return _Panel(
          title: t.text('brew.yakju.title'),
          hint: t.text('brew.yakju.hint'),
          children: [
            _hold(HoldKind.settle, t.text('brew.yakju.settle'), _settleTime),
            const SizedBox(height: 12),
            OutlinedButton(
              onPressed: b.finished(HoldKind.settle) && !b.scooped ? b.scoop : null,
              child: Text(t.text('brew.yakju.scoop'), style: const TextStyle(fontSize: 17)),
            ),
            if (b.scooped) _Done(t.text('brew.yakju.done')),
          ],
        );
      case BrewPath.distill:
        final f = b.fraction;
        return _Panel(
          title: t.text('brew.distill.title'),
          hint: t.text('brew.distill.hint'),
          children: [
            _hold(HoldKind.distill, t.text('brew.distill.heat'), _distillTime, enabled: !b.distilled),
            const SizedBox(height: 16),
            Row(
              children: [
                _Gauge(label: t.text('brew.distill.collected'), value: '${distillMl(f)}ml'),
                const SizedBox(width: 8),
                _Gauge(label: t.text('brew.distill.drop'), value: '${abvText(dropAbv(f))}%'),
                const SizedBox(width: 8),
                _Gauge(label: t.text('brew.distill.average'), value: f > 0 ? '${abvText(distillAbv(f))}%' : '-'),
              ],
            ),
            const SizedBox(height: 12),
            OutlinedButton(
              onPressed: b.canStopDistill ? b.stopDistill : null,
              child: Text(t.text('brew.distill.stop'), style: const TextStyle(fontSize: 17)),
            ),
            if (f > 0 && f < 0.1)
              Padding(
                padding: const EdgeInsets.only(top: 12),
                child: Text(t.text('brew.distill.tooLittle'), style: const TextStyle(fontSize: 14, color: AppColors.muted)),
              ),
          ],
        );
    }
  }

  Widget _result(Dict t) {
    final b = _brew;
    if (b.path == null || b.grain == null || b.vessel == null) return const SizedBox.shrink();
    final kind = finalType(b.path!);
    final label = const TextStyle(fontSize: 14, color: AppColors.muted);
    Widget row(String name, Widget value) => Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.center,
        children: [
          SizedBox(width: 80, child: Text(name, style: label)),
          Expanded(child: value),
        ],
      ),
    );
    return _Panel(
      title: t.text('brew.result.title'),
      children: [
        Text(t.text('brew.result.nameLabel'), style: label),
        const SizedBox(height: 8),
        TextField(
          controller: _nameField,
          maxLength: nameMax,
          onChanged: b.setName,
          style: const TextStyle(fontSize: 18),
          decoration: InputDecoration(hintText: t.text('brew.result.defaultName'), counterText: ''),
        ),
        const SizedBox(height: 16),
        const Divider(),
        const SizedBox(height: 8),
        row(t.text('brew.result.type'), Text(t.text('liquor.types.$kind'))),
        row(t.text('brew.result.abv'), Text('${abvText(b.resultAbv)}%', style: const TextStyle(fontSize: 24, color: AppColors.red))),
        row(t.text('brew.result.grain'), Text(t.text('brew.grain.items.${b.grain!.name}.name'))),
        row(
          t.text('brew.result.ferment'),
          Text('${b.days}${t.text('brew.ferment.dayUnit')}$dot${t.text('brew.ferment.temps.${b.temp.name}')}'),
        ),
        row(t.text('brew.result.aging'), Text(t.text('brew.age.items.${b.vessel!.name}.name'))),
        if (b.path == BrewPath.distill) row(t.text('brew.result.volume'), Text('${distillMl(b.fraction)}ml')),
        if (b.sour)
          Container(
            margin: const EdgeInsets.only(top: 12),
            padding: const EdgeInsets.all(12),
            color: AppColors.mist,
            child: Text(t.text('brew.result.sour'), style: AppText.small),
          ),
        const SizedBox(height: 20),
        Text(t.text('brew.result.similar'), style: label),
        const SizedBox(height: 8),
        Wrap(
          spacing: 8,
          runSpacing: 8,
          children: [
            for (final n in similarLiquors(b.grain!, b.path!))
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 4),
                decoration: BoxDecoration(border: Border.all(color: AppColors.red)),
                child: Text(n, style: const TextStyle(fontSize: 14, color: AppColors.red)),
              ),
          ],
        ),
        const SizedBox(height: 24),
        _saveButton(t),
        const SizedBox(height: 8),
        FilledButton(
          onPressed: () => Navigator.of(context).pop(true),
          style: const ButtonStyle(backgroundColor: WidgetStatePropertyAll(AppColors.dark)),
          child: Text('${t.text('brew.result.toCatalog')} →'),
        ),
        const SizedBox(height: 8),
        OutlinedButton(onPressed: _restart, child: Text('↻ ${t.text('brew.result.again')}')),
      ],
    );
  }

  // ---------- 나의 도감 ----------
  Widget _saveButton(Dict t) {
    if (_saved == true) {
      return FilledButton(onPressed: _openMyBrews, child: Text('✓ ${t.text('my.saved')}$dot${t.text('my.view')} →'));
    }
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        FilledButton(onPressed: _saving ? null : () => _save(t), child: Text('+ ${t.text('my.save')}')),
        if (_saved == false)
          Padding(
            padding: const EdgeInsets.only(top: 8),
            child: Text(t.text('my.saveErrorApp'), style: const TextStyle(fontSize: 14, color: AppColors.red)),
          ),
      ],
    );
  }

  Future<void> _save(Dict t) async {
    final b = _brew;
    final myBrews = AppScope.of(context).myBrews;
    setState(() => _saving = true);
    final brew = makeBrew(
      name: b.name,
      defaultName: t.text('brew.result.defaultName'),
      grain: b.grain!,
      temp: b.temp,
      days: b.days,
      path: b.path!,
      vessel: b.vessel!,
      abv: b.resultAbv,
      ml: b.path == BrewPath.distill ? distillMl(b.fraction) : null,
      sour: b.sour,
      now: DateTime.now().millisecondsSinceEpoch,
      id: _newId(),
    );
    final ok = await myBrews.save(brew);
    if (!mounted) return;
    setState(() {
      _saving = false;
      _saved = ok;
    });
  }

  void _openMyBrews() => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => MyBrewsScreen(onBrewAgain: _restart)));

  Widget _hold(HoldKind kind, String label, Duration time, {bool enabled = true}) => HoldButton(
    label: label,
    value: _brew.progress[kind]!,
    duration: time,
    enabled: enabled,
    onProgress: (v) => _brew.setHoldProgress(kind, v),
    onHolding: (v) => _brew.setHolding(kind, v),
  );
}

// ---------- 작은 조각들 ----------

class _Panel extends StatelessWidget {
  const _Panel({required this.title, this.hint, required this.children});
  final String title;
  final String? hint;
  final List<Widget> children;

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Text(title, style: const TextStyle(fontSize: 24, fontWeight: FontWeight.w700, height: 1.35)),
        if (hint != null) ...[const SizedBox(height: 10), Text(hint!, style: AppText.small.copyWith(color: AppColors.muted))],
        const SizedBox(height: 20),
        ...children,
      ],
    );
  }
}

class _Choice extends StatelessWidget {
  const _Choice({required this.selected, required this.onTap, required this.title, required this.desc, this.swatch});
  final bool selected;
  final VoidCallback onTap;
  final String title;
  final String desc;
  final Color? swatch;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 10),
      child: Semantics(
        button: true,
        selected: selected,
        child: InkWell(
          onTap: onTap,
          child: Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: selected ? AppColors.dark : AppColors.paper,
              border: Border.all(color: selected ? AppColors.dark : AppColors.line),
            ),
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                if (swatch != null) ...[
                  Container(
                    width: 24,
                    height: 24,
                    margin: const EdgeInsets.only(top: 2),
                    decoration: BoxDecoration(
                      color: swatch,
                      shape: BoxShape.circle,
                      border: Border.all(color: Colors.black12),
                    ),
                  ),
                  const SizedBox(width: 14),
                ],
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        title,
                        style: TextStyle(fontSize: 17, fontWeight: FontWeight.w700, color: selected ? Colors.white : AppColors.ink),
                      ),
                      const SizedBox(height: 4),
                      Text(desc, style: TextStyle(fontSize: 14, height: 1.5, color: selected ? AppColors.onDark(0.75) : AppColors.muted)),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

/// 여러 번 누르는 큰 검은 버튼 (누룩 뿌리기 · 휘휘 저어 거르기)
class _TapButton extends StatelessWidget {
  const _TapButton({required this.label, required this.onTap});
  final String label;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    return FilledButton(
      onPressed: onTap,
      style: ButtonStyle(
        backgroundColor: WidgetStatePropertyAll(onTap == null ? AppColors.dark.withValues(alpha: 0.4) : AppColors.dark),
        padding: const WidgetStatePropertyAll(EdgeInsets.symmetric(vertical: 20)),
      ),
      child: Text(label, style: const TextStyle(fontSize: 17, color: Colors.white)),
    );
  }
}

class _ToggleBox extends StatelessWidget {
  const _ToggleBox({required this.label, required this.selected, required this.onTap});
  final String label;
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
          padding: const EdgeInsets.symmetric(vertical: 12),
          alignment: Alignment.center,
          decoration: BoxDecoration(
            color: selected ? AppColors.dark : AppColors.paper,
            border: Border.all(color: selected ? AppColors.dark : AppColors.line),
          ),
          child: Text(label, style: TextStyle(fontSize: 14, color: selected ? Colors.white : AppColors.ink)),
        ),
      ),
    );
  }
}

class _Gauge extends StatelessWidget {
  const _Gauge({required this.label, required this.value});
  final String label;
  final String value;

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: Container(
        color: AppColors.mist,
        padding: const EdgeInsets.symmetric(vertical: 12, horizontal: 4),
        child: Column(
          children: [
            Text(
              label,
              textAlign: TextAlign.center,
              style: const TextStyle(fontSize: AppText.xsSize, color: AppColors.muted),
            ),
            const SizedBox(height: 4),
            Text(value, style: const TextStyle(fontSize: 22, color: AppColors.red)),
          ],
        ),
      ),
    );
  }
}

class _Done extends StatelessWidget {
  const _Done(this.text);
  final String text;

  @override
  Widget build(BuildContext context) {
    return Container(
      margin: const EdgeInsets.only(top: 16),
      padding: const EdgeInsets.fromLTRB(14, 12, 14, 12),
      decoration: const BoxDecoration(
        color: AppColors.mist,
        border: Border(left: BorderSide(color: AppColors.red, width: 2)),
      ),
      child: Text('✓ $text', style: const TextStyle(fontSize: 14)),
    );
  }
}

/// 저장할 술의 이름표(id). 겹치지만 않으면 되므로 시각 + 난수로 만듭니다(따로 라이브러리를 쓰지 않으려고).
String _newId() => '${DateTime.now().microsecondsSinceEpoch.toRadixString(36)}-${Random().nextInt(1 << 32).toRadixString(36)}';
