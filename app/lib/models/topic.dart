// 기업 주제 세 가지의 서버 응답 모양(docs/api.md 의 "기업 주제" 절)과 1:1 로 맞춥니다.

import 'spot.dart';

/// 기업이 낸 주제 하나와, 그것을 푼 샘플 기능의 이름(`GET /topics`).
class Topic {
  final String id; // coast · global · local
  final String company;
  final String field;
  final String question;
  final String title;
  final String summary;

  const Topic({
    required this.id,
    required this.company,
    required this.field,
    required this.question,
    required this.title,
    required this.summary,
  });

  factory Topic.fromJson(Map<String, dynamic> json) => Topic(
        id: json['id'] as String,
        company: json['company'] as String,
        field: json['field'] as String,
        question: json['question'] as String,
        title: json['title'] as String,
        summary: json['summary'] as String,
      );
}

/// 해안 구간 하나(북쪽 해안 · 동쪽 …)와 그 구간의 곳 수.
class CoastSection {
  final String id; // north · east · south · west
  final String label;
  final int count;

  const CoastSection({required this.id, required this.label, required this.count});

  factory CoastSection.fromJson(Map<String, dynamic> json) =>
      CoastSection(id: json['id'] as String, label: json['label'] as String, count: json['count'] as int);
}

/// 해안 한 바퀴의 한 곳. 관광지([Spot])에 종류와 구간이 붙은 모양입니다.
/// 서버는 Spot 의 값을 같은 단계에 펼쳐 주므로 [Spot.fromJson] 에 그대로 넘깁니다.
class CoastSpot {
  final Spot spot;
  final String kind; // 포구 · 항 / 해변 / 해안 명소
  final String section;

  const CoastSpot({required this.spot, required this.kind, required this.section});

  factory CoastSpot.fromJson(Map<String, dynamic> json) =>
      CoastSpot(spot: Spot.fromJson(json), kind: json['kind'] as String, section: json['section'] as String);
}

/// 해안 한 바퀴(`GET /topics/coast`). items 는 북쪽에서 시작해 시계 방향입니다.
class CoastTour {
  final List<CoastSection> sections;
  final List<String> kinds;
  final List<CoastSpot> items;

  const CoastTour({required this.sections, required this.kinds, required this.items});

  factory CoastTour.fromJson(Map<String, dynamic> json) => CoastTour(
        sections: [for (final e in json['sections'] as List) CoastSection.fromJson(e as Map<String, dynamic>)],
        kinds: (json['kinds'] as List).cast<String>(),
        items: [for (final e in json['items'] as List) CoastSpot.fromJson(e as Map<String, dynamic>)],
      );
}

/// 제목 + 본문 한 쌍(hero · reasons · tips 가 함께 씁니다).
class GuideText {
  final String title;
  final String body;

  const GuideText({required this.title, required this.body});

  factory GuideText.fromJson(Map<String, dynamic> json) =>
      GuideText(title: json['title'] as String, body: json['body'] as String);
}

class GuideLang {
  final String code;
  final String label;

  const GuideLang({required this.code, required this.label});

  factory GuideLang.fromJson(Map<String, dynamic> json) =>
      GuideLang(code: json['code'] as String, label: json['label'] as String);
}

class GuidePick {
  final String theme; // 우리말 테마 이름
  final String name;
  final String blurb;
  final Spot? spot; // DB 에서 못 찾았으면 null — 화면은 글만 보여 줍니다.

  const GuidePick({required this.theme, required this.name, required this.blurb, required this.spot});

  factory GuidePick.fromJson(Map<String, dynamic> json) => GuidePick(
        theme: json['theme'] as String,
        name: json['name'] as String,
        blurb: json['blurb'] as String,
        spot: json['spot'] == null ? null : Spot.fromJson(json['spot'] as Map<String, dynamic>),
      );
}

class QuizOption {
  final String theme;
  final String label;

  const QuizOption({required this.theme, required this.label});

  factory QuizOption.fromJson(Map<String, dynamic> json) =>
      QuizOption(theme: json['theme'] as String, label: json['label'] as String);
}

class QuizQuestion {
  final String id;
  final String text;
  final List<QuizOption> options;

  const QuizQuestion({required this.id, required this.text, required this.options});

  factory QuizQuestion.fromJson(Map<String, dynamic> json) => QuizQuestion(
        id: json['id'] as String,
        text: json['text'] as String,
        options: [for (final e in json['options'] as List) QuizOption.fromJson(e as Map<String, dynamic>)],
      );
}

/// 외국인용 소개 한 벌(`GET /topics/global`). 모든 글이 [lang] 의 말로 되어 있습니다.
class GlobalGuide {
  final String lang;
  final List<GuideLang> langs;
  final Map<String, String> labels; // 화면의 제목 · 단추 글자
  final GuideText hero;
  final List<GuideText> reasons;
  final List<GuideText> tips;
  final Map<String, String> themes; // 우리말 테마 → 그 말로 된 이름
  final List<GuidePick> picks;
  final List<QuizQuestion> quiz;

