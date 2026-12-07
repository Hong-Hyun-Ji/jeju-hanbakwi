import 'package:flutter/material.dart';

import '../../app_scope.dart';
import '../../brew_sim.dart' show abvText;
import '../../controllers/liquors_controller.dart';
import '../../dict.dart';
import '../../i18n.dart';
import '../../models/liquor.dart';
import '../my_brews_screen.dart';
import '../../theme.dart';
import '../../widgets/bottle_image.dart';
import '../../widgets/links.dart';
import '../../widgets/section.dart';
import 'sool_story.dart';

/// 제주 술 이야기(팸플릿) → 전통주 도감: 종류 탭 → 서버(/liquors)에서 받은 카드 목록. (웹 LiquorCatalog.tsx)
/// 불러오는 중 · 결과 없음 · 오류(서버 꺼짐) 세 상태를 모두 그립니다.
/// 탭 · 안내 글은 언어를 따르지만, 술 이름 · 맛 설명은 서버 데이터가 한국어뿐이라 그대로 보여 줍니다.
class LiquorCatalog extends StatelessWidget {
  const LiquorCatalog({super.key, required this.controller, required this.listKey, required this.onExplore});

  final LiquorsController controller;

  /// 도감 머리. 팸플릿의 "○○ 보러 가기" 를 누르면 여기로 내려갑니다.
  final GlobalKey listKey;
  final ValueChanged<String> onExplore;

  @override
  Widget build(BuildContext context) {
    final t = AppScope.dictOf(context);
    return Section(
      tone: Tone.paper,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          SoolStory(onExplore: onExplore),
          const SizedBox(height: 72),
          const Divider(),
          const SizedBox(height: 72),
          Heading(key: listKey, eyebrow: t.text('liquor.eyebrow'), title: t.text('liquor.title')),
          const SizedBox(height: 20),
          Center(
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 4),
              decoration: BoxDecoration(border: Border.all(color: AppColors.red)),
              child: Text(
                t.text('liquor.badge'),
                style: const TextStyle(fontSize: AppText.xsSize, fontWeight: FontWeight.w700, color: AppColors.red),
              ),
            ),
          ),
          const SizedBox(height: 16),
          Text(
            t.text('liquor.lead'),
            textAlign: TextAlign.center,
            style: AppText.small.copyWith(color: AppColors.muted),
          ),
          // 체험에서 담은 나만의 술 모음으로 가는 길 (웹 전통주 도감의 "나의 도감 N병 →")
          ListenableBuilder(
            listenable: AppScope.of(context).myBrews,
            builder: (context, _) {
              final n = AppScope.of(context).myBrews.brews?.length ?? 0;
              return Center(
                child: TextButton(
                  onPressed: () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => const MyBrewsScreen())),
                  child: Text('${n > 0 ? t.fill('my.viewCount', [n]) : t.text('my.view')} →'),
                ),
              );
            },
          ),
          const SizedBox(height: 24),
          ListenableBuilder(listenable: controller, builder: (context, _) => _body(context, t)),
        ],
      ),
    );
  }

  Widget _body(BuildContext context, Dict t) {
    final type = controller.type;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        // 종류 탭: 고른 것만 먹색 + 붉은 밑줄. 휴대폰 폭에서는 가로로 밀어 봅니다.
        Container(
          decoration: const BoxDecoration(
            border: Border(bottom: BorderSide(color: AppColors.line)),
          ),
          child: SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            child: Row(
              children: [
                for (final f in liquorFilters)
                  _TypeTab(label: t.text('liquor.types.$f'), selected: f == type, onTap: () => controller.select(f)),
              ],
            ),
          ),
        ),
        // 검색: 이름 · 양조장 · 지역 · 맛 · 음식에서 찾습니다. (서버 /liquors?q=)
        Padding(
          padding: const EdgeInsets.only(top: 20),
          child: _SearchBox(
            label: t.text('liquor.searchLabel'),
            hint: t.text('liquor.searchPlaceholder'),
            onChanged: controller.search,
            onSubmitted: controller.submit,
          ),
        ),
        // 고른 종류의 내력. 술을 고르기 전에 "어디서 온 술인지" 를 먼저 읽게 합니다.
        Container(
          margin: const EdgeInsets.only(top: 28),
          padding: const EdgeInsets.all(20),
          color: AppColors.mist,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(t.text('liquor.stories.$type.title'), style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w700)),
              const SizedBox(height: 10),
              Text(
                t.text('liquor.stories.$type.body'),
                style: AppText.small.copyWith(color: AppColors.ink.withValues(alpha: 0.75), height: 1.9),
              ),
            ],
          ),
        ),
        const SizedBox(height: 32),
        switch (controller.status) {
          LoadStatus.loading => _Loading(text: t.text('liquor.loading')),
          LoadStatus.error => _ErrorBox(t: t, message: controller.message ?? '', onRetry: controller.retry),
          LoadStatus.ok when controller.items.isEmpty => Container(
            padding: const EdgeInsets.all(20),
            decoration: BoxDecoration(
              color: AppColors.card,
              border: Border.all(color: AppColors.line),
            ),
            child: Text(controller.q.isEmpty ? t.text('liquor.empty') : t.text('liquor.noResult').replaceAll('{q}', controller.q), style: const TextStyle(fontSize: 14, color: AppColors.muted)),
          ),
          LoadStatus.ok => _LiquorRail(
            // 종류가 바뀌면 새 목록이라 맨 앞부터 보여 줍니다.
            // (이어 받을 때는 키가 같아야 보던 자리가 유지됩니다.)
            key: ValueKey('$type:${controller.q}'),
            items: controller.items,
            total: controller.total,
            hasMore: controller.nextCursor != null,
            loadingMore: controller.loadingMore,
            onLoadMore: controller.loadMore,
            t: t,
          ),
        },
      ],
    );
  }
}

