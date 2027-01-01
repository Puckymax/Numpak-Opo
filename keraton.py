"""Extend the centre south to Gading with the same OSMnx graph as Manahan."""
import json
import math
import random
import sys
from pathlib import Path
from shapely.geometry import box, LineString, Polygon
from drive_graph import surface_roads
from parcels import parcels

path = Path('assets/solo.json')
city = json.loads(path.read_text())
bounds = box(0, 770, 1210, 1800)
roads = surface_roads(sys.argv[1], bounds, (city, city['east']), tolerance=3.5)


# The central road across Alun-Alun Utara sets the local southward direction.
def at(x, z):
    a, b = 1/math.hypot(1, .3), .3/math.hypot(1, .3)
    return round(810+a*x-b*z, 1), round(795+b*x+a*z, 1)


# The drive extract stops short of the square. Model the visitor circuit
# separately and join the existing vertices at the four approaches.
loop = [(45, 469), (111, 469), (120, 479), (120, 618), (120, 665), (110, 675),
        (45, 675), (-12, 675), (-21, 665), (-21, 578), (-21, 478), (-12, 469), (45, 469)]
circuit = [at(*p) for p in loop]
circuit[9] = (623.6, 1342.9)
roads += [
    ['Alun-Alun Selatan', 7, circuit],
    ['Alun-Alun Selatan', 7, [(642.3, 1511.4), at(45, 675)]],
    ['Alun-Alun Selatan', 6, [(775.3, 1434.2), at(120, 618)]],
    ['Alun-Alun Selatan', 6, [(642.5, 1169), at(-21, 446), at(-21, 478)]],
]
roads.sort(key=lambda r: r[1])
keep = [Polygon([at(x, z) for x, z in corners]) for corners in [
    [(-55, -10), (200, -10), (195, 215), (112, 290), (-55, 290)],
    [(-38, 429), (132, 429), (132, 685), (-38, 685)],
    [(15, 675), (75, 675), (75, 733), (15, 733)],
]]
keep += [LineString(p).buffer(w/2+2) for _, w, p in roads + city['roads'] + city['east']['roads']]
lots = parcels(roads, bounds, keep, random.Random(3105))
city['keraton'] = dict(roads=roads, buildings=lots)
path.write_text(json.dumps(city, separators=(',', ':')))
print(len(roads)-4, 'OSM roads, 4 simulated roads,', len(lots), 'simulated buildings')
