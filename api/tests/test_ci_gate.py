# CI 가 실패하면 배포가 막히는지 시험하려고 일부러 실패시키는 테스트입니다. 바로 다음 커밋에서 지웁니다.
def test_ci_gate_should_fail():
    assert 1 == 2
