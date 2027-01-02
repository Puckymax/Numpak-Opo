"""Extend the south map to Nguter and Wonogiri after sukoharjo.py."""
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


extend('wonogiri','sukoharjo',strips,sites,(2707.1,12900),(11659.3,26981.2),approach,settlement,via=[(7450.4,20222.7)])
