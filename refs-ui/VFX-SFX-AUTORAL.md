# VFX + SFX autoral — esquema aprendido do vídeo e adaptação grátis

Fonte: vídeo do Bruno (2027-01-01)
<https://www.youtube.com/watch?v=DggEylDjp_I> —
"Crea efectos visuales y de sonido para tu juego con Claude"
(hack and slash isométrico, personagem "Cuervo" steampunk).
Transcrição obtida das legendas automáticas em espanhol do próprio vídeo
(texto, sem assistir — regra do Bruno). O que segue é o método dele,
traduzido e adaptado; nada aqui é cópia de asset, fala ou personagem.

## 1. O pipeline do vídeo, passo a passo

1. **Conceito primeiro, com referência visual.** Ele gera o personagem num
   gerador de imagem (ChatGPT no navegador, grátis com limite diário),
   iterando: estilo definido (steampunk), elemento que se move com o
   personagem (capa/correias pra física), depois **expressões** (raiva,
   grito de ataque, ferido) e uma **folha de personagem** com os detalhes
   do traje. A folha existe pra IA de código entender como o modelo é
   montado por partes.
2. **Modelagem por código, no mesmo chat/projeto.** O Claude modela sem
   Blender, vértice a vértice, porque assim "entende" cada parte. Manter
   o mesmo projeto = a IA lembra estilo, cor e método; tudo sai coerente.
   Correções pequenas e pacientes (ex.: queixo masculino vs. referência
   feminina anterior). Detalhe proporcional à distância da câmera:
   vista isométrica de longe não precisa de excesso de detalhe.
