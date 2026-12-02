import 'package:flutter/material.dart';

import '../app_scope.dart';
import '../i18n.dart';
import '../theme.dart';

/// 언어 버튼(한국어 · EN · 中文). 고른 언어는 검은 바탕에 흰 글자. (웹 SiteHeader 오른쪽)
/// 검은 화면(나이 확인 창) 위에서는 [onDark] 로 색을 뒤집습니다. 검은 칸이 바탕에 묻혀 고른 언어가 안 보이기 때문입니다.
class LangSwitch extends StatelessWidget {
  const LangSwitch({super.key, this.onDark = false});
  final bool onDark;

  @override
  Widget build(BuildContext context) {
    final scope = AppScope.of(context);
    final t = AppScope.dictOf(context);
    return Semantics(
      label: t.text('ui.langLabel'),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          for (final l in Lang.values)
            InkWell(
              onTap: () => scope.lang.value = l,
              child: Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 6),
                color: l == scope.lang.value ? (onDark ? Colors.white : AppColors.dark) : Colors.transparent,
                // 웹 위 메뉴와 같이 12. 이름 옆 한 줄에 들어가야 해서 가장 작은 글자(13)보다 작게 둡니다.
                child: Text(langLabel[l]!, style: TextStyle(fontSize: 12, color: _textColor(l == scope.lang.value))),
              ),
            ),
        ],
      ),
    );
  }

  Color _textColor(bool selected) {
    if (onDark) return selected ? AppColors.dark : AppColors.onDark(0.6);
    return selected ? Colors.white : AppColors.muted;
  }
}
