import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';

import '../theme.dart';

/// 출처 링크 · 전화 · 메일을 바깥 앱(브라우저 · 전화 · 메일)으로 엽니다.
/// 열 수 없으면(전화 앱이 없는 크롬 등) 앱이 죽지 않고 아무 일도 일어나지 않습니다.
/// 웹 주소 · 전화 · 메일만 엽니다. javascript: 같은 다른 종류의 주소는 열지 않습니다.
bool isOpenableLink(String url) {
  final uri = Uri.tryParse(url);
  return uri != null && const {'http', 'https', 'tel', 'mailto'}.contains(uri.scheme.toLowerCase());
}

Future<void> openLink(String url) async {
  if (!isOpenableLink(url)) return;
  final uri = Uri.parse(url);
  try {
    await launchUrl(uri, mode: LaunchMode.externalApplication);
  } catch (_) {
    // 열 앱이 없으면 조용히 넘어갑니다.
  }
}

/// 밑줄 친 작은 링크 글자
class LinkText extends StatelessWidget {
  const LinkText(this.label, {super.key, required this.url, this.color, this.fontSize = 12});
  final String label;
  final String url;
  final Color? color;
  final double fontSize;

  @override
  Widget build(BuildContext context) {
    final c = color ?? AppColors.muted;
    return InkWell(
      onTap: () => openLink(url),
      child: Padding(
        padding: const EdgeInsets.symmetric(vertical: 4),
        child: Text(
          label,
          style: TextStyle(fontSize: fontSize, color: c, decoration: TextDecoration.underline, decorationColor: c),
        ),
      ),
    );
  }
}
