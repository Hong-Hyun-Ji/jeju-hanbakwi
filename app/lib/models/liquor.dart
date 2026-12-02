/// 제주 전통주 하나. docs/api.md 의 Liquor 모양을 그대로 옮겼습니다.
class Liquor {
  const Liquor({
    required this.id,
    required this.code,
    required this.name,
    required this.brewery,
    required this.type,
    required this.abv,
    required this.volumeMl,
    required this.ingredients,
    required this.area,
    required this.price,
    required this.tastingNote,
    required this.pairing,
    required this.image,
    required this.isSample,
    required this.source,
    required this.sourceUrl,
  });

  final int id;
  final String code;
  final String name;
  final String brewery;
  final String type; // 탁주 · 약주 · 증류주 · 과실주
  final double abv;
  final int volumeMl;
  final List<String> ingredients;
  final String area;
  final int? price; // 확인한 출처가 없으면 null
  final String tastingNote;
  final String pairing;
  final String? image; // 웹 기준 경로. 예: "/bottles/j01.svg"
  final bool isSample;
  final String source; // 사실 정보를 확인한 출처
  final String? sourceUrl;

  factory Liquor.fromJson(Map<String, dynamic> j) => Liquor(
    id: j['id'] as int,
    code: j['code'] as String? ?? '',
    name: j['name'] as String,
    brewery: j['brewery'] as String? ?? '',
    type: j['type'] as String,
    abv: (j['abv'] as num).toDouble(),
    volumeMl: (j['volume_ml'] as num?)?.toInt() ?? 0,
    ingredients: ((j['ingredients'] as List?) ?? const []).cast<String>(),
    area: j['area'] as String? ?? '',
    price: (j['price'] as num?)?.toInt(),
    tastingNote: j['tasting_note'] as String? ?? '',
    pairing: j['pairing'] as String? ?? '',
    image: j['image'] as String?,
    isSample: j['is_sample'] as bool? ?? false,
    source: j['source'] as String? ?? '',
    sourceUrl: j['source_url'] as String?,
  );

  /// 웹 경로 "/bottles/j01.svg" → 앱에 넣어 둔 "assets/bottles/j01.svg".
  /// 앱에 없는 그림(웹에만 있는 경로)이면 null 이라 화면은 빈 바탕을 그립니다.
  String? get assetImage => bottleAsset(image);
}

/// 서버 목록 응답 `{ items, total, page, size }`
class LiquorList {
  const LiquorList({required this.items, required this.total});
  final List<Liquor> items;
  final int total;

  factory LiquorList.fromJson(Map<String, dynamic> j) => LiquorList(
    items: (j['items'] as List).map((e) => Liquor.fromJson(e as Map<String, dynamic>)).toList(),
    total: (j['total'] as num?)?.toInt() ?? 0,
  );
}

/// 탭 순서. 서버(/liquors?type=)에 보내는 값이기도 해서 한국어 그대로 둡니다. 보이는 글은 글 사전에서 바꿉니다.
const List<String> liquorTypes = ['탁주', '약주', '증류주', '과실주'];

/// "전체" + 네 종류. 도감 탭에 씁니다.
const String allTypes = '전체';
const List<String> liquorFilters = [allTypes, ...liquorTypes];

/// 앱에 함께 넣은 병 그림(assets/bottles/j01.svg ~ j20.svg).
final RegExp _bottlePath = RegExp(r'^/bottles/(j\d{2})\.svg$');
const int bottleCount = 20;

String? bottleAsset(String? webPath) {
  if (webPath == null) return null;
  final m = _bottlePath.firstMatch(webPath);
  if (m == null) return null;
  final n = int.parse(m.group(1)!.substring(1));
  return n >= 1 && n <= bottleCount ? 'assets/bottles/${m.group(1)}.svg' : null;
}

/// "https://www.thesool.com/front/..." → "thesool.com". 출처 링크 옆에 짧게 보여 줄 때 씁니다.
String sourceHost(String? url) {
  if (url == null || url.isEmpty) return '';
  final uri = Uri.tryParse(url);
  if (uri == null || uri.host.isEmpty) return '';
  return uri.host.replaceFirst(RegExp(r'^www\.'), '');
}