/// 도감 검색 칸을 가리키는 열쇠. (테스트에서 챗봇 입력칸과 구분하는 데도 씁니다)
const liquorSearchKey = ValueKey('liquor-search');

/// 검색 입력 칸. 입력 글자는 이 칸의 상태(TextEditingController)가 들고 있습니다.
class _SearchBox extends StatefulWidget {
  const _SearchBox({required this.label, required this.hint, required this.onChanged, required this.onSubmitted});
  final String label;
  final String hint;
  final ValueChanged<String> onChanged;
  final ValueChanged<String> onSubmitted;

  @override
  State<_SearchBox> createState() => _SearchBoxState();
}

class _SearchBoxState extends State<_SearchBox> {
  final _text = TextEditingController();

  @override
  void dispose() {
    _text.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return TextField(
      key: liquorSearchKey,
      controller: _text,
      maxLength: 50,
      textInputAction: TextInputAction.search,
      onChanged: widget.onChanged,
      onSubmitted: widget.onSubmitted,
      style: const TextStyle(fontSize: 14),
      decoration: InputDecoration(
        labelText: widget.label,
        hintText: widget.hint,
        counterText: '',
        isDense: true,
        filled: true,
        fillColor: AppColors.card,
        prefixIcon: const Icon(Icons.search, size: 20),
        border: const OutlineInputBorder(borderRadius: BorderRadius.zero, borderSide: BorderSide(color: AppColors.line)),
        enabledBorder: const OutlineInputBorder(borderRadius: BorderRadius.zero, borderSide: BorderSide(color: AppColors.line)),
        focusedBorder: const OutlineInputBorder(borderRadius: BorderRadius.zero, borderSide: BorderSide(color: AppColors.ink)),
      ),
    );
  }
}

class _TypeTab extends StatelessWidget {
  const _TypeTab({required this.label, required this.selected, required this.onTap});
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
          padding: const EdgeInsets.fromLTRB(12, 8, 12, 14),
          decoration: BoxDecoration(
            border: Border(bottom: BorderSide(color: selected ? AppColors.red : Colors.transparent, width: 2)),
          ),
          child: Text(label, style: TextStyle(fontSize: 16, color: selected ? AppColors.ink : AppColors.muted)),
        ),
      ),
    );
  }
}

/// 카드가 많아 세로로 길어지지 않도록 한 줄로 두고 옆으로 넘겨 봅니다. 앞 · 뒤 버튼과 진행 막대.
class _LiquorRail extends StatefulWidget {
  const _LiquorRail({super.key, required this.items, required this.total, required this.hasMore, required this.loadingMore, required this.onLoadMore, required this.t});
  final List<Liquor> items;
  final int total;
  final bool hasMore;
  final bool loadingMore;
  final VoidCallback onLoadMore;
  final Dict t;

  @override
  State<_LiquorRail> createState() => _LiquorRailState();
}

class _LiquorRailState extends State<_LiquorRail> {
  final _scroll = ScrollController();

