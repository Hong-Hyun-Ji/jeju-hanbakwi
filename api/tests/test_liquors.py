"""전통주 주소. docs/api.md 의 /liquors 약속을 지키는지 확인합니다."""


def test_liquors_default_page(client):
    body = client.get("/liquors").json()
    assert body["page"] == 1 and body["size"] == 20
    assert body["total"] == 5
    first = body["items"][0]
    assert set(first) == {
        "id", "code", "name", "brewery", "type", "abv", "volume_ml", "ingredients",
        "area", "price", "tasting_note", "pairing", "image", "is_sample", "source", "source_url", "i18n",
    }
    assert first["is_sample"] is False
    assert first["source"]


def test_liquors_filter_by_type(client):
    body = client.get("/liquors", params={"type": "증류주"}).json()
    assert body["total"] == 2
    assert all(item["type"] == "증류주" for item in body["items"])


def test_liquors_paging(client):
    second = client.get("/liquors", params={"page": 2, "size": 2}).json()
    assert [x["id"] for x in second["items"]] == [3, 4]
    assert second["total"] == 5


def test_liquors_bad_query_is_rejected(client):
    assert client.get("/liquors", params={"type": "맥주"}).status_code == 422
    assert client.get("/liquors", params={"size": 51}).status_code == 422
    assert client.get("/liquors", params={"page": 0}).status_code == 422


def test_liquor_detail_and_404(client):
    assert client.get("/liquors/1").json()["name"] == "테스트 오메기술"
    missing = client.get("/liquors/9999")
    assert missing.status_code == 404
    assert "detail" in missing.json()


def test_liquor_price_can_be_unknown(client):
    # 가격을 확인한 출처가 없는 술은 price 가 null 로 나갑니다 (지어낸 값을 넣지 않음).
    assert client.get("/liquors/4").json()["price"] is None


def test_liquor_translations_are_returned(client):
    # 번역이 있는 술은 영어 · 중국어 다섯 칸이 모두 나갑니다.
    i18n = client.get("/liquors/1").json()["i18n"]
    assert set(i18n) == {"en", "zh"}
    for text in i18n.values():
        assert set(text) == {"name", "brewery", "area", "tasting_note", "pairing"}


def test_liquor_without_translation_has_null_i18n(client):
    # 번역이 없는 술은 i18n 이 null — 화면이 한국어로 대신 보여 줍니다.
    assert client.get("/liquors/2").json()["i18n"] is None
