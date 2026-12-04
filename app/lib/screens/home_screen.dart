import 'package:flutter/material.dart';

import '../app_scope.dart';
import '../brand.dart';
import '../controllers/liquors_controller.dart';
import '../i18n.dart';
import '../theme.dart';
import '../widgets/lang_switch.dart';
import '../widgets/chat_bot.dart';
import '../widgets/section.dart';
import 'brew_screen.dart';
import 'sections/company_sections.dart';
import 'sections/flower_showcase.dart';
import 'sections/intro_sections.dart';
import 'sections/liquor_catalog.dart';
import 'sections/process_section.dart';
import 'sections/program_section.dart';
import 'sections/visit_sections.dart';

/// 한 화면 소개. (웹 HomePage.tsx 와 같은 순서: 넓게 → 좁게 → 와 보기)
///   표지
///   [제주 술을 알리다]   제주 술의 역사 → 제주 술 이야기 · 퀴즈 · 전통주 도감
///   [탐라아라길 소개]    양조장 이야기 → 이름 → 꽃술(제품) → 기술
///   [와서 해 보기]       술 빚는 법 → 찾아가는 양조장 → 체험 프로그램
///   [회사 정보 · 문의]   회사(사명 · 개요 · 사업 영역 · 연혁, 짧게) → 문의
///
/// 위 막대: 낙관 + 이름, 언어 버튼. 그 아래 구역 이동 메뉴(가로로 밀어 보기). 지금 보는 구역은 먹색 글자 + 붉은 점.
class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  final _scroll = ScrollController();
  final _bodyKey = GlobalKey(debugLabel: 'body');

  // 구역 id → 그 구역 위젯의 열쇠. 메뉴를 누르면 이 열쇠의 자리로 스크롤합니다.
  // id 는 글 사전의 nav 와 같습니다(웹의 #history 같은 주소 대신 씀).
  final Map<String, GlobalKey> _keys = {
    for (final id in [
      'top',
      'history',
      'liquors',
      'story',
      'flowers',
      'process',
      'experience',
      'program',
      'company',
      'partner',
    ])
      id: GlobalKey(debugLabel: id),
  };
  final _liquorListKey = GlobalKey(debugLabel: 'liquor-list');
  final _programIndex = ValueNotifier<int>(0);
  final _active = ValueNotifier<String>('top');

  LiquorsController? _liquors;

  @override
  void initState() {
    super.initState();
    _scroll.addListener(_updateActive);
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    // 서버(api)는 AppScope 에서 꺼내므로 initState 가 아닌 여기서 한 번만 만듭니다.
    _liquors ??= LiquorsController(api: AppScope.of(context).api)..load();
  }

  @override
  void dispose() {
    _scroll.dispose();
    _liquors?.dispose();
    _programIndex.dispose();
    _active.dispose();
    super.dispose();
  }

  /// 본문(위 막대 아래) 맨 위에 걸린 마지막 구역을 "지금 보는 구역" 으로 삼습니다.
  /// 기준을 화면 맨 위가 아니라 본문 맨 위로 잡아야, 메뉴를 눌러 내려간 구역(본문 맨 위에 딱 붙음)에 바로 점이 붙습니다.
  void _updateActive() {
    final body = _bodyKey.currentContext?.findRenderObject() as RenderBox?;
    if (body == null) return;
    final topY = body.localToGlobal(Offset.zero).dy + 8;
    var current = 'top';
    for (final entry in _keys.entries) {
      final box = entry.value.currentContext?.findRenderObject() as RenderBox?;
      if (box == null || !box.attached) continue;
      if (box.localToGlobal(Offset.zero).dy <= topY) current = entry.key;
    }
    // 맨 끝 구역(문의)은 짧아서 본문 맨 위까지 올라오지 못합니다. 끝까지 내렸으면 마지막 구역으로 칩니다.
    final pos = _scroll.position;
    if (pos.hasContentDimensions && pos.pixels >= pos.maxScrollExtent - 1) current = _keys.keys.last;
    _active.value = current;
  }

  Future<void> _goTo(GlobalKey key) async {
    final ctx = key.currentContext;
    if (ctx == null) return;
    await Scrollable.ensureVisible(ctx, duration: const Duration(milliseconds: 500), curve: Curves.easeInOut);
  }

  /// 제주 술 이야기의 "○○ 보러 가기": 도감 종류를 바꾸고 도감 머리로 내려갑니다.
  void _explore(String type) {
    _liquors?.select(type);
    _goTo(_liquorListKey);
  }

  /// 찾아가는 양조장의 "클래스 보기": 그 클래스를 열고 체험 프로그램으로 내려갑니다.
  void _openProgram(int index) {
    _programIndex.value = index;
    _goTo(_keys['program']!);
  }

  Future<void> _openBrew() async {
    final goCatalog = await Navigator.of(context).push<bool>(MaterialPageRoute(builder: (_) => const BrewScreen()));
    // 체험 결과의 "전통주 도감에서 보기" 를 누르고 돌아왔으면 도감으로 내려갑니다.
    if (goCatalog == true && mounted) _goTo(_liquorListKey);
  }

  Widget _keyed(String id, Widget child) => KeyedSubtree(key: _keys[id], child: child);

  @override
  Widget build(BuildContext context) {
    final t = AppScope.dictOf(context);
    return Scaffold(
      floatingActionButton: const ChatBotButton(),
      appBar: AppBar(
        titleSpacing: 16,
        title: InkWell(
          onTap: () => _scroll.animateTo(0, duration: const Duration(milliseconds: 500), curve: Curves.easeInOut),
          child: Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              Seal(text: Brand.seal.substring(0, 1), size: 13),
              const SizedBox(width: 10),
              Flexible(
                child: Text(
                  noJoin(t.text('brand.full')),
                  overflow: TextOverflow.ellipsis,
                  style: const TextStyle(fontSize: 16, letterSpacing: 2),
                ),
              ),
            ],
          ),
        ),
        actions: const [LangSwitch(), SizedBox(width: 8)],
        bottom: PreferredSize(
          preferredSize: const Size.fromHeight(44),
          child: _NavBar(active: _active, onTap: (id) => _goTo(_keys[id]!)),
        ),
      ),
      body: SingleChildScrollView(
        key: _bodyKey,
        controller: _scroll,
        child: Column(
          children: [
            _keyed('top', HeroSection(onHistory: () => _goTo(_keys['history']!), onProgram: () => _goTo(_keys['program']!))),

            _keyed('history', const HistorySection()),
            _keyed('liquors', LiquorCatalog(controller: _liquors!, listKey: _liquorListKey, onExplore: _explore)),

            _keyed('story', const StorySection()),
            const NameSection(),
            _keyed('flowers', const FlowerShowcase()),
            const CraftSection(),

            _keyed('process', ProcessSection(onBrew: _openBrew)),
            _keyed('experience', ExperienceSection(onProgram: _openProgram)),
            _keyed('program', ProgramSection(selected: _programIndex)),

            _keyed('company', const CompanySection()),
            _keyed('partner', const PartnerSection()),
          ],
        ),
      ),
    );
  }
}

