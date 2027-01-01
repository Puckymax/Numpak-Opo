"""After pasar_gede.py, supply the same GraphML and optionally fresh Overpass JSON."""
import json
import math
import random
import sys
from pathlib import Path
from shapely.geometry import box, LineString, Polygon, Point
from drive_graph import surface_roads
from parcels import parcels

snapshot = Path('heritage-osm.json')
if len(sys.argv) > 2:
    data = json.loads(Path(sys.argv[2]).read_text())
    ways = {}
    for e in data['elements']:
        if e['type'] != 'way':
            continue
        pts = [[round((p['lon']-110.82)*110353, 1), round(-(p['lat']+7.57)*110600, 1)]
               for p in e['geometry']]
        if e['id'] in (*range(327001630, 327001637), 814825993, 1273238430, 583853931, 584528931, 786609122):
            ways[e['id']] = pts
        elif 'building' in e['tags'] and math.dist(pts[0], (-7200, -1660)) < 285 and pts[0] == pts[-1]:
            ways[e['id']] = pts
    if 327001636 not in ways or 814825993 not in ways:
        raise ValueError('Missing heritage geometry')
    snapshot.write_text(json.dumps(dict(source=data['osm3s'], ways=ways), separators=(',', ':'))+'\n')

osm = {int(i): p for i,p in json.loads(snapshot.read_text())['ways'].items()}
path = Path('assets/solo.json')
city = json.loads(path.read_text())
bounds = box(-7780, -1900, -2830, -720)
roads = surface_roads(sys.argv[1], bounds, (city['west'], city['manahan']), 1, divided=True)
# Exclude the flyover over the railway. Retain both Ahmad Yani carriageways.
roads = [r for r in roads if not (r[1] == 14 and not r[0] and LineString(r[2]).length > 400)]
for r in roads:
    r[0] = r[0].replace('Jenderal Achmad Yani', 'Jenderal Ahmad Yani')

# Restore the service-road junctions simplified away in the drive graph.
for i in (814825993,1273238430):
    points = osm.pop(i)
    start = Point(points[0])
    line = min((p for _,w,p in roads if w==8), key=lambda p: LineString(p).distance(start))
    j = min(range(len(line)-1),key=lambda j:LineString(line[j:j+2]).distance(start))
    if LineString(line[j:j+2]).distance(start)>1:
        raise ValueError('Service junction moved')
    if tuple(points[0]) not in line:
        line.insert(j+1,tuple(points[0]))
    roads.append(['The Heritage Palace', 6, points])
roads.sort(key=lambda r: r[1])
factory = {i: osm.pop(i)[:-1] for i in range(327001630,327001637)}
paths = [osm.pop(i) for i in (583853931,584528931,786609122)]
keep = [Polygon(factory[327001630])]
keep += [LineString(p).buffer(w/2 + 2) for _,w,p in roads]
keep += [Polygon(p) for region in ('west','manahan') for _,_,p in city[region]['buildings']
         if min(x for x,z in p) < -2790]
# Retain nearby surveyed outlines. Do not place a collider across a street
# when the game uses a wider carriageway than the original map.
from shapely.strtree import STRtree
index = STRtree(keep)
nearby = []
for i,p in osm.items():
    shape = Polygon(p)
    if not shape.is_valid or not bounds.contains(shape) or len(index.query(shape,predicate='intersects')):
        continue
    nearby.append([5 if shape.area<200 else 9, i, p[:-1]])
    keep.append(shape)
lots = parcels([r for r in roads if r[1]>=8], bounds, keep, random.Random(3107))
city['heritage'] = dict(roads=roads, buildings=lots, factory=factory, paths=paths, nearby=nearby)
path.write_text(json.dumps(city, separators=(',', ':')))
print(len(roads), 'roads,',len(nearby),'OSM neighbours,',len(lots),'simulated buildings')
