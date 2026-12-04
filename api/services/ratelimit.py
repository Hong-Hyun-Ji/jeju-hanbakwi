"""한 사람이 챗봇을 너무 자주 부르지 못하게 막습니다. (무료 AI 사용량 보호)

서버 한 대의 메모리에만 세는 간단한 방식입니다. 배포 환경에서 서버가 여러 개로 나뉘면 사람당 한도가
조금 느슨해질 수 있지만, 사용량이 한꺼번에 닳는 것을 막는 데에는 충분합니다.
"""

import time
from collections import defaultdict, deque


class RateLimiter:
    def __init__(self, limit: int, window: float = 60.0, clock=time.monotonic):
        self.limit, self.window, self.clock = limit, window, clock
        self.hits: dict[str, deque] = defaultdict(deque)

    def allow(self, key: str) -> bool:
        now = self.clock()
        q = self.hits[key]
        while q and now - q[0] >= self.window:
            q.popleft()
        if len(q) >= self.limit:
            return False
        q.append(now)
        return True
