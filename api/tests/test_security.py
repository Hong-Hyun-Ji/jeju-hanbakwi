"""보안 점검(OWASP)에서 고친 것들을 지키는 테스트."""

import pytest
from pydantic import ValidationError

from schemas import LiquorInput

BASE = {"name": "술", "brewery": "양조장", "type": "탁주", "abv": 6, "volume_ml": 500}


@pytest.mark.parametrize("url", ["javascript:alert(1)", "data:text/html,x", "ftp://x.kr", "//evil.kr"])
def test_source_url_rejects_non_web_addresses(url):
    with pytest.raises(ValidationError):
        LiquorInput(**BASE, source_url=url)


@pytest.mark.parametrize("url", ["https://thesool.com/a", "HTTP://x.kr", "", None])
def test_source_url_accepts_web_address_or_empty(url):
    assert LiquorInput(**BASE, source_url=url).source_url == (url or None)


@pytest.mark.parametrize("image", ["javascript:alert(1)", "//evil.kr/a.svg", "data:image/svg+xml,x", "bottles/a.svg"])
def test_image_rejects_unsafe_paths(image):
    with pytest.raises(ValidationError):
        LiquorInput(**BASE, image=image)


@pytest.mark.parametrize("image", ["/bottles/j08.svg", "https://x.kr/a.png", "", None])
def test_image_accepts_site_path_or_web_address(image):
    assert LiquorInput(**BASE, image=image).image == (image or None)


def test_docs_and_localhost_cors_are_closed_in_production(monkeypatch):
    import importlib

    import config
    import main

    monkeypatch.setattr(config.settings, "is_production", True)
    reloaded = importlib.reload(main)
    try:
        assert reloaded.app.docs_url is None and reloaded.app.openapi_url is None
        cors = next(m for m in reloaded.app.user_middleware if m.cls.__name__ == "CORSMiddleware")
        assert cors.kwargs["allow_origin_regex"] is None
    finally:
        monkeypatch.setattr(config.settings, "is_production", False)
        importlib.reload(main)
