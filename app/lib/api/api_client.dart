// 서버와 통하는 유일한 문: 화면과 컨트롤러는 http 를 직접 부르지 않고 여기 메서드만 씁니다.
// 주소와 응답 모양은 docs/api.md 의 "/liquors" 를 따릅니다. (웹 brewery/src/lib/api.ts 와 같은 주소)

import 'dart:convert';

import 'package:http/http.dart' as http;

import '../config.dart';
import '../models/liquor.dart';

/// 서버가 돌려준 오류(또는 서버에 닿지 못한 상황)를 메시지로 담습니다.
class ApiException implements Exception {
  final String message;
  final int? statusCode; // 서버에 닿지 못했으면 null

  const ApiException(this.message, {this.statusCode});

  @override
  String toString() => message;
}

/// 고른 종류에 맞는 주소를 만듭니다. "전체" 면 type 을 붙이지 않습니다. (화면 없이 테스트하려고 따로 뺌)
Uri liquorsUri(String baseUrl, String type) {
  final query = <String, String>{'size': '50', if (type != allTypes) 'type': type};
  return Uri.parse('$baseUrl/liquors').replace(queryParameters: query);
}

/// 서버(FastAPI)와 통하는 **유일한 문**.
/// [client] 를 밖에서 넣을 수 있게 해 두면 테스트에서 가짜 서버를 꽂을 수 있습니다.
class ApiClient {
  ApiClient({http.Client? client, String? baseUrl}) : _client = client ?? http.Client(), baseUrl = baseUrl ?? Config.apiUrl;

  final http.Client _client;
  final String baseUrl;

  /// 제주 전통주 목록. [type] 은 "전체" · "탁주" · "약주" · "증류주" · "과실주".
  Future<LiquorList> getLiquors(String type) async {
    final json = await _get(liquorsUri(baseUrl, type));
    return LiquorList.fromJson(json as Map<String, dynamic>);
  }

  Future<dynamic> _get(Uri uri) async {
    final http.Response response;
    try {
      response = await _client.get(uri, headers: {'Accept': 'application/json'}).timeout(const Duration(seconds: 30));
    } catch (_) {
      // 서버가 꺼져 있거나 주소가 틀린 경우. 앱이 죽지 않고 안내 문구를 보여 주게 합니다.
      throw const ApiException('서버에 연결할 수 없습니다.');
    }
    // 한글이 깨지지 않도록 바이트를 직접 UTF-8 로 풉니다.
    final text = utf8.decode(response.bodyBytes);
    if (response.statusCode >= 200 && response.statusCode < 300) {
      return jsonDecode(text);
    }
    throw ApiException('서버가 ${response.statusCode} 로 답했습니다.', statusCode: response.statusCode);
  }

  void close() => _client.close();
}
