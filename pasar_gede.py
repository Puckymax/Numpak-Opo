"""Extend Solo to Sudiroprajan after keraton.py, using the same OSMnx graph."""
import json
import random
import sys
from pathlib import Path
from shapely.geometry import box, LineString, Point, Polygon
from drive_graph import surface_roads
from parcels import parcels

path = Path('assets/solo.json')
city = json.loads(path.read_text())
bounds = box(1210, -880, 2110, 230)
roads = surface_roads(sys.argv[1], bounds, (city, city['east']), tolerance=2)
roads.sort(key=lambda road: road[1])

# The market block between Urip Sumoharjo and R.E. Martadinata, and the
# smaller west hall across Urip. The road graph supplies no wall outlines.
clock = Point(1235.45, -69.8)
blocks = [
    [(1245.4, -81.8), (1291.7, -146.5), (1362.9, -126.9), (1323, -29), (1246.6, -58.8)],
    [(1228.4, -84.3), (1230.7, -167.1), (1291.7, -146.5), (1245.4, -81.8)],
]
keep = [Polygon(p) for p in blocks] + [clock.buffer(32)]
# Some centre buildings straddle the old map edge.
keep += [Polygon(p) for _, _, p in city['buildings'] if max(x for x, _ in p) >= 1210]
keep += [LineString(p).buffer(w / 2 + 2) for _, w, p in roads + city['roads'] + city['east']['roads']]
lots = parcels(roads, bounds, keep, random.Random(3106))
city['pasarGede'] = dict(roads=roads, buildings=lots)
path.write_text(json.dumps(city, separators=(',', ':')))
print(len(roads), 'OSM roads,', len(lots), 'simulated buildings')
