# Abas especiais do stash — layout real no PoE (pesquisa 2026-12-22)

Fontes: poewiki.net/Stash + screenshots da biblioteca do Bruno
(`ui-menus-hud/* Stash Tab screenshot.png` — anúncios da loja com preview
3D pequeno da aba; `Map stash tab tiers.png` detalha os tiers).
Regra geral: aba comum 12x12; especiais têm **slots designados** (até
5000 por tipo), agrupados por família, + slots avulsos de item.

| Aba | Layout real | Implementação no jogo |
|---|---|---|
| Premium | Grade comum 12x12 personalizável/pública | **Desativada** (cinza, não abre) — uso futuro |
| Premium Quad | Grade 24x24 | **Removida** (pedido do Bruno) |
| Currency | Slots designados por currency básica + 14 avulsos + 1 slot de item | Seções: orbes básicos, shards/fragmentos, slot de item |
| Essence | Essências agrupadas por tipo, tiers em sequência (Whispering→Deafening), botão Upgrade, 4 avulsos + 1 item | Linhas por tier com rótulo, especiais no fim |
| Divination | Cartas empilhadas em slots de carta | Grade de cartas verticais (proporção de carta) |
| Map | Botões de tier I–XVI + U (branco/amarelo/vermelho), mapas por base, até 72/base, conclusão do atlas | Botões romanos por tier com contagem + ícones de mapa |
| Fragment | Seções: fragmentos de mapa, breach (splinters/blessings/breachstones), legion (splinters/emblems), scarabs, convites, Offering, Divine Vessel | Seções rotuladas por família (breach/legion/incursion/ritual/expedition/endgame/scarabs) |
| Unique | Coleção: 1 slot por único do jogo, silhueta quando falta | Grade de coleção com únicos achados + slots vazios |
| Delve | Fósseis e ressonadores em slots designados + 2 slots de item | Seções Fósseis / Ressonadores |
| Blight | Óleos em sequência (Clear→Golden) + slot de anoint com 4 óleos + mapas blighted | Fileira de óleos ordenada + caixa de anoint |
| Ultimatum | Catalisadores + Inscribed Ultimatums + 1 slot de item | Grade de catalisadores + slot de inscrito |
| Delirium | Simulacrum Splinter, Simulacrum, Delirium Orbs, mapas delirious, 4 slots 1x1 | Slots grandes splinter/simulacrum + orbes |
| Gem | Até 500 gemas, ordena/filtra por cor, nível, qualidade | Lista com ícone de skill, cor e qualidade |
| Flask | Até 500 frascos, ordena/filtra por tipo/base/qualidade | Slots por tipo (vida/mana/utilitário) |
| Merchant's | Itens à venda (comércio assíncrono) | Grade 12x12 com etiqueta de preço |

Lacunas: screenshots da biblioteca são previews pequenos de loja, não a
tela cheia; posições exatas slot a slot de Currency/Fragment não foram
copiadas — agrupamento por família segue a wiki.
