"""Extend 3H along the OSM Gading–Grogol–Sukoharjo corridor (Shapely 2)."""
from corridor import extend

strips = [[-740, 1800, 1130, 4700], [-510, 4700, 1480, 7200],
          [560, 7200, 2170, 10100], [1480, 10100, 3020, 12900]]
sites = {347452848: 'parkMall', 1387119643: 'jamu', 734369580: 'garden',
         401545314: 'pasarSukoharjo', 256692372: 'satyaNegara'}

extend('sukoharjo', 'keraton', strips, sites, (531.4,1800), (2243,12416))
