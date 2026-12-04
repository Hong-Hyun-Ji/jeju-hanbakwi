import 'package:flutter/material.dart';

import '../app_scope.dart';
import '../brand.dart';
import '../theme.dart';
import '../widgets/lang_switch.dart';
import '../widgets/section.dart';

/// 개인정보 처리방침 화면. (웹 /privacy, PrivacyPage.tsx 를 옮김)
/// 글은 사전의 privacy.*, 철회 버튼은 챗봇과 같은 동의 기록을 지웁니다.
class PrivacyScreen extends StatefulWidget {
  const PrivacyScreen({super.key});

  @override
  State<PrivacyScreen> createState() => _PrivacyScreenState();
}

class _PrivacyScreenState extends State<PrivacyScreen> {
  String? _message;

  String _fill(String text) => text.replaceAll('{phone}', Brand.phone).replaceAll('{email}', Brand.email);

  @override
  Widget build(BuildContext context) {
    final t = AppScope.dictOf(context);
    final consent = AppScope.of(context).consent;
    return Scaffold(
      appBar: AppBar(
        titleSpacing: 0,
        leading: IconButton(
          tooltip: t.text('privacy.back'),
          icon: const Icon(Icons.arrow_back),
          onPressed: () => Navigator.of(context).pop(),
        ),
        title: Row(
          children: [
            Seal(text: Brand.seal.substring(0, 1), size: 13),
            const SizedBox(width: 10),
            Flexible(child: Text(t.text('privacy.back'), overflow: TextOverflow.ellipsis, style: const TextStyle(fontSize: 14))),
          ],
        ),
        actions: const [LangSwitch(), SizedBox(width: 8)],
      ),
      // 글이 짧아 한 번에 다 만들어도 가볍고, 화면 시험에서 아래쪽 항목도 바로 찾을 수 있습니다.
      body: SingleChildScrollView(
        padding: const EdgeInsets.fromLTRB(20, 24, 20, 40),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
          Text(t.text('privacy.title'), style: const TextStyle(fontSize: 26, fontWeight: FontWeight.w600)),
          const SizedBox(height: 6),
          Text(t.text('privacy.effective'), style: const TextStyle(fontSize: 13, color: AppColors.muted)),
          const SizedBox(height: 14),
          Container(
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(color: AppColors.mist, border: Border.all(color: AppColors.line)),
            child: Text(t.text('privacy.draftNote'), style: const TextStyle(fontSize: 13, height: 1.5)),
          ),
          for (final s in t.items('privacy.sections')) ...[
            const SizedBox(height: 24),
            Text(s['heading'] as String, style: const TextStyle(fontSize: 17, fontWeight: FontWeight.w600)),
            const SizedBox(height: 8),
            for (final item in (s['items'] as List).cast<String>())
              Padding(
                padding: const EdgeInsets.only(bottom: 6),
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text('•  ', style: TextStyle(fontSize: 14)),
                    Expanded(child: Text(_fill(item), style: const TextStyle(fontSize: 14, height: 1.55))),
                  ],
                ),
              ),
          ],
          const SizedBox(height: 28),
          const Divider(color: AppColors.line),
          const SizedBox(height: 16),
          Text(t.text('privacy.withdrawTitle'), style: const TextStyle(fontSize: 17, fontWeight: FontWeight.w600)),
          const SizedBox(height: 8),
          Text(t.text('privacy.withdrawBody'), style: const TextStyle(fontSize: 14)),
          const SizedBox(height: 12),
          Align(
            alignment: Alignment.centerLeft,
            child: OutlinedButton(
              onPressed: () async {
                final had = await consent.withdraw();
                if (!mounted) return;
                setState(() => _message = t.text(had ? 'privacy.withdrawDone' : 'privacy.withdrawNone'));
              },
              style: OutlinedButton.styleFrom(
                foregroundColor: AppColors.ink,
                side: const BorderSide(color: AppColors.dark),
                shape: const RoundedRectangleBorder(),
              ),
              child: Text(t.text('privacy.withdrawButton')),
            ),
          ),
          if (_message != null)
            Padding(
              padding: const EdgeInsets.only(top: 12),
              child: Text(_message!, style: const TextStyle(fontSize: 14, color: AppColors.red)),
            ),
          ],
        ),
      ),
    );
  }
}
