"""Build connected OSM corridors from Overpass or a local snapshot (Shapely 2)."""
import gzip
import heapq
import json
import math
import random
import sys
from pathlib import Path

from shapely import union_all
from shapely.geometry import LineString, Point, Polygon, box
from shapely.strtree import STRtree

from parcels import parcels

widths = dict(primary=14, secondary=10, primary_link=6, secondary_link=6, tertiary=8,
              tertiary_link=5, residential=5, living_street=4, service=4, unclassified=5)


def route(graph, start, end):
    """Follow connected OSM vertices, respecting signed one-way carriageways."""
    previous = {start: None}
    dist, queue = {start:0}, [(0,start)]
    while queue:
        cost, p = heapq.heappop(queue)
        if cost != dist[p]:
            continue
        if p == end:
            points = []
            while p:
                points.append(p)
                p = previous[p]
            return points[::-1]
        for q in sorted(graph.get(p,())):
            d = cost + math.dist(p,q)
            if d < dist.get(q, math.inf):
                dist[q], previous[q] = d,p
                heapq.heappush(queue,(d,q))
    raise ValueError(('Closest reachable vertex', min(dist,key=lambda p:math.dist(p,end))))


def extend(name_key, previous, strips, sites, start, end, approach=None, select_lot=None, via=(), decorate=None):
    snapshot = Path(name_key + '-osm.json.gz')
    path = Path('assets/solo.json')
    city = json.loads(path.read_text())
    boundary = strips[0][1]
    # Merge before clipping so internal seams retain OSM intersections.
    area = union_all([box(*b) for b in strips])

    def extract(raw):
        if raw.get('remark'):
            raise ValueError(raw['remark'])
        rows = []
        for e in raw['elements']:
            t = e.get('tags', {})
            if e['type'] != 'way' or t.get('access') in ('private', 'no') and 'highway' in t:
                continue
            if not (e['id'] in sites or t.get('highway') in widths or 'building' in t or
                    t.get('leisure') in ('park', 'pitch') or 'landuse' in t or t.get('waterway') == 'river'):
                continue
            points = [[round((p['lon']-110.82)*110353, 1), round(-(p['lat']+7.57)*110600, 1)]
                      for p in e['geometry']]
            if not area.intersects(LineString(points)):
                continue
            keys = ['highway','building','building:levels','landuse','leisure','waterway','oneway','bridge']
            if e['id'] in sites or 'highway' in t:
                keys.append('name')
            rows.append([e['id'], {k:t[k] for k in keys if k in t}, points])
        if not sites.keys() <= {r[0] for r in rows}:
            raise ValueError('Missing OSM landmarks')
        return dict(source=raw['osm3s'], rows=rows)


    data = extract(json.loads(Path(sys.argv[1]).read_text())) if len(sys.argv)>1 else json.loads(gzip.decompress(snapshot.read_bytes()))
    seams = [q for _,_,line in city[previous]['roads'] for q in (line[0],line[-1]) if q[1]==boundary]


    def clipped(p):
        geometry = LineString(p).intersection(area)
        for part in getattr(geometry,'geoms',[geometry]):
            if part.length < .3:
                continue
            line = []
            for x,z in part.coords:
                q = [round(x,1),round(z,1)]
                if z == boundary:
                    q = next((v for v in seams if abs(v[0]-x)<.6),q)
                if not line or q != line[-1]:
                    line.append(q)
            if len(line)>1:
                yield line


    places, roads, green, rivers, bridges, graph = {}, [], [], [], [], {}
    for i,t,p in data['rows']:
        if i in sites:
            places[sites[i]] = p[:-1]
            continue
        if t.get('waterway') == 'river':
            rivers.extend(clipped(p))
        if ('landuse' in t or 'leisure' in t) and p[0]==p[-1] and area.contains(Polygon(p)):
            green.append(p[:-1])
        h = t.get('highway')
        if h not in widths:
            continue
        name = t.get('name','').replace('Jalan ','Jl. ')
        one = t.get('oneway') in ('yes','1','-1')
        w = 8 if one and h in ('primary','secondary') else widths[h]
        for line in clipped(p):
            roads.append([name,w,line])
            if t.get('bridge') == 'yes' and w>=8:
                bridges.append([w,line])
            if w < 6:
                continue
            if t.get('oneway') == '-1':
                line.reverse()
            for a,b in zip(line,line[1:]):
                graph.setdefault(tuple(a),set()).add(tuple(b))
                if not one:
                    graph.setdefault(tuple(b),set()).add(tuple(a))
    roads.sort(key=lambda r:r[1])


    spine = [start]
    for target in (*via,end):
        spine.extend(route(graph,spine[-1],target)[1:])
    if approach:
        spine = approach(city[previous], start)[:-1] + spine
    print('Route',len(spine), LineString(spine).length, 'bridges',len(bridges))
    keep = [Polygon(p) for p in [*places.values(),*green]]
    keep += [LineString(p).buffer(5) for p in rivers]
    keep += [LineString(p).buffer(w/2+.9) for _,w,p in roads]
    index = STRtree(keep)
    nearby = []
    for i,t,p in data['rows']:
        if i in sites or 'building' not in t or len(p)<4 or p[0]!=p[-1]:
            continue
        shape = Polygon(p)
        if not shape.is_valid or not area.contains(shape) or len(index.query(shape,predicate='intersects')):
            continue
        levels = t.get('building:levels','')
        height = int(levels)*3.5 if levels.isdigit() and int(levels)>0 else (
            14 if shape.area>900 else 7 if shape.area>175 else 3.7+(i%5)*.32)
        nearby.append([round(height,1),i,p[:-1]])
        keep.append(shape)
    lots = parcels([r for r in roads if r[1]>=8],area,keep,random.Random(309))
    if select_lot:
        lots = [lot for lot in lots if select_lot(*lot[2][0])]
    # Fit trees into gaps beside the route without planting inside buildings,
    # intersections, or across a bridge. No extra RNG calls in older districts.
    index = STRtree(keep + [Polygon(p) for _,_,p in lots])
    route_line = LineString(spine)
    trees = []
    rng = random.Random(310)
    for pos in range(18, int(route_line.length), 14):
        x,z = route_line.interpolate(pos).coords[0]
        u,v = route_line.interpolate(pos-1).coords[0]
        for side in (-1,1):
            for offset in (6,7.2,9,12,18):
                a,b = round(x+(v-z)*side*offset,1),round(z+(x-u)*side*offset,1)
                disk = Point(a,b).buffer(.8)
                if area.contains(disk) and not len(index.query(disk,predicate='intersects')):
                    if all(math.hypot(i-a,j-b)>7 for i,j,_ in trees[-8:]):
                        trees.append([a,b,rng.randrange(6,12)])
                    break
    city[name_key] = dict(roads=roads, buildings=lots, nearby=nearby, sites=places, green=green,
                            rivers=rivers, bridges=bridges, trees=trees, spine=spine)
    if decorate:
        decorate(city[name_key],index)
    print({k:len(v) for k,v in city[name_key].items()})
    if len(sys.argv)>1:
        snapshot.write_bytes(gzip.compress(json.dumps(data,separators=(',',':')).encode(),mtime=0))
    path.write_text(json.dumps(city,separators=(',',':')))
