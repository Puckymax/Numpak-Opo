"""Add the Purwosari corridor to extract.py's solo.json using OSMnx GraphML.

Run python extend.py surakarta_drive.graphml (Python 3 + Shapely 2).
See README.md for the pinned OSM extract, attribution and simulated features.
"""
import json
import random
import sys
import xml.etree.ElementTree as ET
from pathlib import Path
from shapely import wkt
from shapely.geometry import box, LineString, Polygon
from shapely.strtree import STRtree

path = Path('assets/solo.json')
city = json.loads(path.read_text())
bounds = box(-2830, -1110, -1100, -210)
widths = dict(primary=14, secondary=10, tertiary=8, residential=5,
              service=4, living_street=4, unclassified=5, secondary_link=6, tertiary_link=5)
rng = random.Random(385)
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

roads, seen = [], set()
for e in graph.findall('{*}edge'):
    d = fields(e)
    h = d['highway']
    # The flat prototype uses the surface roads, not the elevated flyover.
    if h not in widths or 'bridge' in d or 'tunnel' in d:
        continue
    a, b = (nodes[e.get(k)] for k in ('source', 'target'))
    if not (-3500 < a[0] < -500 and -1700 < a[1] < 400):
        continue
    coords = [local(*p) for p in wkt.loads(d['geometry']).coords] if 'geometry' in d else [a, b]
    clipped = LineString(coords).intersection(bounds)
    for part in getattr(clipped, 'geoms', [clipped]):
        if part.length < 1:
            continue
        pts = tuple((round(x, 1), round(z, 1)) for x, z in part.simplify(.22).coords)
        if pts in seen or pts[::-1] in seen:
            continue
        seen.add(pts)
        name = d.get('name', '').replace('Jalan ', 'Jl. ').split(',')[0]
        width = widths[h]
        if 'Slamet Riyadi' in name:
            name, width = 'Jl. Slamet Riyadi', 14
            if pts[0][0] > pts[-1][0]:
                pts = pts[::-1]
            if pts[-1][0] == -1100:
                pts = (*pts[:-1], (-1100, -383.4))
        roads.append([name, width, pts])

# Simulated forecourt connected to the street and clear of the platform stairs.
roads.append(['Stasiun Purwosari', 8, [(-2605.1, -844.7), (-2605, -891),
              (-2611, -898), (-2670, -898), (-2676, -891), (-2676, -864), (-2691.3, -869.2)]])
roads.sort(key=lambda r: r[1])

# Approximate, monotone west-to-east track. The original surveyed line begins
# at the join. Keep the first 220 metres straight for the station and approach.
old = [p for p in city['rails'][0] if p[0] >= -1100]
rail = [(-2825, -956), (-2600, -956)]
for i in range(1, 41):
    t = i / 40
    def bezier(a, b, c, d):
        return round((1-t)**3*a + 3*(1-t)**2*t*b + 3*t*t*(1-t)*c + t**3*d, 1)
    rail.append((bezier(-2600, -2460, -2410, -2279.3), bezier(-956, -956, -763.5, -727)))
rail += [(-2163.6, -693.3), (-1991.4, -645.6), (-1833.3, -599.4),
         (-1542.9, -508.9), (-1288.3, -429.9), *old]
city['rails'][0] = rail

# Fictional parcels along the extracted roads, never OSM building footprints.
keep = [box(-2720, -985, -2565, -853), LineString(rail).buffer(5)]
keep += [LineString(p).buffer(14 if n == 'Jl. Slamet Riyadi' else w/2+2) for n,w,p in roads]
keep += [Polygon(p) for _,_,p in city['buildings'] if min(x for x,z in p) < -1090]
index = STRtree(keep)
lots, bins = [], {}
for name, width, points in reversed(roads):
    line = LineString(points)
    for side in [-1, 1]:
        start = 2
        while start + 7 < line.length:
            length = rng.uniform(7, 15)
            pos = start + length/2
            start += length + rng.uniform(.6, 2.4)
            x, z = line.interpolate(pos).coords[0]
            u, v = line.interpolate(pos-.5).coords[0]
            a, b = (x-u)*2, (z-v)*2
            offset = 16 if name == 'Jl. Slamet Riyadi' else width/2 + 3
            depth = rng.uniform(8, 18)
            p = [(round(x + a*d - b*s*side, 1), round(z + b*d + a*s*side, 1))
                 for d,s in [(-length/2, offset), (length/2, offset),
                             (length/2, offset+depth), (-length/2, offset+depth)]]
            lot = Polygon(p)
            if not bounds.contains(lot) or len(index.query(lot, predicate='intersects')):
                continue
            i, j = int(lot.centroid.x//32), int(lot.centroid.y//32)
            if any(lot.intersects(other) for m in range(i-1, i+2) for n in range(j-1, j+2)
                   for other in bins.get((m, n), [])):
                continue
            bins.setdefault((i, j), []).append(lot)
            lots.append([rng.choice([4, 6, 7.5, 8, 11, 14] if width>=8 else [4, 5, 7]), '', p])

city['west'] = dict(roads=roads, buildings=lots)
path.write_text(json.dumps(city, separators=(',', ':')))
print(len(roads), 'roads,', len(lots), 'simulated buildings')
