#!/usr/bin/env python3
"""Gera dados das árvores de ascendência 3.30 (nós/posições/efeitos reais do
Path of Building) + atlas de ícones reais da biblioteca do Bruno
(/tmp/passive-icons, '<Icone> (<Asc>) passive skill icon.png') e embute
ASC_DATA no engine.js, igual ao TREE_DATA (tools/build-tree-data.py)."""
import json, math, os, re
from PIL import Image, ImageEnhance

ROOT = os.path.join(os.path.dirname(__file__), '..')
ICON_DIR = '/tmp/passive-icons'

# --- parser lua (mesmo do build-tree-data.py) ---
src = open(os.path.join(ROOT, 'data/pob-tree-3_30.lua'), encoding='utf-8').read()
src = re.sub(r'--\[\[.*?\]\]', '', src, flags=re.S)
src = re.sub(r'--\[\[.*?\]\]', '', src, flags=re.S)
src = re.sub(r'--[^\n]*', '', src)
pos = 0; n = len(src)
def ws():
    global pos
    while pos < n and src[pos] in ' \t\r\n': pos += 1
def parse():
    global pos; ws(); c = src[pos]
    if c == '{': return parse_table()
    if c == '"': return parse_string()
    if src.startswith('true', pos): pos += 4; return True
    if src.startswith('false', pos): pos += 5; return False
    if src.startswith('nil', pos): pos += 3; return None
    m = re.match(r'-?\d+\.?\d*(?:[eE][+-]?\d+)?', src[pos:])
    pos += m.end(); v = float(m.group())
    return int(v) if v == int(v) else v
def parse_string():
    global pos; pos += 1; out = []
    while True:
        c = src[pos]
        if c == '\\':
            nxt = src[pos+1]
            out.append({'n':'\n','t':'\t','r':'\r','\\':'\\','"':'"','\'':"'"}.get(nxt, nxt)); pos += 2
        elif c == '"': pos += 1; return ''.join(out)
        else: out.append(c); pos += 1
def parse_table():
    global pos; pos += 1; arr = []; obj = {}
    while True:
        ws()
        if src[pos] == '}': pos += 1; break
        if src[pos] == '[':
            pos += 1; key = parse(); ws(); assert src[pos] == ']'; pos += 1; ws()
            assert src[pos] == '='; pos += 1; obj[key] = parse()
        else:
            m = re.match(r'([A-Za-z_]\w*)\s*=(?!=)', src[pos:])
            if m: pos += m.end(); obj[m.group(1)] = parse()
            else: arr.append(parse())
        ws()
        if src[pos] in ',;': pos += 1
    if obj and arr: obj['_arr'] = arr
    return obj if obj else arr

pos = src.index('return') + 6
data = parse()
const = data['constants']; radii = const['orbitRadii']; per_orbit = const['skillsPerOrbit']
groups_raw = data['groups'].get('_arr', []) if isinstance(data['groups'], dict) else data['groups']
nodes_raw = data['nodes']; classes = data['classes']
ANGLES_23 = [0,30,45,60,90,120,135,150,180,210,225,240,270,300,315,330]
def angle(orbit, oi):
    if orbit in (2, 3): return math.radians(ANGLES_23[oi % 16])
    total = per_orbit[orbit] if orbit < len(per_orbit) else 1
    return 2 * math.pi * oi / total if total else 0

# flavour text + classe de cada ascendência
flavour = {}
for cls in classes:
    for a in (cls.get('ascendancies') or []):
        flavour[a['name']] = {'cls': cls['name'],
                              'flavour': (a.get('flavourText') or '').strip()}

# ícones: '<base> (<Asc>) passive skill icon.png' ou '<base> passive skill icon.png'
icon_files = {}
for f in os.listdir(ICON_DIR):
    if f.endswith(' passive skill icon.png'):
        icon_files[f[:-len(' passive skill icon.png')].lower()] = f

def icon_slug(nd, asc):
    base = (nd.get('icon') or '').split('/')[-1].replace('.png', '')
    cands = [f'{base} ({asc})'.lower(), base.lower(),
             'alt' + base.lower(), f'alt{base} ({asc})'.lower()]
    for c in cands:
        if c in icon_files: return c
    return cands[0]

trees = {}
for nid, nd in nodes_raw.items():
    asc = nd.get('ascendancyName')
    # só as 21 ascendências das classes (fora bloodlines/alternativas) e fora
    # nós de joia proibida (grupo especial, sem conexões, não alocáveis)
    if not asc or asc not in flavour: continue
    if nd.get('group', 0) > len(groups_raw): continue
    g = groups_raw[nd['group']-1] if nd.get('group') else None
    if not g: continue
    orbit = nd.get('orbit', 0) or 0; oi = nd.get('orbitIndex', 0) or 0
    r = radii[orbit] if orbit < len(radii) else 0
    ang = angle(orbit, oi)
    x = g['x'] + r * math.sin(ang); y = g['y'] - r * math.cos(ang)
    kind = ('start' if nd.get('isAscendancyStart') else
            'notable' if nd.get('isNotable') else
            'jewel' if nd.get('isJewelSocket') else 'small')
    stats = '; '.join(nd.get('stats') or [])
    t = trees.setdefault(asc, {'nodes': {}, 'edges': set(), 'start': None})
    t['nodes'][str(nid)] = [x, y, kind, nd.get('name', ''), stats[:500], icon_slug(nd, asc)]
    if kind == 'start': t['start'] = str(nid)

