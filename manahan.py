"""Append Manahan after balapan.py from the same OSMnx GraphML as Purwosari."""
import json
import random
import ast
import math
from parcels import parcels
import sys
import xml.etree.ElementTree as ET
from pathlib import Path
from shapely import wkt
from shapely.geometry import box, LineString, Polygon, Point

path = Path('assets/solo.json')
city = json.loads(path.read_text())
bounds = box(-2830, -2160, -980, -880).difference(box(-3000, -1110, -1100, 0))
widths = dict(primary=14, secondary=10, tertiary=8, residential=5,
              service=4, living_street=4, unclassified=5, secondary_link=6, tertiary_link=5)
rng = random.Random(3104)
root = ET.parse(sys.argv[1]).getroot()
keys = {k.get('id'): k.get('attr.name') for k in root.findall('{*}key')}
graph = root.find('{*}graph')


def fields(element):
    return {keys[v.get('key')]: v.text for v in element.findall('{*}data')}


def local(lon, lat):
    return round((float(lon)-110.82)*110353, 1), round(-(float(lat)+7.57)*110600, 1)


nodes = {}
for n in graph.findall('{*}node'):
    d = fields(n)
    nodes[n.get('id')] = local(d['x'], d['y'])

# Snap independently rounded boundary vertices to the existing road graph.
seams = [p for region in (city, city['north'], city['west']) for _, _, line in region['roads']
         for p in (line[0], line[-1]) if bounds.boundary.distance(Point(p)) < .01]


def snap(x, z):
    for p in seams:
        if math.dist((x, z), p) < .5:
            return tuple(p)
    return round(x, 1), round(z, 1)


roads, seen = [], set()
for e in graph.findall('{*}edge'):
    d = fields(e)
    h = d['highway']
    # The flat prototype uses the surface roads, not the elevated flyover.
    if h not in widths or d.get('bridge') == 'viaduct' or 'tunnel' in d:
        continue
    a, b = (nodes[e.get(k)] for k in ('source', 'target'))
    if not (-3500 < a[0] < -500 and -3200 < a[1] < 400):
        continue
    coords = [local(*p) for p in wkt.loads(d['geometry']).coords] if 'geometry' in d else [a, b]
    clipped = LineString(coords).intersection(bounds)
    for part in getattr(clipped, 'geoms', [clipped]):
        if part.length < 1:
            continue
        pts = tuple(snap(x, z) for x, z in part.simplify(.22).coords)
        if pts in seen or pts[::-1] in seen:
            continue
        seen.add(pts)
        name = d.get('name', '')
        if name.startswith('['):
            name = ast.literal_eval(name)[0]
        roads.append([name.replace('Jalan ', 'Jl. ').split(',')[0], widths[h], list(pts)])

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
