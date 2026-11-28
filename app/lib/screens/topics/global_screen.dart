import 'package:flutter/material.dart';

import '../../app_scope.dart';
import '../../controllers/topics_controllers.dart';
import '../../models/topic.dart';
import '../../theme.dart';
import '../../widgets/spot_image.dart';
import '../../widgets/state_views.dart';
import '../spot_detail_screen.dart';

/// 함께공 주제: 외국인 여행자용 소개 + "나에게 맞는 제주" 퀴즈.
/// 화면의 글자는 모두 서버가 그 말로 준 값(labels 등)을 씁니다. 앱에 외국어를 넣어 두지 않습니다.
class GlobalScreen extends StatefulWidget {
  const GlobalScreen({super.key});

  @override
  State<GlobalScreen> createState() => _GlobalScreenState();
}

class _GlobalScreenState extends State<GlobalScreen> {
  late final GlobalController _controller;
  bool _started = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_started) return;
    _started = true;
    _controller = GlobalController(api: AppScope.of(context).api)..load();
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(),
      body: SafeArea(
        child: CenteredBody(
          maxWidth: 720,
          child: ListenableBuilder(
            listenable: _controller,
            builder: (context, _) {
              final c = _controller;
              final g = c.data;
              if (g == null) {
                if (c.error != null) return ErrorView(message: c.error!, onRetry: c.load);
                return const LoadingView();
              }
              return ListView(
                padding: const EdgeInsets.all(16),
                children: [
                  _langChips(g, c),
                  if (c.loading) const Padding(padding: EdgeInsets.only(top: 8), child: LinearProgressIndicator()),
                  if (c.error != null) ErrorView(message: c.error!, onRetry: c.load) else ..._content(g, c),
                ],
              );
            },
          ),
        ),
      ),
    );
  }

  Widget _langChips(GlobalGuide g, GlobalController c) {
    return Wrap(
      spacing: 8,
      children: [
        for (final l in g.langs)
          ChoiceChip(label: Text(l.label), selected: c.lang == l.code, onSelected: (_) => c.setLang(l.code)),
      ],
    );
  }

  List<Widget> _content(GlobalGuide g, GlobalController c) {
    final text = Theme.of(context).textTheme;
    return [
      const SizedBox(height: 16),
      Text(g.hero.title, style: text.headlineMedium?.copyWith(fontWeight: FontWeight.w800)),
      const SizedBox(height: 8),
      Text(g.hero.body),
      const SizedBox(height: 24),
      _heading(g.label('why')),
      for (final r in g.reasons) _textCard(r),
      const SizedBox(height: 24),
      if (g.quiz.isNotEmpty) _quiz(g, c),
      const SizedBox(height: 24),
      _heading(g.label('picks')),
      for (final p in g.picks) _pickCard(g, p),
      const SizedBox(height: 24),
      _heading(g.label('tips')),
      for (final t in g.tips) _textCard(t),
      const SizedBox(height: 16),
      Text(g.label('korean_note'), style: const TextStyle(color: AppColors.muted)),
    ];
  }

  Widget _heading(String label) => Padding(
        padding: const EdgeInsets.only(bottom: 8),
        child: Text(label, style: Theme.of(context).textTheme.titleLarge?.copyWith(fontWeight: FontWeight.w800)),
      );

  Widget _textCard(GuideText t) => Padding(
        padding: const EdgeInsets.only(bottom: 8),
        child: Card(
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(t.title, style: const TextStyle(fontWeight: FontWeight.w700)),
                const SizedBox(height: 4),
                Text(t.body),
              ],
            ),
          ),
        ),
      );

  /// 질문 하나씩 보여 주다가, 다 고르면 결과를 보여 줍니다.
  Widget _quiz(GlobalGuide g, GlobalController c) {
    final result = c.resultTheme;
    return Card(
      color: AppColors.surface,
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(g.label('quiz'), style: Theme.of(context).textTheme.titleLarge?.copyWith(fontWeight: FontWeight.w800)),
            const SizedBox(height: 4),
            Text(g.label('quiz_hint'), style: const TextStyle(color: AppColors.muted)),
            const SizedBox(height: 12),
            if (result == null) ..._question(g.quiz[c.step], c) else ..._result(g, c, result),
          ],
        ),
      ),
    );
  }

  List<Widget> _question(QuizQuestion q, GlobalController c) => [
        Text('${c.step + 1} / ${c.data!.quiz.length}', style: const TextStyle(color: AppColors.muted)),
        const SizedBox(height: 4),
        Text(q.text, style: const TextStyle(fontWeight: FontWeight.w700)),
        const SizedBox(height: 8),
        for (final o in q.options)
          Padding(
            padding: const EdgeInsets.only(bottom: 8),
            child: SizedBox(
              width: double.infinity,
              child: OutlinedButton(onPressed: () => c.answer(o.theme), child: Text(o.label)),
            ),
          ),
      ];

  List<Widget> _result(GlobalGuide g, GlobalController c, String theme) => [
        Text(g.label('result'), style: const TextStyle(color: AppColors.muted)),
        Text(g.themes[theme] ?? theme, style: Theme.of(context).textTheme.headlineSmall?.copyWith(fontWeight: FontWeight.w800, color: AppColors.primary)),
        const SizedBox(height: 8),
        for (final p in g.picks.where((p) => p.theme == theme)) _pickCard(g, p),
        TextButton(onPressed: c.retry, child: Text(g.label('retry'))),
      ];

  Widget _pickCard(GlobalGuide g, GuidePick p) {
    final spot = p.spot;
    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: Card(
        child: InkWell(
          // 서버가 DB 에서 못 찾은 곳(spot == null)은 글만 보여 주고 누르면 아무 일도 없습니다.
          onTap: spot == null ? null : () => SpotDetailScreen.open(context, spotId: spot.id, initial: spot),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              if (spot != null) SpotImage(spot: spot, height: 140),
              Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(p.name, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 16)),
                    const SizedBox(height: 4),
                    Text(p.blurb),
                    if (spot != null) ...[
                      const SizedBox(height: 8),
                      Text(g.label('detail'), style: const TextStyle(color: AppColors.secondary, fontWeight: FontWeight.w700)),
                    ],
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