  @override
  void initState() {
    super.initState();
    _scroll.addListener(() => setState(() {}));
    // 첫 그림이 그려진 뒤에야 목록 길이를 알 수 있어, 그때 한 번만 더 그립니다(버튼 켜기 · 끄기).
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) setState(() {});
    });
  }

  @override
  void didUpdateWidget(_LiquorRail old) {
    super.didUpdateWidget(old);
    // 이어 받아 목록이 길어지면 새 길이에 맞춰 버튼 · 막대를 다시 계산합니다.
    if (old.items.length != widget.items.length) {
      WidgetsBinding.instance.addPostFrameCallback((_) {
        if (mounted) setState(() {});
      });
    }
  }

  @override
  void dispose() {
    _scroll.dispose();
    super.dispose();
  }

  bool get _ready => _scroll.hasClients && _scroll.position.hasContentDimensions;
  bool get _atStart => !_ready || _scroll.offset <= 4;
  bool get _atEnd => !_ready || _scroll.offset >= _scroll.position.maxScrollExtent - 4;

  double get _progress {
    if (!_ready || _scroll.position.maxScrollExtent <= 0) return 1;
    return (_scroll.offset / _scroll.position.maxScrollExtent).clamp(0, 1);
  }

  void _page(int dir) {
    if (!_ready) return;
    final target = (_scroll.offset + dir * _scroll.position.viewportDimension * 0.8).clamp(0.0, _scroll.position.maxScrollExtent);
    _scroll.animateTo(target, duration: const Duration(milliseconds: 350), curve: Curves.easeOut);
  }

  @override
  Widget build(BuildContext context) {
    final t = widget.t;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Row(
          children: [
            Expanded(
              child: Text(t.fill('liquor.count', [widget.total]), style: const TextStyle(fontSize: 14, color: AppColors.muted)),
            ),
            _RailButton(label: t.text('liquor.prev'), icon: Icons.arrow_back, onTap: _atStart ? null : () => _page(-1)),
            const SizedBox(width: 8),
            _RailButton(label: t.text('liquor.next'), icon: Icons.arrow_forward, onTap: _atEnd ? null : () => _page(1)),
          ],
        ),
        const SizedBox(height: 20),
        SingleChildScrollView(
          controller: _scroll,
          scrollDirection: Axis.horizontal,
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              for (final liquor in widget.items)
                Padding(
                  padding: const EdgeInsets.only(right: 20),
                  // 휴대폰에서 1.3장쯤 보이게 해 "옆에 더 있다" 는 걸 알 수 있게 합니다.
                  child: SizedBox(
                    width: 250,
                    child: LiquorCard(liquor: liquor, t: t),
                  ),
                ),
            ],
          ),
        ),
        const SizedBox(height: 20),
        // 얼마나 넘겼는지 보여 주는 가는 막대
        LayoutBuilder(
          builder: (context, c) => Stack(
            children: [
              Container(height: 1, color: AppColors.line),
              AnimatedContainer(
                duration: const Duration(milliseconds: 200),
                height: 1,
                width: c.maxWidth * _progress.clamp(0.08, 1.0),
                color: AppColors.red,
              ),
            ],
          ),
        ),
        // 커서 방식: 서버가 "더 있다"(next_cursor)고 한 때만 보여 줍니다.
        if (widget.hasMore)
          Padding(
            padding: const EdgeInsets.only(top: 20),
            child: Center(
              child: OutlinedButton(
                onPressed: widget.loadingMore ? null : widget.onLoadMore,
                style: OutlinedButton.styleFrom(
                  foregroundColor: AppColors.ink,
                  side: const BorderSide(color: AppColors.ink),
                  shape: const RoundedRectangleBorder(),
                ),
                child: Text(widget.loadingMore ? t.text('liquor.loadingMore') : t.text('liquor.loadMore')),
              ),
            ),
          ),
      ],
    );
  }
}

class _RailButton extends StatelessWidget {
  const _RailButton({required this.label, required this.icon, required this.onTap});
  final String label;
  final IconData icon;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    final enabled = onTap != null;
    return Tooltip(
      message: label,
      child: InkWell(
        onTap: onTap,
        child: Container(
          width: 40,
          height: 40,
          decoration: BoxDecoration(border: Border.all(color: enabled ? AppColors.ink.withValues(alpha: 0.7) : AppColors.line)),
          child: Icon(icon, size: 18, color: enabled ? AppColors.ink : AppColors.line, semanticLabel: label),
        ),
      ),
    );
  }
}

/// 술 카드: 병 그림 · 종류 · 도수 · 이름 · 양조장 · 맛 · 어울리는 음식 · 가격 · 출처
class LiquorCard extends StatelessWidget {
  const LiquorCard({super.key, required this.liquor, required this.t});
  final Liquor liquor;
  final Dict t;

