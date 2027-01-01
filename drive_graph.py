"""Clip the Surakarta OSMnx surface road graph and match neighbouring extracts."""
import ast
import math
import xml.etree.ElementTree as ET
from shapely import wkt
from shapely.geometry import LineString, Point


def surface_roads(source, bounds, regions, tolerance=.5, *, divided=False):
    left, top, right, bottom = bounds.bounds
    widths = dict(primary=14, secondary=10, tertiary=8, residential=5,
                  service=4, living_street=4, unclassified=5, secondary_link=6, tertiary_link=5)
    if divided:
        widths.update(trunk=9, trunk_link=6, primary_link=6)
    root = ET.parse(source).getroot()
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
    seams = [p for region in regions for _, _, line in region['roads']
             for p in (line[0], line[-1]) if bounds.boundary.distance(Point(p)) < .01]

    def snap(x, z):
        if bounds.boundary.distance(Point(x, z)) < .01 and seams:
            p = min(seams, key=lambda q: math.dist((x, z), q))
            if math.dist((x, z), p) < tolerance:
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
        if not (left-800 < a[0] < right+800 and top-1000 < a[1] < bottom+1280):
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
    return roads
