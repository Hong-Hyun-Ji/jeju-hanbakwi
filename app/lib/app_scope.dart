import 'package:flutter/widgets.dart';

import 'api/api_client.dart';
import 'controllers/consent_controller.dart';
import 'controllers/my_brews_controller.dart';
import 'dict.dart';
import 'i18n.dart';

/// 화면 어디서든 서버(api) · 지금 언어 · 글 사전 · 나의 도감을 꺼내 쓰는 통로.
///
///   final t = AppScope.dictOf(context);   // 지금 언어의 글 사전
///   t.text('history.title')
///
/// 언어를 바꾸면([lang] 의 값이 바뀌면) 글 사전을 쓰는 화면이 모두 다시 그려집니다.
class AppScope extends InheritedNotifier<ValueNotifier<Lang>> {
  const AppScope({
    super.key,
    required this.api,
    required this.dicts,
    required this.myBrews,
    required this.consent,
    required ValueNotifier<Lang> lang,
    required super.child,
  }) : super(notifier: lang);

  final ApiClient api;
  final Map<Lang, Dict> dicts;

  /// 술 빚기 체험에서 담은 술 (이 휴대폰에 저장)
  final MyBrewsController myBrews;

  /// 챗봇 이용 동의 (이 휴대폰에 저장)
  final ChatConsentController consent;

  ValueNotifier<Lang> get lang => notifier!;

  static AppScope of(BuildContext context) {
    final scope = context.dependOnInheritedWidgetOfExactType<AppScope>();
    assert(scope != null, 'AppScope 가 위에 없습니다. app.dart 에서 감싸 주세요.');
    return scope!;
  }

  /// 지금 언어의 글 사전
  static Dict dictOf(BuildContext context) {
    final scope = of(context);
    return scope.dicts[scope.lang.value]!;
  }
}
