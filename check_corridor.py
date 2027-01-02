"""Check directed OSMnx edges for the game corridor, without network access.

Usage: python3 check_corridor.py surakarta_drive.graphml
Source, license and limitations in docs/verifikasi/koridor-6f/README.md.
"""
import sys
import xml.etree.ElementTree as ET


def verify(filename):
    # Expected IDs in the 2026-02-05 Surakarta graph. A directed graph
    # establishes road direction, not turn restrictions or signal timing.
    links = [
        ("Diponegoro", 1710724844, 821431266, 57952128, False),
        ("Gatot Subroto", 6801824563, 12582138820, 151233612, True),
        ("Gatot Subroto", 12582138820, 821431266, 1367621967, True),
        ("Slamet Riyadi", 821431266, 7352971257, 1372974655, True),
        ("Slamet Riyadi", 7352971257, 8445784410, 1372974655, True),
        ("Slamet Riyadi", 8445784410, 5566209568, 1372974655, True),
        ("Teuku Umar", 5566209568, 7851478740, 542223420, True),
    ]
    keys, roads = {}, {}
    for _, item in ET.iterparse(filename):
        tag = item.tag.split('}')[-1]
        if tag == 'key':
            keys[item.get('id')] = item.get('attr.name')
        elif tag == 'edge':
            source, target = int(item.get('source')), int(item.get('target'))
            attrs = {keys[d.get('key')]: d.text for d in item.findall('{*}data')}
            roads[source, target, attrs.get('osmid')] = attrs.get('oneway')
        if tag in ('node', 'edge'):
            item.clear()
    for street, u, v, way, one_way in links:
        if roads.get((u, v, str(way))) != str(one_way):
            raise ValueError(f"Periksa lagi {street} {u} → {v} dan atribut oneway")
        if ((v, u, str(way)) in roads) == one_way:
            raise ValueError(f"Periksa lagi arah balik {street} {v} → {u}")
        print(street, u, "→" if one_way else "↔", v)


if __name__ == '__main__':
    verify(sys.argv[1])