  @override
  Widget build(BuildContext context) {
    final image = liquor.assetImage;
    final text = liquor.textFor(t.lang);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        AspectRatio(
          aspectRatio: 4 / 5,
          child: image == null
              ? Container(color: AppColors.mist)
              : BottleImage(asset: image, semanticsLabel: '${text.name} ${t.text('liquor.imageAlt')}'),
        ),
        const SizedBox(height: 16),
        Container(
          padding: const EdgeInsets.only(bottom: 10),
          decoration: const BoxDecoration(
            border: Border(bottom: BorderSide(color: AppColors.line)),
          ),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.end,
            children: [
              Expanded(
                child: Text(
                  // 사전에 없는 새 종류가 서버에서 와도 죽지 않게, 그때는 받은 글을 그대로 씁니다.
                  liquorTypes.contains(liquor.type) ? t.text('liquor.types.${liquor.type}') : liquor.type,
                  style: const TextStyle(fontSize: 13, color: AppColors.muted),
                ),
              ),
              Text('${abvText(liquor.abv)}°', style: const TextStyle(fontSize: 24, color: AppColors.red)),
            ],
          ),
        ),
        const SizedBox(height: 10),
        Text(text.name, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w700)),
        // 번역된 이름 아래에 한국어 이름을 함께 — 가게나 병에서 한글로 찾을 수 있게
        if (text.name != liquor.name) Text(liquor.name, style: const TextStyle(fontSize: AppText.xsSize, color: AppColors.muted)),
        const SizedBox(height: 4),
        Text('${text.brewery}$dot${text.area}$dot${liquor.volumeMl}ml', style: const TextStyle(fontSize: AppText.xsSize, color: AppColors.muted)),
        const SizedBox(height: 10),
        Text(keepAll(text.tastingNote), style: AppText.small.copyWith(color: AppColors.ink.withValues(alpha: 0.8))),
        const SizedBox(height: 10),
        Text('${t.text('liquor.pairing')}: ${text.pairing}', style: const TextStyle(fontSize: AppText.xsSize, color: AppColors.muted)),
        // 가격은 확인한 출처가 있을 때만 보여 줍니다(조사 때의 참고 가격).
        if (liquor.price != null) ...[
          const SizedBox(height: 6),
          Text.rich(
            TextSpan(
              children: [
                TextSpan(text: formatPrice(liquor.price!, t.lang), style: const TextStyle(fontSize: 14)),
                TextSpan(
                  text: ' ${t.text('liquor.priceNote')}',
                  style: const TextStyle(fontSize: AppText.xsSize, color: AppColors.muted),
                ),
              ],
            ),
          ),
        ],
        if (liquor.sourceUrl != null && liquor.sourceUrl!.isNotEmpty)
          Row(
            children: [
              Text('${t.text('liquor.source')}: ', style: const TextStyle(fontSize: AppText.xsSize, color: AppColors.muted)),
              Flexible(child: LinkText(liquor.source.isNotEmpty ? liquor.source : sourceHost(liquor.sourceUrl), url: liquor.sourceUrl!)),
            ],
          ),
      ],
    );
  }
}

class _Loading extends StatelessWidget {
  const _Loading({required this.text});
  final String text;

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(text, style: const TextStyle(fontSize: 14, color: AppColors.muted)),
        const SizedBox(height: 16),
        // 실제 카드처럼 한 줄로 회색 상자를 둡니다.
        SizedBox(
          height: 240,
          child: ClipRect(
            child: OverflowBox(
              alignment: Alignment.centerLeft,
              maxWidth: double.infinity,
              child: Row(
                children: [
                  for (var i = 0; i < 3; i++)
                    Container(width: 192, height: 240, margin: const EdgeInsets.only(right: 20), color: AppColors.mist),
                ],
              ),
            ),
          ),
        ),
      ],
    );
  }
}

class _ErrorBox extends StatelessWidget {
  const _ErrorBox({required this.t, required this.message, required this.onRetry});
  final Dict t;
  final String message;
  final VoidCallback onRetry;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: AppColors.card,
        border: Border.all(color: AppColors.line),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(t.text('liquor.errorTitle'), style: const TextStyle(fontWeight: FontWeight.w700)),
          const SizedBox(height: 8),
          Text(t.text('liquor.errorHelp'), style: const TextStyle(fontSize: 14, color: AppColors.muted)),
          const SizedBox(height: 4),
          Text('($message)', style: const TextStyle(fontSize: AppText.xsSize, color: AppColors.muted)),
          const SizedBox(height: 16),
          FilledButton(
            onPressed: onRetry,
            style: const ButtonStyle(backgroundColor: WidgetStatePropertyAll(AppColors.dark)),
            child: Text(t.text('liquor.retry')),
          ),
        ],
      ),
    );
  }
}
