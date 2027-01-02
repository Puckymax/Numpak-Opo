"""Tahap 3K. Rebuild after wonogiri.py with Shapely 2, using the two Overpass snapshots."""
import gzip
import json
import random
from pathlib import Path
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union
from shapely.strtree import STRtree


def load(source):
    with gzip.open(source + '-osm.json.gz') as f:
        response = json.load(f)
    assert 'remark' not in response
    return response['elements']


def xy(p):
    return [round((p['lon']-110.82)*110353, 1), round(-(p['lat']+7.57)*110600, 1)]


def coords(line):
    return [[round(x, 1), round(z, 1)] for x, z in line.coords]


city = json.loads(Path('assets/solo.json').read_text())
elements = load('batara')
ways = {e['id']: e for e in elements if e['type'] == 'way'}
# Follow main-line node IDs, not nearest coordinates (sidings share both ends).
start = city['rails'][0][-1]
node = ways[1359104663]['nodes'][[xy(p) for p in ways[1359104663]['geometry']].index(start)]
route = [start]
bridges, ids, visited = [], [], {node}
while True:
    candidates = []
    for key, w in ways.items():
        t = w['tags']
        if t.get('railway') != 'rail' or t.get('service') or key in ids or node not in w['nodes']:
            continue
        i = w['nodes'].index(node)
        assert i in (0, len(w['nodes'])-1) or not ids
        step = -1 if i == len(w['nodes'])-1 else 1
        candidates.append((key, w['nodes'][i::step], list(map(xy, w['geometry'][i::step]))))
    if not candidates:
        break
    assert len(candidates) == 1, candidates
    key, nodes, path = candidates[0]
    assert route[-1] == path[0] and not visited.intersection(nodes[1:])
    visited.update(nodes)
    ids.append(key)
    route.extend(path[1:])
    node = nodes[-1]
    if 'bridge' in ways[key]['tags']:
        bridges.append(path)
assert route[-1] == [11172.0, 27480.1]
rail = LineString(route)
stations = []
for name, key in [('Sukoharjo',419697691), ('Pasarnguter',427941213), ('Wonogiri',1093766832)]:
    outline = list(map(xy, ways[key]['geometry']))
    centre = Polygon(outline).centroid
    at = rail.project(centre)
    assert centre.distance(rail) < 25
    assert rail.interpolate(at-30).distance(rail.interpolate(at+30)) > 59.99
    stations.append(dict(name=name, outline=outline, distance=round(at, 2)))
# Include only new streets within the uncovered rail corridor. Existing roads have priority.
widths = dict(primary=10,secondary=8,tertiary=7,residential=5,service=4,
              unclassified=5,track=3,living_street=4,footway=2,path=2)
districts = ['sukoharjo','wonogiri']
old = [r for k in districts for r in city[k]['roads']]
zone = rail.buffer(210).intersection(box(1200,870,4200,7950)).difference(unary_union([
    box(0,1800,1130,4700), box(0,4700,1480,7200),box(0,7200,2170,10100)]))
roads, houses, nodes = [], [], {}
for way in load('batara-roads'):
    path = list(map(xy, way['geometry']))
    t = way['tags']
    if 'building' in t:
        if len(path)>=4 and path[0]==path[-1] and zone.contains(Polygon(path)):
            houses.append((way['id'], Polygon(path)))
        continue
    kind = t.get('highway')
    if not kind:
        continue
    w = widths.get(kind, 4)
    for i, key in enumerate(way['nodes']):
        if key in visited:
            x,z = path[max(0,i-1)]
            u,v = path[min(i+1,len(path)-1)]
            length = ((u-x)**2+(v-z)**2)**.5
            if length and (key not in nodes or nodes[key][0]<w):
                nodes[key] = [w,round((u-x)/length,5),round((v-z)/length,5), path]
    if kind not in widths:
        continue
    line = LineString(path).intersection(zone)
    for part in getattr(line,'geoms',[line]):
        if part.length>1:
            roads.append([t.get('name','').replace('Jalan ','Jl. '),w,coords(part.simplify(.2))])
gates = []
for e in elements:
    if e['type']!='node' or e['id'] not in visited or e['tags'].get('railway')!='level_crossing':
        continue
    x,z = xy(e)
    if e['id'] not in nodes:
        print('No connecting street', e['id'])
        continue
    w, a, b, path = nodes[e['id']]
    gates.append([x,z,w,a,b])
    point = Point(x,z)
    if not any(LineString(p).distance(point)<.4 for _,_,p in old+roads):
        part = LineString(path).intersection(point.buffer(85))
        for seg in getattr(part,'geoms',[part]):
            if seg.length>1:
                roads.append(['',w,coords(seg)])
gates.sort(key=lambda p:rail.project(Point(p[:2])))
# Cut only intersecting scenery at runtime. The original district datasets stay reproducible.
areas = [rail.interpolate(s['distance']).buffer(38) for s in stations]
clear = unary_union([rail.buffer(4), *areas, *[Point(x,z).buffer(10) for x,z,*_ in gates]])
exclude = {}
for district in districts:
    exclude[district] = {}
    for name in ['buildings','nearby','trees']:
        remove = []
        for i, item in enumerate(city[district][name]):
            geom = Point(item[:2]) if name == 'trees' else Polygon(item[2])
            if clear.intersects(geom):
                remove.append(i)
        exclude[district][name] = remove
obstacles = [clear] + [LineString(p).buffer(w/2+1) for _,w,p in old+roads]
index = STRtree(obstacles)
rng = random.Random(1359104663)
nearby = []
for key, poly in houses:
    if not poly.is_valid or poly.area < 14 or len(index.query(poly,predicate='intersects')):
        continue
    nearby.append([rng.choice([3.6,4.5,6.5]),key,coords(poly.simplify(.45).exterior)[:-1]])
bounds = []
for z in range(850,27480,400):
    part = rail.intersection(box(-1000,z,13000,z+400))
    if not part.is_empty:
        bounds.append([int(part.bounds[0])-215,z-30,int(part.bounds[2])+215,z+430])
data = dict(bounds=bounds,route=route, ways=ids, bridges=bridges, stations=stations, gates=gates,
            roads=roads, nearby=nearby, exclude=exclude)
print({k:len(v) for k,v in data.items()},rail.length, stations)
Path('src/batara-data.json').write_text(json.dumps(data,separators=(',',':'))+'\n')
