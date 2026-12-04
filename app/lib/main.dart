import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import 'age_gate.dart';
import 'api/api_client.dart';
import 'app.dart';
import 'consent.dart';
import 'dict.dart';
import 'my_brews.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();

  // 0) 한글 글꼴을 먼저 다 불러온 뒤 화면을 그립니다.
  //    글꼴이 늦게 오면 첫 화면의 버튼 너비가 잘못 계산되어 글자가 잘립니다(웹 실행에서 발생).
  await _loadFonts();

  // 1) 세 언어의 글 사전(assets/dict/*.json)을 읽습니다.
  final dicts = await loadDicts();

  // 2) 서버 주소는 env.json 의 API_URL (lib/config.dart).
  runApp(
    BreweryApp(
      api: ApiClient(),
      dicts: dicts,
      ageStore: DeviceAgeStore(),
      myBrewsStore: DeviceMyBrewsStore(),
      consentStore: DeviceConsentStore(),
    ),
  );
}

Future<void> _loadFonts() async {
  final loader = FontLoader('Pretendard')
    ..addFont(rootBundle.load('assets/fonts/Pretendard-Regular.otf'))
    ..addFont(rootBundle.load('assets/fonts/Pretendard-Bold.otf'));
  await loader.load();
}
