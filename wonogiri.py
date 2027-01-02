"""Extend the south map to Nguter and Wonogiri after sukoharjo.py."""
from shapely.geometry import LineString, Point, box
from corridor import extend, route

strips = [
    [1900,12900,4100,14300], [3150,14300,5350,16100],
    [4100,16100,6500,18100], [5100,18100,7540,19800],
    [6360,19800,8390,22400], [6800,22400,9490,24000],
    [7750,24000,10400,25300], [9180,25300,12600,26330],
    [10000,26330,13000,28000],
]
sites = {427941215:'nguter', 255401749:'terminalGiri', 628072043:'concourse',
         904713192:'pasarWonogiri', 255401731:'giriKrida'}


def approach(south, seam):
    # The eastbound spur of Veteran and the clockwise roundabout in the
    # previous extract run in vertex order. Only undivided Veteran is reversed.
    graph = {}
    for name,w,line in south['roads']:
        if w<8 or not any(2200<x<2750 and z>=12415 for x,z in line):
            continue
        for a,b in zip(line,line[1:]):
            graph.setdefault(tuple(a),set()).add(tuple(b))
            if name == 'Jl. Veteran' and w == 10:
                graph.setdefault(tuple(b),set()).add(tuple(a))
    return route(graph,tuple(south['spine'][-1]),seam)


def settlement(x,z):
    # Leave open stretches between settlements along the rural highway.
    return z>25300 or 18750<z<19500 or (z+0.22*x)%670 < 148


def floodplain(district, obstacles):
    """Approximate banks along the mapped river at the main 133 m crossing."""
    river = min(district['rivers'], key=lambda p: LineString(p).distance(Point(7447,20147)))
    line = LineString(river)
    # Clip the two buffered rings into small tiles for the renderer's culling grid.
    water = line.buffer(35,quad_segs=6)
    bank = line.buffer(39,quad_segs=6)
    district['banks'] = []
    district['fields'] = []
    for x in range(7050,7850,80):
        for z in range(19750,20550,80):
            cell = box(x,z,x+80,z+80)
            for level,shape in enumerate((bank,water)):
                piece = cell.intersection(shape)
                for part in getattr(piece,'geoms',[piece]):
                    if part.area>.1:
                        coords = [[round(u,2),round(v,2)] for u,v in part.exterior.coords[:-1]]
                        district['banks'].append([level,coords])
            for j in range(4):
                field=box(x+1,z+j*20+1,x+79,z+j*20+19)
                if not field.intersects(bank) and not len(obstacles.query(field,predicate='intersects')):
                    district['fields'].append([x+40,z+j*20+10])
    district['trees'] = [p for p in district['trees'] if not bank.contains(Point(*p[:2]))]
    for i in range(0,int(line.length),12):
        for offset in (-42,42):
            x,z = line.interpolate(i).coords[0]
            a,b = line.interpolate(i+1).coords[0]
            q = Point(x+(b-z)*offset,z+(x-a)*offset)
            if q.distance(Point(7447,20147))>330 or abs(q.x-7447)<24 or water.contains(q):
                continue
            if not len(obstacles.query(q.buffer(3),predicate='intersects')):
                district['trees'].append([round(q.x,1),round(q.y,1),7+i%9])


extend('wonogiri','sukoharjo',strips,sites,(2707.1,12900),(11659.3,26981.2),approach,settlement,via=[(7450.4,20222.7)],decorate=floodplain)
