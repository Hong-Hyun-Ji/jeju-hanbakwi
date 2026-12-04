"""README 의 "자동으로 맞춰지는 구간" 을 코드에서 다시 만듭니다.

README.md 안의 이 표시 사이만 이 스크립트가 고칩니다. 표시 밖의 글은 건드리지 않습니다.

    <!-- AUTO:api -->    서버 주소 목록 (서버 코드가 스스로 만드는 /openapi.json 에서)
    <!-- AUTO:tests -->  자동 테스트 개수 (서버 pytest · 웹 vitest · 앱 flutter test 를 돌려서)

쓰는 법 (저장소 맨 위 폴더에서, 서버의 가상환경 파이썬으로):

    api/.venv/Scripts/python.exe tools/sync_readme.py            # 고치기 (테스트도 돌림, 1~2분)
    api/.venv/Scripts/python.exe tools/sync_readme.py --no-tests # 서버 주소 목록만 빠르게
    python tools/sync_readme.py --check                          # CI: 서버 주소 목록이 README 와 같은지만 확인

--check 는 파일을 바꾸지 않고, 다르면 종료 코드 1 로 끝납니다. (테스트 개수는 CI 에서 확인하지 않습니다 —
앱 테스트는 CI 에 없고, 개수는 로컬에서 돌릴 때만 갱신합니다.)
꼭 필요한 도구(npx · flutter)가 없으면 그 줄은 예전 값을 그대로 둡니다.
외부 라이브러리 없이 파이썬 기본 기능만 씁니다. (서버 코드를 불러오므로 서버 패키지는 필요)
"""

import re
import shutil
import subprocess
import sys
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
README = ROOT / "README.md"

# 서버 주소를 사람이 읽는 말로. (OpenAPI 의 tags 를 바꿔 보여 줍니다)
TAG_NOTE = {
    "운영": "서버가 켜져 있는지 확인",
    "전통주": "전통주 도감 (양조장 화면이 씀)",
    "챗봇": "챗봇 \"아라\" (양조장 화면이 씀)",
    "관광지": "수업 샘플의 관광지 (양조장 화면은 안 씀)",
}


def block(name: str, body: str) -> str:
    return f"<!-- AUTO:{name} -->\n{body.rstrip()}\n<!-- /AUTO:{name} -->"


def api_table() -> str:
    sys.path.insert(0, str(ROOT / "api"))
    import main  # 서버 코드. 환경변수나 DB 없이도 불러올 수 있습니다.

    rows = []
    for path, methods in main.app.openapi()["paths"].items():
        for method, op in methods.items():
            tag = (op.get("tags") or [""])[0]
            rows.append((tag, path, method.upper()))
    order = list(TAG_NOTE)
    rows.sort(key=lambda r: (order.index(r[0]) if r[0] in order else 99, r[1], r[2]))
    lines = ["| 방법 | 주소 | 무엇 |", "|---|---|---|"]
    for tag, path, method in rows:
        lines.append(f"| {method} | `{path}` | {TAG_NOTE.get(tag, tag)} |")
    lines.append("")
    lines.append("*(이 표는 `tools/sync_readme.py` 가 서버 코드에서 만듭니다. 요청 · 응답 모양은 [docs/api.md](docs/api.md).)*")
    return "\n".join(lines)


def run(cmd: list[str], cwd: Path) -> str | None:
    try:
        done = subprocess.run(cmd, cwd=cwd, capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=900)
    except (OSError, subprocess.TimeoutExpired) as error:
        print(f"  건너뜀({cmd[0]}): {error}")
        return None
    return done.stdout + done.stderr


def count_tests() -> dict[str, str]:
    """돌려서 개수를 읽습니다. 못 읽으면 '?' 로 두고, 호출한 쪽이 예전 값을 씁니다."""
    result: dict[str, str] = {}
    print("서버 pytest ...")
    out = run([sys.executable, "-m", "pytest", "-q"], ROOT / "api")
    m = re.search(r"(\d+) passed", out or "")
    failed = re.search(r"(\d+) failed", out or "")
    result["서버"] = m.group(1) if m and not failed else "?"
    print("웹 vitest ...")
    npx = shutil.which("npx")
    out = run([npx, "vitest", "run"], ROOT / "brewery") if npx else None
    m = re.search(r"Tests\s+(?:\d+ failed \| )?(\d+) passed", out or "")
    failed = re.search(r"(\d+) failed", out or "")
    result["웹"] = m.group(1) if m and not failed else "?"
    print("앱 flutter test ...")
    flutter = shutil.which("flutter")
    out = run([flutter, "test"], ROOT / "app") if flutter else None
    nums = re.findall(r"\+(\d+)(?::| -\d+:)", out or "")
    ok = "All tests passed" in (out or "")
    result["앱"] = nums[-1] if nums and ok else "?"
    return result


def tests_table(counts: dict[str, str], old: dict[str, str]) -> str:
    merged = {k: (v if v != "?" else old.get(k, "?")) for k, v in counts.items()}
    lines = [
        "| 어디 | 검사 | 자동 테스트 |",
        "|---|---|---|",
        f"| 서버 `api/` | `pytest` | {merged['서버']}건 |",
        f"| 웹 `brewery/` | `vitest` | {merged['웹']}건 |",
        f"| 앱 `app/` | `flutter test` | {merged['앱']}건 |",
        "",
        f"*(마지막으로 돌린 날 {date.today().isoformat()}. `tools/sync_readme.py` 가 직접 돌려서 적습니다.)*",
    ]
    return "\n".join(lines)


def read_old_counts(text: str) -> dict[str, str]:
    old = {}
    for key, label in (("서버", "서버 `api/`"), ("웹", "웹 `brewery/`"), ("앱", "앱 `app/`")):
        m = re.search(re.escape(label) + r" \| `[^`]+` \| (\d+)건", text)
        if m:
            old[key] = m.group(1)
    return old


def replace(text: str, name: str, body: str) -> str:
    pattern = re.compile(rf"<!-- AUTO:{name} -->.*?<!-- /AUTO:{name} -->", re.S)
    if not pattern.search(text):
        raise SystemExit(f"README.md 에 <!-- AUTO:{name} --> 표시가 없습니다.")
    return pattern.sub(lambda _: block(name, body), text)


def main() -> int:
    check = "--check" in sys.argv
    skip_tests = "--no-tests" in sys.argv or check
    raw = README.read_bytes().decode("utf-8")
    newline = "\r\n" if "\r\n" in raw else "\n"
    text = raw.replace("\r\n", "\n")

    new = replace(text, "api", api_table())
    if not skip_tests:
        new = replace(new, "tests", tests_table(count_tests(), read_old_counts(text)))

    if check:
        if new != text:
            print("README.md 의 서버 주소 목록이 서버 코드와 다릅니다. 저장소 맨 위에서 아래를 돌려 고친 뒤 함께 커밋하세요:")
            print("  api/.venv/Scripts/python.exe tools/sync_readme.py --no-tests")
            return 1
        print("README.md 의 서버 주소 목록이 서버 코드와 같습니다.")
        return 0

    if new == text:
        print("바뀐 것이 없습니다.")
    else:
        README.write_bytes(new.replace("\n", newline).encode("utf-8"))
        print("README.md 를 고쳤습니다.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
