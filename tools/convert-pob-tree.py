#!/usr/bin/env python3
"""Converte src/TreeData/<versao>/tree.lua do Path of Building pra JSON compacto do jogo.
Uso: python3 convert-pob-tree.py data/pob-tree-3_30.lua data/tree-3_30.json
Sincronização por patch: baixar o tree.lua da nova versão e rodar de novo."""
import json, math, re, sys

src = open(sys.argv[1], encoding='utf-8').read()
src = re.sub(r'--\[\[.*?\]\]', '', src, flags=re.S)
src = re.sub(r'--[^\n]*', '', src)
pos = 0; n = len(src)

def ws():
    global pos
    while pos < n and src[pos] in ' \t\r\n': pos += 1

def parse():
    global pos; ws()
    c = src[pos]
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
            out.append({'n':'\n','t':'\t','r':'\r','\\':'\\','"':'"',"'":"'"}.get(nxt, nxt))
            pos += 2
        elif c == '"':
            pos += 1; return ''.join(out)
        else:
            out.append(c); pos += 1

def parse_table():
    global pos; pos += 1; arr = []; obj = {}
    while True:
        ws()
        if src[pos] == '}': pos += 1; break
        if src[pos] == '[':
            pos += 1; key = parse(); ws(); assert src[pos] == ']'; pos += 1; ws()
            assert src[pos] == '='; pos += 1; obj[key] = parse()
        else:
            # chave nomeada ou valor posicional
            m = re.match(r'([A-Za-z_]\w*)\s*=(?!=)', src[pos:])
            if m:
                pos += m.end(); obj[m.group(1)] = parse()
            else:
                arr.append(parse())
        ws()
        if src[pos] in ',;': pos += 1
    if obj and arr: obj['_arr'] = arr
    return obj if obj else arr

assert src.lstrip().startswith('return')
pos = src.index('return') + 6
data = parse()
const = data['constants']
radii = const['orbitRadii']; per_orbit = const['skillsPerOrbit']
groups = data['groups'].get('_arr', []) if isinstance(data['groups'], dict) else data['groups']
nodes = data['nodes']; classes = data['classes']
print('classes:', [c.get('name') for c in classes])
print('grupos:', len(groups), 'nós brutos:', len(nodes), 'radii:', radii, 'perOrbit:', per_orbit)

out_nodes = {}; starts = {}
for nid, nd in nodes.items():
    if nd.get('ascendancyName') or nd.get('isMastery'):
        continue
    g = groups[nd['group']-1] if isinstance(groups, list) and nd.get('group') else None
    if not g: continue
    orbit = nd.get('orbit', 0); oi = nd.get('orbitIndex', 0)
    r = radii[orbit] if orbit < len(radii) else 0
    total = per_orbit[orbit] if orbit < len(per_orbit) else 1
    ang = 2 * math.pi * oi / total if total else 0
    x = g['x'] + r * math.sin(ang); y = g['y'] - r * math.cos(ang)
    kind = ('start' if nd.get('classStartIndex') is not None else
            'keystone' if nd.get('isKeystone') else
            'notable' if nd.get('isNotable') else
            'jewel' if nd.get('isJewelSocket') else 'small')
    stats = '; '.join(nd.get('stats') or [])
    out_nodes[str(nid)] = [round(x/10), round(y/10), kind, nd.get('name',''), stats[:160]]
    if nd.get('classStartIndex') is not None:
        starts[classes[nd['classStartIndex']]['name']] = str(nid)

edges = set()
for nid, nd in nodes.items():
    if str(nid) not in out_nodes: continue
    for nb in (nd.get('out') or []) + (nd.get('in') or []):
        if str(nb) in out_nodes and str(nb) != str(nid):
            edges.add(tuple(sorted((str(nid), str(nb)), key=int)))

adj={}
for a,b in edges: adj.setdefault(a,[]).append(b); adj.setdefault(b,[]).append(a)
seen=set(starts.values()); q=list(seen)
while q:
    x=q.pop()
    for y in adj.get(x,[]):
        if y not in seen: seen.add(y); q.append(y)
out_nodes={k:v for k,v in out_nodes.items() if k in seen}
edges={e for e in edges if e[0] in seen and e[1] in seen}
result = {'patch': '3.30', 'source': 'Path of Building src/TreeData/3_30/tree.lua',
          'starts': starts, 'nodes': out_nodes, 'edges': [list(e) for e in sorted(edges)]}
json.dump(result, open(sys.argv[2], 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
from collections import Counter
print('nós finais:', len(out_nodes), Counter(v[2] for v in out_nodes.values()))
print('arestas:', len(edges), 'starts:', starts)
xs = [v[0] for v in out_nodes.values()]; ys = [v[1] for v in out_nodes.values()]
print('x', min(xs), max(xs), 'y', min(ys), max(ys))
