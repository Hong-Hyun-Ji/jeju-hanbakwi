import 'package:flutter/material.dart';

import '../app_scope.dart';
import '../i18n.dart';
import '../theme.dart';

/// 언어 버튼(한국어 · EN · 中文). 고른 언어는 검은 바탕에 흰 글자. (웹 SiteHeader 오른쪽)
class LangSwitch extends StatelessWidget {
  const LangSwitch({super.key});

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
                color: l == scope.lang.value ? AppColors.dark : Colors.transparent,
                child: Text(langLabel[l]!, style: TextStyle(fontSize: 12, color: l == scope.lang.value ? Colors.white : AppColors.muted)),
              ),
            ),
          const SizedBox(width: 8),
        ],
      ),
    );
  }
}
