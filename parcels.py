"""Deterministic rectangular shop and house lots beside simulated streets."""
from shapely.geometry import LineString, Polygon
from shapely.strtree import STRtree


def parcels(roads, bounds, keep, rng):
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
    return lots
