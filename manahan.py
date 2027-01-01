"""Append Manahan after balapan.py from the same OSMnx GraphML as Purwosari."""
import json
import random
import math
from parcels import parcels
import sys
from pathlib import Path
from drive_graph import surface_roads
from shapely.geometry import box, LineString, Polygon

path = Path('assets/solo.json')
city = json.loads(path.read_text())
bounds = box(-2830, -2160, -980, -880).difference(box(-3000, -1110, -1100, 0))
rng = random.Random(3104)
roads = surface_roads(sys.argv[1], bounds, (city, city['north'], city['west']))

# The drive graph omits the sports complex. Join a playable service loop to
# existing vertices on Adi Sucipto and Menteri Supeno, both on the stadium side.
def at(x, z):
    a, b = math.cos(.557), math.sin(.557)
    return round(-1525+a*x-b*z, 1), round(-1584+b*x+a*z, 1)


loop = [(0, 154), (36, 154), (84, 154), (121, 112), (121, -103), (80, -140), (0, -140),
        (-80, -140), (-121, -103), (-121, 112), (-84, 154), (0, 154)]
roads += [
    ['Stadion Manahan', 8, [at(*p) for p in loop]],
    ['Stadion Manahan', 8, [(-1581.7, -1407.5), at(42, 162), at(36, 154)]],
    ['Stadion Manahan', 8, [(-1497.3, -1764.1), at(-72, -152), at(-80, -140)]],
]
roads.sort(key=lambda r: r[1])

# Leave the grounds, practice field and park open, including space for trees.
keep = [Polygon([at(-293, -145), at(160, -155), at(205, 160), at(-293, 170)])]
keep += [LineString(p).buffer(w/2+2) for _, w, p in roads]
lots = parcels(roads, bounds, keep, rng)
city['manahan'] = dict(roads=roads, buildings=lots)
path.write_text(json.dumps(city, separators=(',', ':')))
print(len(roads), 'roads including three simulated accesses,', len(lots), 'simulated buildings')
