#!/usr/bin/env python3
"""Gera data/tree-3_30.json + atlas de ícones reais + embute TREE_DATA no engine.
Fonte: data/pob-tree-3_30.lua (Path of Building) + ícones da biblioteca do Bruno
(/tmp/passive-icons, '<Icone> passive skill icon.png' da wiki).
Ângulos órbita 2/3: tabela oficial GGG (skilltree-export README 3.17), não uniforme."""
import json, math, os, re, sys
from PIL import Image, ImageEnhance

ROOT = os.path.join(os.path.dirname(__file__), '..')
ICON_DIR = '/tmp/passive-icons'

# --- parser lua (mesmo do convert-pob-tree.py) ---
src = open(os.path.join(ROOT, 'data/pob-tree-3_30.lua'), encoding='utf-8').read()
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
            out.append({'n':'\n','t':'\t','r':'\r','\\':'\\','"':'"',"'":"'"}.get(nxt, nxt)); pos += 2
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

# ângulos oficiais por órbita (graus); órbitas 2 e 3 têm tabela própria desde 3.17
ANGLES_23 = [0,30,45,60,90,120,135,150,180,210,225,240,270,300,315,330]
def angle(orbit, oi):
    if orbit in (2, 3): return math.radians(ANGLES_23[oi % 16])
    total = per_orbit[orbit] if orbit < len(per_orbit) else 1
    return 2 * math.pi * oi / total if total else 0

# --- ícones disponíveis na biblioteca ---
icon_files = {}
for f in os.listdir(ICON_DIR):
    if f.endswith(' passive skill icon.png'):
        icon_files[f[:-len(' passive skill icon.png')].lower()] = f

def icon_slug(nd):
    base = (nd.get('icon') or '').split('/')[-1].replace('.png', '').lower()
    cands = [base, 'alt' + base, base.replace('mastery', 'altmastery', 1),
             base.replace('group', ''), 'alt' + base.replace('group', '')]
    for c in cands:
        if c in icon_files: return c
    return base  # sem arquivo: renderer usa fallback

out_nodes = {}; starts = {}; used_groups = {}
for nid, nd in nodes_raw.items():
    if nd.get('ascendancyName'): continue
    is_mastery = bool(nd.get('isMastery'))
    if is_mastery and nd.get('orbit') not in (0, None): continue
    g = groups_raw[nd['group']-1] if nd.get('group') else None
    if not g: continue
    orbit = nd.get('orbit', 0) or 0; oi = nd.get('orbitIndex', 0) or 0
    r = radii[orbit] if orbit < len(radii) else 0
    ang = angle(orbit, oi)
    x = g['x'] + r * math.sin(ang); y = g['y'] - r * math.cos(ang)
    kind = ('mastery' if is_mastery else
            'proxy' if nd.get('isProxy') else
            'start' if nd.get('classStartIndex') is not None else
            'keystone' if nd.get('isKeystone') else
            'notable' if nd.get('isNotable') else
            'jewel' if nd.get('isJewelSocket') else 'small')
    if is_mastery:
        stats = ' · '.join('; '.join(e.get('stats') or []) for e in (nd.get('masteryEffects') or []))
    else:
        stats = '; '.join(nd.get('stats') or [])
    gi = nd['group'] - 1
    used_groups[gi] = g
    out_nodes[str(nid)] = [round(x/10, 1), round(y/10, 1), kind, nd.get('name', ''),
                           stats[:400], icon_slug(nd), gi, orbit]
    if nd.get('classStartIndex') is not None:
        starts[classes[nd['classStartIndex']]['name']] = str(nid)

edges = set()
for nid, nd in nodes_raw.items():
    if str(nid) not in out_nodes or out_nodes[str(nid)][2] == 'mastery': continue
    for nb in (nd.get('out') or []) + (nd.get('in') or []):
        if str(nb) in out_nodes and out_nodes[str(nb)][2] != 'mastery' and str(nb) != str(nid):
            edges.add(tuple(sorted((str(nid), str(nb)), key=int)))

# só nós alcançáveis a partir dos starts (+ maestrias, que são centro de cluster)
adj = {}
for a, b in edges: adj.setdefault(a, []).append(b); adj.setdefault(b, []).append(a)
seen = set(starts.values()); q = list(seen)
while q:
    x = q.pop()
    for y in adj.get(x, []):
        if y not in seen: seen.add(y); q.append(y)
out_nodes = {k: v for k, v in out_nodes.items() if k in seen or v[2] == 'mastery'}
edges = {e for e in edges if e[0] in seen and e[1] in seen}

# grupos compactos: [x, y, bg(0-3)] só dos usados, remapeando índice
group_ids = sorted({v[6] for v in out_nodes.values()})
remap = {old: i for i, old in enumerate(group_ids)}
groups_out = []
for gi in group_ids:
    g = groups_raw[gi]
    bg = (g.get('background') or {}).get('image', '')
    groups_out.append([round(g['x']/10, 1), round(g['y']/10, 1),
                       int(bg[-1]) if bg and bg[-1].isdigit() else 0])
for v in out_nodes.values(): v[6] = remap[v[6]]

result = {'patch': '3.30', 'source': 'Path of Building src/TreeData/3_30/tree.lua',
          'starts': starts, 'nodes': out_nodes, 'groups': groups_out,
          'edges': [list(e) for e in sorted(edges)]}
json.dump(result, open(os.path.join(ROOT, 'data/tree-3_30.json'), 'w', encoding='utf-8'),
          ensure_ascii=False, separators=(',', ':'))

from collections import Counter
kinds = Counter(v[2] for v in out_nodes.values())
real = sum(1 for v in out_nodes.values() if v[5] in icon_files)
print('nós', len(out_nodes), kinds)
print('ícone real', real, '/', len(out_nodes),
      {k: (sum(1 for v in out_nodes.values() if v[2] == k and v[5] in icon_files), kinds[k]) for k in kinds})
print('arestas', len(edges), 'grupos', len(groups_out))

# --- atlas de ícones (colorido + apagado), células 96px, folhas 2048 ---
slugs = sorted({v[5] for v in out_nodes.values() if v[5] in icon_files})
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
        out = os.path.join(ROOT, f'app/public/sprites/tree-icons{variant}-{s}.webp')
        sheet.save(out, quality=82)
        print(out, os.path.getsize(out)//1024, 'KB')
os.makedirs(os.path.join(ROOT, 'app/src/data'), exist_ok=True)
json.dump({'cell': CELL, 'icons': atlas},
          open(os.path.join(ROOT, 'app/src/data/tree-icons.json'), 'w'), separators=(',', ':'))

# --- embute TREE_DATA no engine.js (linha única) ---
eng_path = os.path.join(ROOT, 'app/src/engine/engine.js')
eng = open(eng_path, encoding='utf-8').read()
line = 'const TREE_DATA=' + json.dumps(result, ensure_ascii=False, separators=(',', ':')) + ';'
eng2 = re.sub(r'^const TREE_DATA=.*;$', lambda m: line, eng, count=1, flags=re.M)
assert eng2 != eng or line in eng
open(eng_path, 'w', encoding='utf-8').write(eng2)
print('engine.js atualizado', len(line)//1024, 'KB de dados')