for asc, t in trees.items():
    for nid in t['nodes']:
        nd = nodes_raw[int(nid)] if int(nid) in nodes_raw else nodes_raw.get(nid)
        for nb in (nd.get('out') or []) + (nd.get('in') or []):
            if str(nb) in t['nodes'] and str(nb) != nid:
                t['edges'].add(tuple(sorted((nid, str(nb)), key=int)))
    # normaliza: início no centro (0,0), escala /10 igual à árvore principal
    sx, sy = t['nodes'][t['start']][0], t['nodes'][t['start']][1]
    for v in t['nodes'].values():
        v[0] = round((v[0] - sx) / 10, 1); v[1] = round((v[1] - sy) / 10, 1)
    t['edges'] = [list(e) for e in sorted(t['edges'], key=lambda e: int(e[0]))]
    t.update(flavour.get(asc, {}))

result = {'patch': '3.30', 'source': 'Path of Building src/TreeData/3_30/tree.lua',
          'trees': trees}
json.dump(result, open(os.path.join(ROOT, 'data/ascendancy-3_30.json'), 'w', encoding='utf-8'),
          ensure_ascii=False, separators=(',', ':'))
from collections import Counter
kinds = Counter(v[2] for t in trees.values() for v in t['nodes'].values())
real = sum(1 for t in trees.values() for v in t['nodes'].values() if v[5] in icon_files)
total = sum(len(t['nodes']) for t in trees.values())
print('ascendências', len(trees), sorted(trees))
print('nós', total, kinds, 'ícone real', real, '/', total)
for asc in sorted(trees):
    t = trees[asc]
    print(' ', asc, t.get('cls'), len(t['nodes']), 'nós,',
          sum(1 for v in t['nodes'].values() if v[2] == 'notable'), 'notáveis, start', t['start'])

# --- atlas de ícones (colorido + apagado), células 96px, folhas 2048 ---
slugs = sorted({v[5] for t in trees.values() for v in t['nodes'].values() if v[5] in icon_files})
CELL = 96; COLS = 2048 // CELL; PER = COLS * COLS
atlas = {}
sheets = (len(slugs) + PER - 1) // PER
for variant in ('', '-dim'):
    for s in range(sheets):
        sheet = Image.new('RGBA', (COLS*CELL, COLS*CELL), (0, 0, 0, 0))
        for i, slug in enumerate(slugs[s*PER:(s+1)*PER]):
            im = Image.open(os.path.join(ICON_DIR, icon_files[slug])).convert('RGBA')
            im = im.resize((CELL, CELL), Image.LANCZOS)
            if variant:
                im = ImageEnhance.Color(im).enhance(0.45)
                im = ImageEnhance.Brightness(im).enhance(0.72)
            sheet.alpha_composite(im, ((i % COLS)*CELL, (i // COLS)*CELL))
            if not variant: atlas[slug] = [s, (i % COLS)*CELL, (i // COLS)*CELL]
        out = os.path.join(ROOT, f'app/public/sprites/asc-icons{variant}-{s}.webp')
        sheet.save(out, quality=82)
        print(out, os.path.getsize(out)//1024, 'KB')
os.makedirs(os.path.join(ROOT, 'app/src/data'), exist_ok=True)
json.dump({'cell': CELL, 'icons': atlas},
          open(os.path.join(ROOT, 'app/src/data/asc-icons.json'), 'w'), separators=(',', ':'))

# --- embute ASC_DATA no engine.js (linha única, depois do TREE_DATA) ---
eng_path = os.path.join(ROOT, 'app/src/engine/engine.js')
eng = open(eng_path, encoding='utf-8').read()
line = 'const ASC_DATA=' + json.dumps(result, ensure_ascii=False, separators=(',', ':')) + ';'
if re.search(r'^const ASC_DATA=.*;$', eng, flags=re.M):
    eng2 = re.sub(r'^const ASC_DATA=.*;$', lambda m: line, eng, count=1, flags=re.M)
else:
    eng2 = re.sub(r'^(const TREE_DATA=.*;\n)', lambda m: m.group(1) + line + '\n', eng, count=1, flags=re.M)
assert line in eng2
open(eng_path, 'w', encoding='utf-8').write(eng2)
print('engine.js atualizado', len(line)//1024, 'KB de dados de ascendência')
