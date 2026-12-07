"""전통주 주소. docs/api.md 의 /liquors 약속을 지키는지 확인합니다."""


def test_liquors_default_page(client):
    body = client.get("/liquors").json()
    assert body["size"] == 20 and body["next_cursor"] is None and "page" not in body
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


def test_liquors_cursor_walks_every_item_once(client):
    seen, cursor = [], None
    for _ in range(10):
        params = {"size": 2, **({"cursor": cursor} if cursor is not None else {})}
        body = client.get("/liquors", params=params).json()
        seen += [x["id"] for x in body["items"]]
        assert body["total"] == 5  # 커서와 상관없이 전체 개수
        cursor = body["next_cursor"]
        if cursor is None:
            break
    assert seen == [1, 2, 3, 4, 5]


def test_liquors_cursor_values(client):
    first = client.get("/liquors", params={"size": 2}).json()
    assert [x["id"] for x in first["items"]] == [1, 2] and first["next_cursor"] == 2
    second = client.get("/liquors", params={"size": 2, "cursor": 2}).json()
    assert [x["id"] for x in second["items"]] == [3, 4] and second["next_cursor"] == 4
    last = client.get("/liquors", params={"size": 2, "cursor": 4}).json()
    assert [x["id"] for x in last["items"]] == [5] and last["next_cursor"] is None
    exact = client.get("/liquors", params={"size": 5}).json()  # 딱 맞게 끝나면 다음 커서 없음
    assert len(exact["items"]) == 5 and exact["next_cursor"] is None
    assert client.get("/liquors", params={"cursor": 99}).json()["items"] == []


def test_liquors_cursor_with_search_and_type(client):
    body = client.get("/liquors", params={"q": "테스트", "type": "증류주", "size": 1}).json()
    assert body["total"] == 2 and len(body["items"]) == 1 and body["next_cursor"] == body["items"][0]["id"]
    rest = client.get("/liquors", params={"q": "테스트", "type": "증류주", "size": 1, "cursor": body["next_cursor"]}).json()
    assert len(rest["items"]) == 1 and rest["next_cursor"] is None


def test_liquors_cursor_is_stable_when_items_are_deleted(client, repo):
    # 쪽 번호 방식이면 앞이 지워질 때 하나를 건너뜁니다. 커서는 건너뛰지도 겹치지도 않습니다.
    first = client.get("/liquors", params={"size": 2}).json()
    repo.delete_liquor(1)
    second = client.get("/liquors", params={"size": 2, "cursor": first["next_cursor"]}).json()
    assert [x["id"] for x in second["items"]] == [3, 4]


def test_liquors_bad_query_is_rejected(client):
    assert client.get("/liquors", params={"type": "맥주"}).status_code == 422
    assert client.get("/liquors", params={"size": 51}).status_code == 422
    assert client.get("/liquors", params={"cursor": -1}).status_code == 422
    assert client.get("/liquors", params={"cursor": "abc"}).status_code == 422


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
