/// 화면 언어: 한국어 · 영어 · 중국어 간체. (웹 brewery/src/lib/i18n.ts 와 같음)
/// 웹은 주소(/, /en, /zh)로 언어를 나누고, 앱은 위 막대의 언어 버튼으로 바꿉니다.
enum Lang { ko, en, zh }

/// 언어 버튼에 쓰는 이름. 그 나라 사람이 알아보도록 각 언어로 적습니다.
const Map<Lang, String> langLabel = {Lang.ko: '한국어', Lang.en: 'EN', Lang.zh: '中文'};

/// 18000 → "18,000원" / "₩18,000" / "18,000韩元"
String formatPrice(int won, [Lang lang = Lang.ko]) {
  final n = _withCommas(won);
  switch (lang) {
    case Lang.en:
      return '₩$n';
    case Lang.zh:
      return '$n韩元';
    case Lang.ko:
      return '$n원';
  }
}

/// 1, 2 → "01", "02". 카드 머리글 번호에 씁니다.
String twoDigits(int n) => n.toString().padLeft(2, '0');

/// 현재 번호에서 step 만큼 움직인 번호. 끝에서 넘어가면 처음으로 돌아갑니다. (이전 장 · 다음 장)
int wrapIndex(int current, int step, int length) {
  if (length <= 0) return 0;
  return ((current + step) % length + length) % length;
}

String _withCommas(int value) {
  final digits = value.abs().toString();
  final buf = StringBuffer(value < 0 ? '-' : '');
  for (var i = 0; i < digits.length; i++) {
    if (i > 0 && (digits.length - i) % 3 == 0) buf.write(',');
    buf.write(digits[i]);
  }
  return buf.toString();
}

/// 한글 낱말 중간에서 줄이 바뀌지 않게 합니다(웹의 word-break: keep-all).
/// Flutter 는 한글을 글자마다 끊을 수 있다고 보아 "그래/서" 처럼 나뉩니다.
/// 한글 글자 사이에 보이지 않는 "끊지 마" 표시(U+2060)를 넣어, 띄어쓰기에서만 줄이 바뀌게 합니다.
/// 중국어는 띄어쓰기가 없어 글자 사이에서 끊는 게 맞으므로 한글에만 씁니다.
String keepAll(String text) => text.replaceAllMapped(_hangulPair, (m) => '${m[1]}\u2060');

final RegExp _hangulPair = RegExp(r'([\uAC00-\uD7A3])(?=[\uAC00-\uD7A3])', unicode: true);

/// 낱말 사이 가운뎃점 구분자. 점 앞을 줄바꿈 없는 공백(U+00A0)으로 두어, 줄이 "· 원료는…" 처럼 점으로 시작하지 않게 합니다.
/// (웹 brewery/src/lib/dict/glue.ts 의 DOT 와 같음)
const dot = '\u00A0· ';

/// 글 안의 " · " 를 [dot] 으로 바꿉니다. 글 사전은 읽을 때 한 번에 바꾸므로 화면 코드에서는 [dot] 만 쓰면 됩니다.
String glueDots(String text) => text.replaceAll(' · ', dot);

/// [keepAll] 이 넣은 표시를 뺍니다. 자간(letterSpacing)을 넓힌 글은 표시에도 자간이 붙어 틈이 두 배가 되므로,
/// 그런 짧은 글(머리글 · 회사 이름 · 링크)에만 씁니다. 짧아서 줄이 바뀔 일이 거의 없습니다.
String noJoin(String text) => text.replaceAll('\u2060', '');
