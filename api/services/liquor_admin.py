"""관리자가 전통주를 추가 · 고치기 · 지우는 일. (주소는 routers/admin.py, DB 는 repo.py)

입력을 DB 에 넣을 모양으로 다듬고(code 만들기, 빈 칸 정리), 결과를 돌려주기만 합니다.
"""

import secrets

from schemas import LiquorInput


class LiquorNotFound(Exception):
    pass


def _to_row(item: LiquorInput) -> dict:
    row = item.model_dump()
    row["code"] = (item.code or "").strip() or f"x{secrets.token_hex(3)}"  # 비우면 새로 만듦
    row["name"] = item.name.strip()
    row["brewery"] = item.brewery.strip()
    # 공백만 있는 재료 · 빈 주소는 버립니다.
    row["ingredients"] = [x.strip() for x in item.ingredients if x.strip()]
    row["source_url"] = (item.source_url or "").strip() or None
    row["image"] = (item.image or "").strip() or None
    return row


def create(repo, item: LiquorInput) -> dict:
    return repo.create_liquor(_to_row(item))


def update(repo, liquor_id: int, item: LiquorInput) -> dict:
    row = _to_row(item)
    if not (item.code or "").strip():
        # 고칠 때 code 를 비워 보내면 원래 code 를 지키려고 뺍니다.
        del row["code"]
    found = repo.update_liquor(liquor_id, row)
    if found is None:
        raise LiquorNotFound(liquor_id)
    return found


def delete(repo, liquor_id: int) -> None:
    if not repo.delete_liquor(liquor_id):
        raise LiquorNotFound(liquor_id)
