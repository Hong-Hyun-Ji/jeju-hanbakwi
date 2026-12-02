import 'dart:math' as math;

import 'package:flutter/material.dart';

import '../../app_scope.dart';
import '../../dict.dart';
import '../../i18n.dart';
import '../../theme.dart';
import '../../widgets/links.dart';

/// 제주 술 이야기: 도감 위에 놓는 "팸플릿". 장(章) 버튼을 누르면 한 장씩 넘겨 읽고,
/// 장마다 "이 술 보러 가기" 를 누르면 아래 도감이 그 종류로 바뀌며 내려갑니다.
/// 끝에는 뒤집어 보는 퀴즈 카드 세 장. (웹 SoolStory.tsx)
class SoolStory extends StatefulWidget {
  const SoolStory({super.key, required this.onExplore});

  /// 도감에서 고를 종류("전체" · "탁주" …)를 넘겨받습니다.
  final ValueChanged<String> onExplore;

  @override
  State<SoolStory> createState() => _SoolStoryState();
}

class _SoolStoryState extends State<SoolStory> {
  int _page = 0;

  @override
  Widget build(BuildContext context) {
    final t = AppScope.dictOf(context);
    final chapters = t.items('liquorStory.chapters');
    final count = chapters.length;
    final chapter = chapters[_page];
    final type = chapter.s('type');

    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        // 팸플릿 표지 글
        Text(noJoin(t.text('liquorStory.eyebrow')).toUpperCase(), textAlign: TextAlign.center, style: AppText.eyebrow),
        const SizedBox(height: 16),
        Center(child: Container(width: 40, height: 1, color: AppColors.red)),
        const SizedBox(height: 16),
        Text(
          t.text('liquorStory.title'),
          textAlign: TextAlign.center,
          style: const TextStyle(fontSize: 24, fontWeight: FontWeight.w700, height: 1.4),
        ),
        const SizedBox(height: 16),
        Text(
          t.text('liquorStory.lead'),
          textAlign: TextAlign.center,
          style: AppText.body.copyWith(color: AppColors.muted),
        ),
        const SizedBox(height: 40),

        // 팸플릿 본문: 위 장 목록(가로로 밀어 보기) · 아래 펼친 장
        Container(
          decoration: BoxDecoration(
            color: AppColors.paper,
            border: Border.all(color: AppColors.line),
            boxShadow: const [BoxShadow(color: Color(0x22000000), blurRadius: 30, offset: Offset(0, 16), spreadRadius: -18)],
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Container(
                color: AppColors.mist,
                child: SingleChildScrollView(
                  scrollDirection: Axis.horizontal,
                  child: Row(
                    children: [
                      for (var i = 0; i < count; i++)
                        _ChapterTab(
                          number: twoDigits(i + 1),
                          label: chapters[i].s('short'),
                          selected: i == _page,
                          onTap: () => setState(() => _page = i),
                        ),
                    ],
                  ),
                ),
              ),
              AnimatedSwitcher(
                duration: const Duration(milliseconds: 350),
                child: Padding(
                  key: ValueKey(_page),
                  padding: const EdgeInsets.all(24),
                  child: Stack(
                    children: [
                      // 큰 바탕 글자(장의 열쇠말) — 팸플릿 지면 느낌
                      Positioned(
                        top: 0,
                        right: 0,
                        child: ExcludeSemantics(
                          child: Text(
                            chapter.s('mark'),
                            style: const TextStyle(fontSize: 80, fontWeight: FontWeight.w700, color: AppColors.mist, height: 1),
                          ),
                        ),
                      ),
                      Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            '${t.text('liquorStory.chapterLabel').toUpperCase()} ${twoDigits(_page + 1)} / ${twoDigits(count)}',
                            style: const TextStyle(fontSize: AppText.xsSize, letterSpacing: 3, color: AppColors.red),
                          ),
                          const SizedBox(height: 12),
                          Text(chapter.s('title'), style: const TextStyle(fontSize: 22, fontWeight: FontWeight.w700, height: 1.4)),
                          const SizedBox(height: 20),
                          for (final para in chapter.ls('body'))
                            Padding(
                              padding: const EdgeInsets.only(bottom: 14),
                              child: Text(para, style: AppText.body.copyWith(color: AppColors.ink.withValues(alpha: 0.8))),
                            ),
                          // 알고 계셨나요?
                          Container(
                            width: double.infinity,
                            margin: const EdgeInsets.only(top: 12),
                            padding: const EdgeInsets.fromLTRB(16, 14, 16, 14),
                            decoration: BoxDecoration(
                              color: AppColors.mist.withValues(alpha: 0.7),
                              border: const Border(left: BorderSide(color: AppColors.red, width: 2)),
                            ),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  noJoin(t.text('liquorStory.factLabel')),
                                  style: const TextStyle(fontSize: AppText.xsSize, fontWeight: FontWeight.w700, letterSpacing: 2, color: AppColors.red),
                                ),
                                const SizedBox(height: 8),
                                Text(chapter.s('fact'), style: AppText.small.copyWith(color: AppColors.ink.withValues(alpha: 0.8))),
                              ],
                            ),
                          ),
                          const SizedBox(height: 12),
                          Wrap(
                            crossAxisAlignment: WrapCrossAlignment.center,
                            spacing: 8,
                            children: [
                              Text('${t.text('liquorStory.sourceLabel')}:', style: const TextStyle(fontSize: AppText.xsSize, color: AppColors.muted)),
                              for (final src in chapter.lm('sources')) LinkText(src.s('name'), url: src.s('url')),
                            ],
                          ),
                          const SizedBox(height: 24),
                          const Divider(),
                          const SizedBox(height: 20),
                          // 이 술 보러 가기 · 이전 장 / 다음 장
                          Wrap(
                            spacing: 8,
                            runSpacing: 12,
                            alignment: WrapAlignment.spaceBetween,
                            children: [
                              FilledButton(
                                onPressed: () => widget.onExplore(type),
                                style: const ButtonStyle(backgroundColor: WidgetStatePropertyAll(AppColors.dark)),
                                child: Text('${t.fill('liquorStory.explore', [t.text('liquor.types.$type')])} ↓'),
                              ),
                              // 영어처럼 글이 길면 휴대폰 폭에서 한 줄에 안 들어가, Row 대신 Wrap 으로 줄을 바꿉니다.
                              Wrap(
                                spacing: 8,
                                runSpacing: 8,
                                children: [
                                  OutlinedButton(
                                    onPressed: () => setState(() => _page = wrapIndex(_page, -1, count)),
                                    child: Text('← ${t.text('liquorStory.prev')}'),
                                  ),
                                  OutlinedButton(
                                    onPressed: () => setState(() => _page = wrapIndex(_page, 1, count)),
                                    child: Text('${t.text('liquorStory.next')} →'),
                                  ),
                                ],
                              ),
                            ],
                          ),
                        ],
                      ),
                    ],
                  ),
                ),
              ),
            ],
          ),
        ),

        // 퀴즈: 눌러서 뒤집는 카드 세 장
        const SizedBox(height: 56),
        Text(
          t.text('liquorStory.quizTitle'),
          textAlign: TextAlign.center,
          style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w700),
        ),
        const SizedBox(height: 8),
        Text(
          t.text('liquorStory.quizLead'),
          textAlign: TextAlign.center,
          style: const TextStyle(fontSize: 14, color: AppColors.muted),
        ),
        const SizedBox(height: 24),
        for (final (i, q) in t.items('liquorStory.quiz').indexed)
          Padding(
            padding: const EdgeInsets.only(bottom: 16),
            child: QuizCard(
              index: i,
              question: q.s('q'),
              answer: q.s('a'),
              why: q.s('why'),
              hint: t.text('liquorStory.flipHint'),
              answerLabel: t.text('liquorStory.answerLabel'),
            ),
          ),
      ],
    );
  }
}