  const GlobalGuide({
    required this.lang,
    required this.langs,
    required this.labels,
    required this.hero,
    required this.reasons,
    required this.tips,
    required this.themes,
    required this.picks,
    required this.quiz,
  });

  /// 라벨이 빠졌을 때 화면이 죽지 않도록 빈 글자를 돌려줍니다.
  String label(String key) => labels[key] ?? '';

  factory GlobalGuide.fromJson(Map<String, dynamic> json) => GlobalGuide(
        lang: json['lang'] as String,
        langs: [for (final e in json['langs'] as List) GuideLang.fromJson(e as Map<String, dynamic>)],
        labels: (json['labels'] as Map).cast<String, String>(),
        hero: GuideText.fromJson(json['hero'] as Map<String, dynamic>),
        reasons: [for (final e in json['reasons'] as List) GuideText.fromJson(e as Map<String, dynamic>)],
        tips: [for (final e in json['tips'] as List) GuideText.fromJson(e as Map<String, dynamic>)],
        themes: (json['themes'] as Map).cast<String, String>(),
        picks: [for (final e in json['picks'] as List) GuidePick.fromJson(e as Map<String, dynamic>)],
        quiz: [for (final e in json['quiz'] as List) QuizQuestion.fromJson(e as Map<String, dynamic>)],
      );
}

/// 전통주 도감의 술 하나.
class LocalDrink {
  final String id;
  final String name;
  final String kind;
  final String strength;
  final String story;
  final String taste;
  final List<String> pairing;

  const LocalDrink({
    required this.id,
    required this.name,
    required this.kind,
    required this.strength,
    required this.story,
    required this.taste,
    required this.pairing,
  });

  factory LocalDrink.fromJson(Map<String, dynamic> json) => LocalDrink(
        id: json['id'] as String,
        name: json['name'] as String,
        kind: json['kind'] as String,
        strength: json['strength'] as String,
        story: json['story'] as String,
        taste: json['taste'] as String,
        pairing: (json['pairing'] as List).cast<String>(),
      );
}

/// 특산품 하나. [inSeason] 은 서버가 고른 달 기준으로 계산해 줍니다.
class LocalProduct {
  final String id;
  final String name;
  final String kind;
  final String area;
  final List<int> months;
  final String note;
  final bool inSeason;

  const LocalProduct({
    required this.id,
    required this.name,
    required this.kind,
    required this.area,
    required this.months,
    required this.note,
    required this.inSeason,
  });

  factory LocalProduct.fromJson(Map<String, dynamic> json) => LocalProduct(
        id: json['id'] as String,
        name: json['name'] as String,
        kind: json['kind'] as String,
        area: json['area'] as String,
        months: (json['months'] as List).cast<int>(),
        note: json['note'] as String,
        inSeason: json['in_season'] as bool,
      );
}

class Brewery {
  final String id;
  final String name;
  final String area;
  final String town;
  final double lat;
  final double lng;
  final List<String> drinks;
  final String note;

  const Brewery({
    required this.id,
    required this.name,
    required this.area,
    required this.town,
    required this.lat,
    required this.lng,
    required this.drinks,
    required this.note,
  });

  factory Brewery.fromJson(Map<String, dynamic> json) => Brewery(
        id: json['id'] as String,
        name: json['name'] as String,
        area: json['area'] as String,
        town: json['town'] as String,
        // 서버가 정수로 줄 수도 있어서 num 으로 받습니다.
        lat: (json['lat'] as num).toDouble(),
        lng: (json['lng'] as num).toDouble(),
        drinks: (json['drinks'] as List).cast<String>(),
        note: json['note'] as String,
      );
}

/// 탐라아라길(`GET /topics/local`): 제철 특산품 · 전통주 도감 · 양조장.
class LocalGuide {
  final int month;
  final String notice; // 화면에 반드시 보여 줍니다.
  final List<LocalDrink> drinks;
  final List<LocalProduct> products; // 제철인 것이 앞에 옵니다.
  final List<Brewery> breweries;

  const LocalGuide({
    required this.month,
    required this.notice,
    required this.drinks,
    required this.products,
    required this.breweries,
  });

  factory LocalGuide.fromJson(Map<String, dynamic> json) => LocalGuide(
        month: json['month'] as int,
        notice: json['notice'] as String,
        drinks: [for (final e in json['drinks'] as List) LocalDrink.fromJson(e as Map<String, dynamic>)],
        products: [for (final e in json['products'] as List) LocalProduct.fromJson(e as Map<String, dynamic>)],
        breweries: [for (final e in json['breweries'] as List) Brewery.fromJson(e as Map<String, dynamic>)],
      );
}
