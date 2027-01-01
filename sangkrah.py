"""Append the eastern extension after extend.py. Input: OSM XML, see README.
Coordinates in metres east/south of 110.82, -7.57, same as extract.py.
"""
import json
import random
import sys
import xml.etree.ElementTree as ET
from pathlib import Path
from shapely.geometry import LineString, Polygon, box
from shapely.strtree import STRtree

path = Path('assets/solo.json')
city = json.loads(path.read_text())
root = ET.parse(sys.argv[1]).getroot()
xy = {n.get('id'): [round((float(n.get('lon'))-110.82)*110353, 1),
                    round(-(float(n.get('lat'))+7.57)*110600, 1)] for n in root.findall('node')}
ways = {w.get('id'): ([xy[n.get('ref')] for n in w.findall('nd')],
                      {v.get('k'): v.get('v') for v in w.findall('tag')}) for w in root.findall('way')}
bounds = box(1210, 230, 2110, 870)
widths = dict(primary=14, secondary=10, tertiary=8, service=3.8, residential=5,
              living_street=3.6, unclassified=5, primary_link=7)
roads = []
for key, (points, tags) in ways.items():
    kind = tags.get('highway')
    if kind not in widths:
        continue
    name = tags.get('name', '').replace('Jalan ', 'Jl. ')
    if key == '1263610360':
        name = 'Stasiun Solo Kota'
    clipped = LineString(points).intersection(bounds)
    for part in getattr(clipped, 'geoms', [clipped]):
        if part.length < 1:
            continue
        pts = [[round(x, 1), round(z, 1)] for x, z in part.simplify(.22).coords]
        roads.append([name, widths[kind], pts])
roads.sort(key=lambda r: r[1])
# Use the through track. Leave both switches as scenery. The third track
# diverges slightly farther south to clear the game's wider platform.
rail = [p for p in city['rails'][0] if p[0] <= 1210]
for key in ['120068061', '1133379807', '1133379808', '1580337370', '561172487', '1359104663']:
    for x, z in ways[key][0]:
        if x > rail[-1][0] and z < 870:
            rail.append([x, z])
assert rail[-1][0] > 2010 and [1824.6, 652.9] in rail
north = ways['329892495'][0]
south = [ways['1280425342'][0][-1], [1769, 620.9], [1846, 677.2], [1869, 690.3], [1908.8, 713.6]]
city['rails'] = [rail, north, south]
clear = [LineString(p).buffer(w/2+.45) for _, w, p in roads]
clear += [LineString(p).buffer(2.5) for p in city['rails']]
clear += [Polygon([(1784, 570), (1864, 628), (1837, 666), (1757, 608)])]
index = STRtree(clear)
rng = random.Random(329892496)
lots = []
for key, (p, tags) in ways.items():
    if 'building' not in tags or len(p) < 4 or p[0] != p[-1] or key == '329892496':
        continue
    lot = Polygon(p).simplify(.4)
    if not bounds.contains(lot) or not lot.is_valid or lot.area < 10 or len(index.query(lot, predicate='intersects')):
        continue
    levels = tags.get('building:levels', '')
    height = int(levels)*3.6 if levels.isdigit() else rng.choice([3.6, 4.1, 4.6, 6.4, 7.2])
    lots.append([max(3, height), '', list(lot.exterior.coords)[:-1]])
city['east'] = dict(roads=roads, buildings=lots, station=ways['329892496'][0])
path.write_text(json.dumps(city, separators=(',', ':')))
print(len(roads), 'roads,', len(lots), 'buildings,', rail[-1])