class _ChapterTab extends StatelessWidget {
  const _ChapterTab({required this.number, required this.label, required this.selected, required this.onTap});
  final String number;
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
          padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 14),
          decoration: BoxDecoration(
            color: selected ? AppColors.paper : Colors.transparent,
            // 고른 장은 아래 붉은 띠
            border: Border(bottom: BorderSide(color: selected ? AppColors.red : Colors.transparent, width: 2)),
          ),
          child: Row(
            children: [
              Text(number, style: const TextStyle(fontSize: 16, color: AppColors.red)),
              const SizedBox(width: 10),
              Text(label, style: TextStyle(fontSize: 14, color: selected ? AppColors.ink : AppColors.muted)),
            ],
          ),
        ),
      ),
    );
  }
}

/// 눌러서 뒤집는 퀴즈 카드. 앞면은 문제, 뒷면은 답과 풀이. 다시 누르면 앞면으로.
class QuizCard extends StatefulWidget {
  const QuizCard({
    super.key,
    required this.index,
    required this.question,
    required this.answer,
    required this.why,
    required this.hint,
    required this.answerLabel,
  });
  final int index;
  final String question;
  final String answer;
  final String why;
  final String hint;
  final String answerLabel;

  @override
  State<QuizCard> createState() => _QuizCardState();
}

class _QuizCardState extends State<QuizCard> {
  bool _flipped = false;

  @override
  Widget build(BuildContext context) {
    return Semantics(
      button: true,
      toggled: _flipped,
      child: GestureDetector(
        onTap: () => setState(() => _flipped = !_flipped),
        child: TweenAnimationBuilder<double>(
          tween: Tween(end: _flipped ? 1 : 0),
          duration: const Duration(milliseconds: 600),
          builder: (context, value, _) {
            // 반쯤(90도) 돌았을 때 앞면 ↔ 뒷면을 바꿔 그립니다. 뒷면은 거울처럼 뒤집히지 않게 180도 더 돌립니다.
            final showBack = value >= 0.5;
            final angle = value * math.pi + (showBack ? math.pi : 0);
            return Transform(
              alignment: Alignment.center,
              transform: Matrix4.identity()
                ..setEntry(3, 2, 0.001)
                ..rotateY(angle),
              child: SizedBox(height: 230, width: double.infinity, child: showBack ? _back() : _front()),
            );
          },
        ),
      ),
    );
  }

  Widget _front() => Container(
    padding: const EdgeInsets.all(24),
    decoration: BoxDecoration(
      color: AppColors.paper,
      border: Border.all(color: AppColors.line),
    ),
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        Text('Q${widget.index + 1}', style: AppText.display.copyWith(color: AppColors.red)),
        Text(widget.question, style: const TextStyle(fontSize: 17, fontWeight: FontWeight.w700, height: 1.4)),
        Text('${widget.hint} ↻', style: const TextStyle(fontSize: AppText.xsSize, color: AppColors.muted)),
      ],
    ),
  );

  Widget _back() => Container(
    padding: const EdgeInsets.all(24),
    color: AppColors.dark,
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        Text(
          noJoin(widget.answerLabel),
          style: const TextStyle(fontSize: AppText.xsSize, fontWeight: FontWeight.w700, letterSpacing: 2, color: AppColors.gold),
        ),
        Text(
          widget.answer,
          style: const TextStyle(fontSize: 24, fontWeight: FontWeight.w700, color: Colors.white),
        ),
        Text(widget.why, style: AppText.small.copyWith(color: AppColors.onDark(0.75))),
      ],
    ),
  );
}
