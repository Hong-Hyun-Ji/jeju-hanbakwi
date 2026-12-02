import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_svg/flutter_svg.dart';

import '../theme.dart';

/// 병 그림(SVG). 그림 안 라벨 글자가 웹 글꼴("Noto Serif KR")을 찾는데, 앱에는 그 글꼴이 없어
/// 크롬 실행에서 한글이 네모(□)로 보였습니다. 그래서 읽을 때 글꼴 이름만 앱에 넣은 Pretendard 로 바꿉니다.
/// (그림 파일은 웹 brewery/public/bottles 와 똑같이 둡니다)
class BottleImage extends StatelessWidget {
  const BottleImage({super.key, required this.asset, this.semanticsLabel});
  final String asset;
  final String? semanticsLabel;

  static final Map<String, Future<String>> _cache = {};

  /// 화면 없이 테스트하려고 따로 뺐습니다.
  static String useAppFont(String svg) => svg.replaceAll(RegExp(r'font-family="[^"]*"'), 'font-family="Pretendard"');

  @override
  Widget build(BuildContext context) {
    final future = _cache.putIfAbsent(asset, () => rootBundle.loadString(asset).then(useAppFont));
    return FutureBuilder<String>(
      future: future,
      builder: (context, snap) {
        if (!snap.hasData) return Container(color: AppColors.mist); // 읽는 중 · 못 읽음
        return SvgPicture.string(snap.data!, fit: BoxFit.cover, semanticsLabel: semanticsLabel);
      },
    );
  }
}
