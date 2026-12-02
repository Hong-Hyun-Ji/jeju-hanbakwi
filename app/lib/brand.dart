/// 언어와 상관없이 같은 값: 낙관 글자, 영문 이름, 연락처. (웹 brewery/src/lib/brand.ts 와 같음)
/// 화면에 보이는 문구는 언어마다 달라서 assets/dict/(ko · en · zh).json 에 있습니다.
/// 내용은 "탐라아라길 양조장 회사소개서(2026)" 를 따랐습니다.
class Brand {
  /// 앱 이름(작업 표시줄 · 최근 앱 목록). 화면 안의 이름은 글 사전의 brand.full 을 씁니다.
  static const appName = '탐라아라길 양조장';

  /// 붉은 낙관에 새기는 글자 (한글 그대로 둡니다)
  static const seal = '탐라';
  static const latin = 'TAMNA ARAGIL BREWERY';
  static const phone = '1588-9910';
  static const email = 'j92cap@naver.com';
}
