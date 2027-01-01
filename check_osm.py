"""Optional live check for the two OSM services used to map Gembongan."""
import json
import sys
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET

AGENT = 'NumpakOpo/3G (https://github.com/Puckymax/Numpak-Opo)'


def verify_xml(data):
    root = ET.fromstring(data)
    if root.tag != 'osm' or root.find('error') is not None:
        raise ValueError('Respons bukan ekstrak OSM')
    nodes = {n.attrib['id'] for n in root.findall('node')}
    roads, buildings = [], []
    for way in root.findall('way'):
        tags = {t.attrib['k'] for t in way.findall('tag')}
        if 'building' in tags:
            buildings.append(way)
        if 'highway' in tags:
            roads.append(way)
    if not buildings or not roads or any(nd.attrib['ref'] not in nodes for w in roads for nd in w.findall('nd')):
        raise ValueError('Geometri jalan atau bangunan tidak lengkap')
    return f'{len(nodes)} simpul, {len(roads)} jalan, {len(buildings)} bangunan'


def verify_overpass(data):
    result = json.loads(data)
    if result.get('remark') or not result.get('elements'):
        raise ValueError(result.get('remark') or 'Kueri Overpass kosong')
    names = {e.get('tags', {}).get('name', '') for e in result['elements']}
    if not any('gembongan' in name.lower() for name in names):
        raise ValueError('Penanda Gembongan tidak ditemukan')
    return ', '.join(sorted(names))


def probe(label, url, check):
    try:
        request = urllib.request.Request(url, headers={'User-Agent': AGENT})
        with urllib.request.urlopen(request, timeout=35) as response:
            summary = check(response.read(10_000_000))
            print(label, response.status, summary)
        return True
    except (ValueError, ET.ParseError, OSError) as err:
        print(label, 'gagal', str(err)[:180], file=sys.stderr)
        return False


if __name__ == '__main__':
    api = 'https://api.openstreetmap.org/api/0.6/map?bbox=110.7527,-7.5590,110.7538,-7.5577'
    query = ('[out:json][timeout:20];nwr["name"~"Heritage Palace|Gembongan|Permata Raya",i]'
             '(-7.575,110.735,-7.543,110.780);out center;')
    overpass = 'https://overpass-api.de/api/interpreter?' + urllib.parse.urlencode({'data': query})
    map_ok = probe('OSM API', api, verify_xml)
    overpass_ok = probe('Overpass', overpass, verify_overpass)
    sys.exit(0 if map_ok and overpass_ok else 1)
