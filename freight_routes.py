"""Generate the 4H freight paths from assets/solo.json (© OSM contributors, ODbL).
Keep only shared road vertices and prefer wider roads for the simulated fleet.
Run from the repository root with Python 3. No network or third-party packages.
"""

from collections import defaultdict
import heapq
import json
import math
from pathlib import Path

data = json.loads(Path("assets/solo.json").read_text())
graph = defaultdict(dict)
for region in ("", "kartasura", "heritage", "west", "keraton", "sukoharjo", "wonogiri"):
    for name, width, points in (data[region] if region else data)["roads"]:
        if width < 7:
            continue
        for a, b in zip(map(tuple, points), map(tuple, points[1:])):
            if a != b:
                graph[a][b] = graph[b][a] = math.dist(a, b) * (1 + 10 / width)


def path(start, end):
    a, b = (min(graph, key=lambda p: math.dist(p, u)) for u in (start, end))
    queue = [(0, a, None)]
    seen = {}
    while queue:
        cost, point, parent = heapq.heappop(queue)
        if point in seen:
            continue
        seen[point] = parent
        if point == b:
            break
        for other, distance in graph[point].items():
            if other not in seen:
                heapq.heappush(queue, (cost + distance, other, point))
    points = []
    while b:
        points.append(b)
        b = seen[b]
    return points[::-1]


paths = [path((-9550, -1900), (-2767, -1110)), path((220, 1610), (11345, 27197))]
Path("src/freight-paths.json").write_text(json.dumps(paths, separators=(",", ":")) + "\n")
