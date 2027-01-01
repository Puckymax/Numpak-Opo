"""Append Solo Balapan to assets/solo.json after sangkrah.py (Shapely 2)."""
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
bounds = box(-980, -1960, 1090, -880)
widths = dict(primary=14, secondary=10, tertiary=8, service=3.8, residential=5,
              living_street=3.6, unclassified=5, primary_link=7, secondary_link=6,
              tertiary_link=5, trunk=14, trunk_link=7)
roads, rails, platforms, streams = [], [], [], []
for key, (points, tags) in ways.items():
    kind, track = tags.get('highway'), tags.get('railway')
    if track == 'platform':
        platforms.append([tags['ref'], points])
        continue
    river = tags.get('waterway') == 'river'
    if kind not in widths and track != 'rail' and not river:
        continue
    name = tags.get('name', '').replace('Jalan ', 'Jl. ')
    if key in ('329268855', '329268856', '329268857', '329268858', '960618644') or 986635145 <= int(key) <= 986635152:
        name = 'Stasiun Solo Balapan'
    clipped = LineString(points).intersection(bounds)
    for part in getattr(clipped, 'geoms', [clipped]):
        if part.length < .25:
            continue
        # Retain every switch, junction and vertex of the original centre lines.
        pts = [[round(x, 1), round(z, 1)] for x, z in part.coords]
        if track == 'rail':
            rails.append(pts)
        elif river:
            streams.append(pts)
        else:
            roads.append([name, widths[kind], pts])
roads.sort(key=lambda r: r[1])
# Assemble in order from the south entrance. Keep the terminal end within the map.
bridge = (ways['570821027'][0][::-1] + ways['570821036'][0][-2::-1] +
          ways['570821031'][0][-2::-1])
assert 500 < LineString(bridge).length < 800 and len(bridge) >= 24
clear = [LineString(p).buffer(w/2+.25) for _, w, p in roads]
clear += [LineString(p).buffer(2) for p in rails]
clear += [LineString(p).buffer(4) for p in streams]
clear += [Polygon(ways[k][0]) for k in ('329867607', '580009717', '1306853410')]
index = STRtree(clear)
rng = random.Random(329867607)
lots = []
for key, (p, tags) in ways.items():
    if tags.get('building', 'no') in ('no', 'roof') or len(p) < 4 or p[0] != p[-1]:
        continue
    lot = Polygon(p).simplify(.42)
    if not bounds.contains(lot) or not lot.is_valid or lot.area < 12 or len(index.query(lot, predicate='intersects')):
        continue
    levels = tags.get('building:levels', '')
    height = int(levels)*3.6 if levels.isdigit() else rng.choice([3.6, 4.1, 4.6, 6.4, 7.2])
    lots.append([max(3, height), tags.get('name', ''), list(lot.exterior.coords)[:-1]])
city['north'] = dict(roads=roads, buildings=lots, rails=rails, platforms=platforms,
                     station=ways['329867607'][0], depot=ways['226825053'][0],
                     yard=ways['274295571'][0], market=ways['329268859'][0], bridge=bridge, rivers=streams)
path.write_text(json.dumps(city, separators=(',', ':')))
print({k:len(v) for k,v in city['north'].items()}, sum(LineString(p).length for p in rails))
