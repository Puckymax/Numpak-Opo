"""Extract public geography only, in meters east and south of 110.82 E, 7.57 S.
Usage: python extract.py solo.osm (download URL and license in README).
"""
import xml.etree.ElementTree as ET
import sys,json,random
from shapely.geometry import Polygon,LineString,box
random.seed(442)
xml=ET.parse(sys.argv[1])
nodes={n.get('id'):[round((float(n.get('lon'))-110.82)*110353,1),round(-(float(n.get('lat'))+7.57)*110600,1)] for n in xml.findall('node')}
roads=[];buildings=[];rails=[];parks=[]
widths=dict(primary=14,secondary=10,tertiary=8,service=3.8,residential=5,living_street=3.6,unclassified=5,primary_link=7)
bounds=box(-1100,-880,1210,770)
for w in xml.findall('way'):
 t={tag.get('k'):tag.get('v')for tag in w.findall('tag')}
 p=[nodes[n.get('ref')]for n in w.findall('nd')]
 name=t.get('name','').replace('Jalan Brigadir Jenderal Slamet','Jl. Slamet').replace('Jalan ','Jl. ')
 h=t.get('highway')
 if h in widths or t.get('railway')=='rail':
  clip=LineString(p).intersection(bounds)
  for line in getattr(clip,'geoms',[clip]):
   if line.length<1:continue
   pts=[[round(x,1),round(z,1)] for x,z in line.simplify(.22).coords]
   if h in widths:roads.append([name,widths[h],pts])
   else:rails.append(pts)
 elif len(p)>3 and p[0]==p[-1]:
  if 'building'in t:
   s=Polygon(p).simplify(.38)
   if s.area<12 or not s.is_valid or not s.intersects(bounds):continue
   height=int(t['building:levels'])*3.6 if t.get('building:levels','').isdigit() else random.choice([3.8,4.2,5,6.8,7.4,8,11] if s.area>90 else [3.2,3.8,4,6.5])
   buildings.append([max(height,3),name,list(s.exterior.coords)[:-1]])
  elif t.get('leisure') in ('park','pitch','garden') or t.get('landuse')=='grass': parks.append(p)
roads.sort(key=lambda r:r[1])
print(len(roads),'ways',len(buildings),'buildings')
with open('assets/solo.json','w')as f:json.dump(dict(roads=roads,buildings=buildings,parks=parks,rails=rails),f,separators=(',',':'))
