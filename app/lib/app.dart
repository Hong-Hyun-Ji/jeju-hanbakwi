import 'package:flutter/material.dart';

import 'age_gate.dart';
import 'api/api_client.dart';
import 'app_scope.dart';
import 'brand.dart';
import 'consent.dart';
import 'controllers/consent_controller.dart';
import 'controllers/my_brews_controller.dart';
import 'dict.dart';
import 'i18n.dart';
import 'my_brews.dart';
import 'screens/age_gate_screen.dart';
import 'screens/home_screen.dart';
import 'theme.dart';
import 'widgets/tap_gosori.dart';

/// 앱의 뿌리. api · 글 사전 · 기기 저장소(나이 확인, 나의 도감, 챗봇 동의)를 밖에서 받으므로 테스트에서 가짜를 넣을 수 있습니다.
class BreweryApp extends StatefulWidget {
  const BreweryApp({
    super.key,
    required this.api,
    required this.dicts,
    required this.ageStore,
    required this.myBrewsStore,
    required this.consentStore,
    this.initialLang = Lang.ko,
  });

  final ApiClient api;
  final Map<Lang, Dict> dicts;
  final AgeStore ageStore;
  final MyBrewsStore myBrewsStore;
  final ConsentStore consentStore;
  final Lang initialLang;

  @override
  State<BreweryApp> createState() => _BreweryAppState();
}

class _BreweryAppState extends State<BreweryApp> {
  late final ValueNotifier<Lang> _lang = ValueNotifier(widget.initialLang);
  late final MyBrewsController _myBrews = MyBrewsController(widget.myBrewsStore)..load();
  late final ChatConsentController _consent = ChatConsentController(widget.consentStore)..load();

  @override
  void dispose() {
    _lang.dispose();
    _myBrews.dispose();
    _consent.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return AppScope(
      api: widget.api,
      dicts: widget.dicts,
      myBrews: _myBrews,
      consent: _consent,
      lang: _lang,
      child: MaterialApp(
        title: Brand.appName,
        debugShowCheckedModeBanner: false,
        theme: buildTheme(),
        // 어느 화면이든 누른 자리에 고소리가 술을 따르는 효과 (웹의 고소리 마우스 커서를 휴대폰에 맞게)
        builder: (context, child) => TapGosori(child: child ?? const SizedBox.shrink()),
        // 처음에는 나이 확인 창. "예" 를 누르면 그 자리에 양조장 소개 화면이 나옵니다.
        home: AgeGateScreen(store: widget.ageStore, child: const HomeScreen()),
      ),
    );
  }
}
