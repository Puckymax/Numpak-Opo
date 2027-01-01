"""Add the Kartasura Overpass extract after heritage.py (Shapely 2)."""
import gzip
import json
import math
import random
import sys
from pathlib import Path

from shapely.geometry import LineString, Point, Polygon, box
from shapely.strtree import STRtree

from parcels import parcels

snapshot = Path('kartasura-osm.json.gz')
city_file = Path('assets/solo.json')
city = json.loads(city_file.read_text())
bounds = box(-10380, -3250, -7400, -660)
sites = {326477942: 'walls', 326477949: 'market', 326494227: 'terminal',
         3337125716: 'monument', 11552906247: 'junction', 9781225844: 'bazaar', 12556248794: 'stop'}
widths = dict(trunk=9, trunk_link=6, secondary=10, tertiary=8, residential=5,
              living_street=4, service=4, unclassified=5)


def local(p):
    return [round((p['lon']-110.82)*110353, 1), round(-(p['lat']+7.57)*110600, 1)]


def extract(raw):
    if raw.get('remark'):
        raise ValueError(raw['remark'])
    rows = []
    for e in raw['elements']:
        t = e.get('tags', {})
        if not (e['id'] in sites or t.get('highway') in (*widths, 'traffic_signals')
                or 'building' in t or t.get('landuse') in ('farmland', 'grass', 'cemetery')
                or t.get('leisure') in ('park', 'pitch') or t.get('waterway') == 'river'):
            continue
        pts = [local(p) for p in e.get('geometry', [e])]
        keys = ['building', 'landuse', 'leisure', 'waterway', 'highway', 'access', 'junction', 'building:levels']
        if 'highway' in t:
            keys.append('name')
        rows.append([e['id'], {k: t[k] for k in keys if k in t}, pts])
    if not sites.keys() <= {r[0] for r in rows}:
        raise ValueError('Missing Kartasura landmarks')
    return dict(source=raw['osm3s'], rows=rows)


if len(sys.argv) > 1:
    data = extract(json.loads(Path(sys.argv[1]).read_text()))
else:
    data = json.loads(gzip.decompress(snapshot.read_bytes()))

rows = data['rows']
places = {sites[i]: p[:-1] if p[0] == p[-1] and len(p) > 1 else p for i,t,p in rows if i in sites}
heritage = city['heritage']
old = [LineString(p) for _,_,p in heritage['roads'] if min(x for x,z in p) < -7300]
old_index = STRtree(old)
roads, signals, river, green = [], [], [], []
for i,t,p in rows:
    h = t.get('highway')
    if h == 'traffic_signals' and len(p) == 1 and bounds.contains(Point(p[0])):
        signals.append(p[0])
    if t.get('waterway') == 'river':
        stream = LineString(p).intersection(bounds)
        river.extend([[[round(x,1),round(z,1)] for x,z in part.coords]
                      for part in getattr(stream, 'geoms', [stream]) if part.length>1])
    if (t.get('landuse') in ('farmland','grass','cemetery') or t.get('leisure') in ('park','pitch')) and p[0]==p[-1]:
        if bounds.contains(Polygon(p)):
            green.append(p[:-1])
    if h not in widths or len(p)<2 or t.get('access') in ('private', 'no'):
        continue
    # The old GraphML ends before the west boundary. Join both carriageways
    # at their last shared OSM nodes, retaining the intervening side streets.
    if i == 329248415:
        p = p[p.index([-7450.2,-1379.3]):]
    if i == 1598887149:
        p = p[:p.index([-7482.6,-1406.2])+1]
    name = t.get('name','').replace('Jalan ', 'Jl. ')
    if t.get('junction') == 'roundabout':
        name = 'Bundaran Kartasura'
    clipped = LineString(p).intersection(bounds)
    for part in getattr(clipped, 'geoms', [clipped]):
        if part.length < 1:
            continue
        line = []
        for x,z in part.coords:
            v = [round(x,1),round(z,1)]
            if not line or line[-1]!=v:
                line.append(v)
        # Do not duplicate streets in the narrow overlap at Gembongan.
        run = [line[0]]
        for a,b in zip(line,line[1:]):
            m = Point((a[0]+b[0])/2,(a[1]+b[1])/2)
            if m.x > -7610 and old[old_index.nearest(m)].distance(m) < .55:
                if len(run)>1:
                    roads.append([name,widths[h],run])
                run = [b]
            else:
                run.append(b)
        if len(run)>1:
            roads.append([name,widths[h],run])

roads.sort(key=lambda r:r[1])
# Retire only inferred parcels that occupy the new carriageways.
extensions = [LineString(p).buffer(w/2+.55) for _,w,p in roads if w>=8 and max(x for x,z in p)>-7650]
heritage['buildings'] = [r for r in heritage['buildings'] if min(x for x,z in r[2])>-7350 or
                         not any(poly.intersects(Polygon(r[2])) for poly in extensions)]
keep = [Polygon(places[k]) for k in ('market','walls','terminal')]
keep.append(Point(-9191.1,-2169.2).buffer(9))  # central island
keep += [Polygon(p) for p in green]
keep += [LineString(p).buffer(4) for p in river]
keep += [LineString(p).buffer(w/2+.55) for _,w,p in roads+heritage['roads'] if min(x for x,z in p)<-7320]
keep += [Polygon(p) for _,_,p in heritage['nearby']+heritage['buildings'] if min(x for x,z in p)<-7320]
index = STRtree(keep)
buildings = []
for i,t,p in rows:
    if i in sites or 'building' not in t or len(p)<4 or p[0]!=p[-1]:
        continue
    shape = Polygon(p)
    if not shape.is_valid or not bounds.contains(shape) or len(index.query(shape,predicate='intersects')):
        continue
    levels = t.get('building:levels','')
    h = int(levels)*3.5 if levels.isdigit() and int(levels)>0 else (
        9 if shape.area>400 else 6.6 if shape.area>175 else 3.6+(i%5)*.28)
    buildings.append([round(h,1),i,p[:-1]])
    keep.append(shape)

lots = parcels([r for r in roads if r[1]>=8],bounds,keep,random.Random(308))
city['kartasura'] = dict(roads=roads, nearby=buildings, buildings=lots, sites=places,
                         signals=signals, river=river, green=green)
print({k:len(v) for k,v in city['kartasura'].items()})
if len(sys.argv)>1:
    snapshot.write_bytes(gzip.compress(json.dumps(data,separators=(',', ':')).encode(),mtime=0))
city_file.write_text(json.dumps(city,separators=(',', ':')))