/// 구역 이동 메뉴. 가는 글씨로 조용하게 두고, 지금 보는 구역만 먹색 글자와 붉은 점으로 표시합니다.
class _NavBar extends StatelessWidget {
  const _NavBar({required this.active, required this.onTap});
  final ValueNotifier<String> active;
  final ValueChanged<String> onTap;

  @override
  Widget build(BuildContext context) {
    final t = AppScope.dictOf(context);
    return Container(
      height: 44,
      decoration: const BoxDecoration(
        border: Border(top: BorderSide(color: AppColors.line)),
      ),
      child: ValueListenableBuilder<String>(
        valueListenable: active,
        builder: (context, current, _) => ListView(
          scrollDirection: Axis.horizontal,
          padding: const EdgeInsets.symmetric(horizontal: 8),
          children: [
            for (final n in t.items('nav'))
              Semantics(
                label: t.text('ui.navLabel'),
                selected: n['id'] == current,
                child: InkWell(
                  onTap: () => onTap(n['id'] as String),
                  child: Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 10),
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Text(
                          n['label'] as String,
                          style: TextStyle(fontSize: 14, color: n['id'] == current ? AppColors.ink : AppColors.muted),
                        ),
                        const SizedBox(height: 4),
                        Container(
                          width: 4,
                          height: 4,
                          decoration: BoxDecoration(shape: BoxShape.circle, color: n['id'] == current ? AppColors.red : Colors.transparent),
                        ),
                      ],
                    ),
                  ),
                ),
              ),
          ],
        ),
      ),
    );
  }
}
