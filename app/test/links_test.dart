import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/widgets/links.dart';

void main() {
  test('웹 주소 · 전화 · 메일만 열고, 그 밖의 종류는 열지 않습니다', () {
    for (final ok in ['https://thesool.com/a', 'HTTP://x.kr', 'tel:0641234567', 'mailto:a@b.kr']) {
      expect(isOpenableLink(ok), isTrue, reason: ok);
    }
    for (final bad in ['javascript:alert(1)', 'file:///etc/passwd', 'intent://x#Intent;end', '', 'not a url']) {
      expect(isOpenableLink(bad), isFalse, reason: bad);
    }
  });
}