3. **Animação NÃO se pede pra IA gerar — se baixa pronta.** AnimBank.com:
   +20 mil animações, baratas; a animação já traz os 53 ossos (rig) do
   corpo humano. Fluxo: buscar (buscador com IA, ex. "de pie firme,
   brazos sueltos"), desbloquear, baixar o GLB, entregar pra IA com
   "ponle esta animación a mi personaje". Na primeira animação a IA lê os
   ossos nomeados; da segunda em diante aplica em ~1 minuto. Ele monta o
   moveset por intenção: idle, andar/correr (masculino), sacar/guardar
   arma, guarda, dash, defender, apanhar, cair, combo de 4 golpes
   (rápido → giro → final), 2 skills. Física na roupa por cima.
4. **Arma como parte da identidade.** Martelo gigante (maior que o
   personagem) com logo e cores do Cuervo, modelado por código; animações
   de arma pesada de duas mãos buscadas pensando na arma escolhida.
5. **Efeito em camadas, descrito em linguagem de jogo.** Primeiro pedido
   básico: "estela amarela segue a arma; ao bater no chão deixa marca;
   ao fim da skill, explosão". Skill com carga: "iluminação de carga,
   destello que segue a arma, marca no chão, explosão". Ou seja, todo
   efeito = **antecipação/carga → rastro/impacto → marca/resíduo**.
6. **Depois, a identidade por cima da estrutura.** Mesmo esqueleto de
   camadas, agora no estilo do personagem: energia do submundo, lilás/
   roxo, penas de corvo, corvos saindo na animação; skill 2 termina com
   um corvo. O problema "arma aparece do nada" vira invenção: ele
   **invoca** a arma com efeito — limitação vira assinatura.
7. **Inimigo e boss pelo mesmo método.** Conceito por ideia solta
   (zumbi de terra/madeira com musgo; boss musculoso com armadura de
   rubi nascendo do corpo, garras de rubi, 6 raízes nas costas — pede
   imagem de perfil pra IA entender comprimento/quantidade). Animação
   baixada e adaptada (quadrúpede humano → braços mais longos, coluna
   sobe). **Visor 3D em HTML** pra iterar olhando e corrigindo partes.
   Efeitos do boss seguindo os movimentos dele (terra, rubis, raízes),
   animação de entrada, diálogo no meio da luta, levantar inimigo no
   3º golpe + zoom dramático no ataque.
8. **Som gerado por vídeo, não por biblioteca.** Kling (via Higgsfield;
   alternativas: site do Kling ou Seedance Mini, mais barato) em
   **rascunho 480p** — ele não usa o vídeo, só o **áudio**. Entrega
   imagens de referência (o modelo entende que é videogame) e pede à IA
   de código: "dame la descripción de la animación, segundo a segundo,
   para Kling" — o som nasce sincronizado com a animação. Não importa
   se o personagem do Kling não parece com o dele; importa o som.
   Voz grave com frases definidas (dublagem latina), sons de ataque,
   cinemática de abertura. **Música: ElevenLabs**, prompt simples
   ("música épica de batalla de jefe").
9. **HUD também nasce de referência.** Descreve pro gerador de imagem o
   HUD desejado (metálico, estilo do personagem, 2 skills, dash, poções,
   vida/mana, contador de mobs, indicador de piso), entrega a imagem +
   PNGs pra IA de código montar igual.
10. **Montagem e teste jogando.** Ondas cada vez maiores, anúncio de
    onda, dash, sacar arma com efeito, skills, vozes, boss com diálogo.
    Critério dele: "derroche de dopamina" — habilidade, efeito visual e
    efeito sonoro o tempo todo.

### Ferramentas, custos e limites (como ele usa)

| Ferramenta | Pra quê | Custo/limite |
|---|---|---|
| ChatGPT (navegador) | conceito, expressões, folha, HUD | grátis com imagens/dia limitadas |
| Claude (código) | modelagem, rig aplicado, efeitos, jogo | assinatura; animação gerada por IA = ruim, por isso AnimBank |
| AnimBank.com | animações prontas com rig (GLB) | pago, "super econômico" por animação |
| Kling via Higgsfield | SFX + voz + cinemática (áudio do vídeo 480p) | créditos; Seedance Mini é a opção barata |
| ElevenLabs | música | créditos/assinatura |

Regra de ouro dele: **IA gera conceito e código; movimento e som vêm de
fonte especializada** (animação pronta, modelo de vídeo/áudio), e a
sincronia nasce de descrever a animação segundo a segundo.

## 2. Adaptação grátis ao Path of Survival (o que já temos)

Não precisamos comprar nada pra aplicar o método:

- **Conceito/referência**: já fazemos (refs-ui/, catálogos por skill/
  support/inimigo, direção Death Must Die). A folha de personagem dele =
  nossos catálogos de referência antes de implementar.
- **"Modelagem por código"** = nosso canvas: sprites aprovados + VFX
  procedural em `app/src/engine/vfx.js` (286 perfis explícitos, formas,
  trilhas, impactos, zonas) desenhado por código, sem asset novo.
- **Animação pronta** = nosso bob/lean/flip procedural + ghost de dash;
  se um dia quisermos animação desenhada de verdade, o equivalente
  grátis é gerar frames e fatiar (já fazemos) — AnimBank é 3D/GLB, não
  serve pro nosso 2D.
- **Efeito em camadas** = o que faltava como sistema: antecipação →
  impacto → resíduo, com identidade por classe (seção 3).
- **Som sincronizado segundo a segundo** = WebAudio procedural em
  `app/src/engine/audio.js`: cast por elemento, impacto por família,
  drone por ato. O equivalente grátis do Kling/ElevenLabs aqui é
  sintetizar o motivo sonoro por código — zero crédito, zero arquivo.
- **HUD de referência** = já é nosso método (print do PoE → tela igual).
- **Limites respeitados**: tetos de partículas/projéteis por qualidade,
  transparência de VFX e densidade das Opções, throttle de SFX, RNG
  visual separado do gameplay, nenhum asset © novo.

Se um dia o Bruno quiser o caminho pago dele: Kling 480p só pelo áudio
(voz de boss em PT-BR, cinemática) e ElevenLabs pra trilha de verdade —
custo em créditos por geração, exige aprovação antes de gastar (regra
da casa) e os arquivos entrariam como asset próprio, fora da biblioteca
© GGG. Hoje: **não usado, custo zero**.

## 3. O que foi criado de novo: Eco de Assinatura

Sistema autoral (não existe no PoE nem no vídeo), derivado do método:
identidade por personagem + efeito em 3 camadas + som sincronizado.

- **Assinatura por classe** (`app/src/engine/echo.js`): motivo visual
  desenhado por código + motivo sonoro (notas) próprios —
  Marauder *Espiral da Fúria* (a tatuagem), Duelist *Corte em X*,
  Ranger *Folha em Voo*, Shadow *Zigue-zague* (a tatuagem), Witch
  *Lua Rachada*, Templar *Sol Partido*, Scion *Chama Azul*.
- **Ressonância**: enche lutando — kill +3, crit +1 (teto 4/s),
  elite +20, boss +60; decai devagar se parar de lutar; cheia não decai.
  Barra discreta sobre a barra de XP; cheia pulsa com o nome do Eco.
- **Disparo com R** (ou clique/toque na barra): 
  1. *antecipação* 0,28s — o motivo contrai sobre o herói e as notas
     da assinatura sobem degrau a degrau;
  2. *impacto* — o motivo explode em área (raio 230), acorde completo +
     ruído do elemento dominante da build, hitstop de 55ms, shake leve
     (respeita Opções > shake), dano escala com a skill mais forte do
     gear e empurra a horda;
  3. *resíduo* 2,6s — o motivo fica gravado no chão desvanecendo e a
     última nota ecoa caindo.
- O **elemento dominante** (fogo/gelo/raio/caos/físico da skill mais
  forte) tinge a cor do impacto e muda o timbre — mesma assinatura,
  sotaque da build, igual ao vídeo troca a cor do efeito pelo personagem.
- Performance: no máximo 6 ecos desenhados, partículas pelos tetos
  existentes, alpha pela transparência de VFX das Opções, som pelo
  liga/desliga de SFX, sem glow na qualidade Baixa.

### Como testar
Entrar numa run, matar ~30 monstros (ou critar/elite) até a barra
"◉ Eco" encher e pulsar com o nome da assinatura, apertar **R** no meio
da horda. Trocar de classe muda motivo e melodia; trocar a skill mais
forte muda cor/timbre do impacto.

## 4. Receita reutilizável (pra qualquer efeito novo)

1. **Referência**: o que é no original/na identidade? Salvar no catálogo
   (refs-ui/) antes de codar — comportamento, forma, cor, som.
2. **Estrutura em camadas**: antecipação (lê o que vai acontecer) →
   impacto (o pico) → resíduo (o que fica). Sem camada, sem efeito novo.
3. **Identidade por cima**: cor/motivo/notas do personagem ou do ato,
   nunca genérico; limitação técnica vira assinatura (invocar a arma).
4. **Som junto, não depois**: descrever o efeito segundo a segundo e
   sintetizar o motivo no mesmo commit; throttle pra não virar metralhadora.
5. **Veredito do Bruno** com print/playtest antes de espalhar o padrão.
6. **Integração com tetos**: partículas/alpha/som pelas Opções e caps
   existentes; RNG visual separado do gameplay.
7. **Teste**: lógica pura em `app/test/`, build + suíte completa verdes
   antes de publicar (regra do AGENTS.md do repo).

Ideias futuras no mesmo espírito (não implementadas): assinatura também
no dash e no level-up; voz de boss sintetizada por formantes (grátis)
antes de pensar em Kling; resíduo do Eco interagindo com o chão do ato
(folhas levantando, como ele pediu pro mapa dele).
