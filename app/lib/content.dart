// 언어와 상관없는 그림 경로와 색. (웹 brewery/src/lib/content.ts 와 같음)
// 글은 글 사전(assets/dict)에 있고, 같은 순서(번째)끼리 짝을 짓습니다.
// 사진은 assets/products/ 에 있고, 회사소개서에서 잘라 낸 것입니다(웹 brewery/public/products/ 의 복사본).
import 'package:flutter/painting.dart';

import 'theme.dart';

/// 꽃술 색: 글자 · 테두리 색과 옅은 바탕색
class FlowerTone {
  const FlowerTone(this.strong, this.soft);
  final Color strong;
  final Color soft;
}

class FlowerAsset {
  const FlowerAsset(this.id, this.tone, this.image);
  final String id;
  final FlowerTone tone;
  final String image;
}

/// 꽃술 3종 (글 사전 flowers.items 와 같은 순서 · 같은 id)
const List<FlowerAsset> flowerAssets = [
  FlowerAsset('camellia', FlowerTone(AppColors.pink, AppColors.pinkSoft), 'assets/products/camellia.jpg'),
  FlowerAsset('canola', FlowerTone(AppColors.yellow, AppColors.yellowSoft), 'assets/products/canola.jpg'),
  FlowerAsset('buckwheat', FlowerTone(AppColors.green, AppColors.greenSoft), 'assets/products/buckwheat.jpg'),
];

/// 양조 기술 (글 사전 craft.items 와 같은 순서)
const List<String> craftImages = ['assets/products/craft-nuruk.jpg', 'assets/products/craft-barley.jpg', 'assets/products/craft-onggi.jpg'];

const String overviewImage = 'assets/products/flower-trio.jpg';
const String experienceImage = 'assets/products/experience-cellar.jpg';
const String heroArt = 'assets/art/ink-jeju.svg';

/// "찾아가는 양조장" 표의 줄(글 사전 experience.rows 와 같은 순서) → 체험 프로그램 탭 번호.
/// null 이면 연결할 클래스가 없음. 클래스 → 1일 양조 클래스, 스토리지 → 오크통 스토리지, 딜리버리 → 술 도슨트 딜리버리
const List<int?> experienceToProgram = [0, 2, 3, null, null];
