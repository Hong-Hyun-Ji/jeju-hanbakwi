import 'dart:convert';

import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:jeju_hanbakwi/api/api_client.dart';

import 'support.dart';

/// 서버와 통하는 문 — 가짜 http(MockClient)로 주소 · 응답 읽기 · 오류를 확인합니다.
void main() {
  group('liquorsUri (웹 api.test.ts 의 liquorsUrl 과 같음)', () {
    test('"전체" 면 type 을 붙이지 않습니다', () {
      final uri = liquorsUri('http://x', '전체');
      expect(uri.path, '/liquors');
      expect(uri.queryParameters, {'size': '50'});
    });
    test('종류를 고르면 type 을 붙입니다 (한글은 주소에 맞게 바뀜)', () {
      final uri = liquorsUri('http://x', '증류주');
      expect(uri.queryParameters['type'], '증류주');
      expect(uri.toString(), contains('type=%EC%A6%9D%EB%A5%98%EC%A3%BC'));
    });
    test('이어 받을 때만 cursor 를 붙입니다 (0 도 붙임)', () {
      expect(liquorsUri('http://x', '전체', cursor: 44).queryParameters['cursor'], '44');
      expect(liquorsUri('http://x', '전체', cursor: 0).queryParameters['cursor'], '0');
      expect(liquorsUri('http://x', '전체').queryParameters.containsKey('cursor'), isFalse);
      expect(liquorsUri('http://x', '전체').queryParameters.containsKey('page'), isFalse);
    });
    test('검색어는 공백을 다듬어 q 로 붙이고, 빈 검색어는 붙이지 않고, 50자로 자릅니다', () {
      expect(liquorsUri('http://x', '전체', q: '  오메기 ').queryParameters['q'], '오메기');
      expect(liquorsUri('http://x', '전체', q: '   ').queryParameters.containsKey('q'), isFalse);
      expect(liquorsUri('http://x', '전체', q: '가' * 80).queryParameters['q'], hasLength(50));
    });
  });

  test('목록을 받아 Liquor 로 바꿉니다 (한글이 깨지지 않음)', () async {
    late Uri called;
    final api = ApiClient(
      baseUrl: 'http://x',
      client: MockClient((req) async {
        called = req.url;
        final body = jsonEncode({
          'items': [liquorJson(name: '오메기술', type: '약주')],
          'total': 1,
          'size': 50,
          'next_cursor': 7,
        });
        return http.Response.bytes(utf8.encode(body), 200, headers: {'content-type': 'application/json'});
      }),
    );
    final list = await api.getLiquors('약주');
    expect(called.queryParameters['type'], '약주');
    expect(list.total, 1);
    expect(list.nextCursor, 7);
    expect(list.items.single.name, '오메기술');
  });

  test('서버가 500 으로 답하면 ApiException', () async {
    final api = ApiClient(baseUrl: 'http://x', client: MockClient((_) async => http.Response('oops', 500)));
    await expectLater(api.getLiquors('전체'), throwsA(isA<ApiException>().having((e) => e.statusCode, 'statusCode', 500)));
  });

  test('서버에 닿지 못하면(꺼짐) 상태 코드 없는 ApiException', () async {
    final api = ApiClient(baseUrl: 'http://x', client: MockClient((_) async => throw http.ClientException('refused')));
    await expectLater(api.getLiquors('전체'), throwsA(isA<ApiException>().having((e) => e.statusCode, 'statusCode', isNull)));
  });
}
