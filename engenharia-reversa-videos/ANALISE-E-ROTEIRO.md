# Engenharia reversa: 3 vídeos + kit WillianIA → o nosso vídeo

Fontes analisadas (do começo ao fim): transcrição palavra a palavra (Whisper), quadros a cada 3 s, cortes e áudio.

| | V1 Hamster | V2 Gatos | V3 Raio X |
|---|---|---|---|
| Duração | 2:10 | 2:42 | 2:55 |
| Palavras | 395 | 484 | 581 |
| Velocidade da fala | 182 palavras/min (~3/s) | 180 palavras/min | 201 palavras/min |
| Visual | 2D cartoon, contorno preto | 2D cartoon, contorno preto | 3D low-poly (bonecos de madeira) |
| Câmera | 1 cenário, câmera desliza (quase sem cortes) | idem | corte a cada **3,4 s** (51 cortes) |
| Áudio | narração + música baixa contínua | idem | idem + efeitos (rebobinar, zumbido) |

---

## 1. A FÓRMULA (é a mesma nos 3)

**"Você constrói a solução, um problema de cada vez."**

```
GANCHO (0–12 s)   "Se você [faz o óbvio]... [parece resolvido]."
                  "Mas [dá errado de um jeito visual e engraçado]."
LOOP x 5 a 8      PROBLEMA  → "Mas..." / "Só que..."
                  POR QUÊ   → 1 fato curto ("cientistas viram que...", "99% vira calor")
                  SOLUÇÃO   → "Então você..."
                  NOME      → "Esse é o/a [NOME DA PEÇA]."   ← bordão, aparece escrito na tela
VIRADA (~70–80%)  "E agora vem a parte que quase ninguém sabe." / problema novo inesperado
FECHAMENTO        resume em 1 frase o erro do início + regra ("Nunca...")
                  "E é por isso que..." (corte seco = loop/replay)  OU
                  "Parabéns, você construiu X. Se já sabia comente A, se não comente B."
```

### Peças que fazem funcionar
1. **Segunda pessoa sempre** ("você troca", "você põe"). O espectador é o construtor.
2. **Conectores fixos** que viram ritmo: `Mas` → `Então você` → `Esse é o ___`. Aparecem 6–9 vezes por vídeo.
3. **Bordão nomeado**: cada solução recebe nome fofo/curioso ("a mansão dele", "TV Gato", "toalha do saquinho", "ânodo giratório"). É o que a pessoa lembra e comenta.
4. **Running gag** (V3): "E seu médico decide ver tudo com os próprios olhos" + médico com serra. Repete a cada capítulo → humor + retenção.
5. **Um fato por capítulo**, específico e com número: "20 cm", "30 cm", "1 metro", "60.000 volts", "99%".
6. **Problema visual**: toda falha é mostrada (hamster mordendo grade, gatos arrepiados, tubo derretendo, foto borrada).
7. **Frases de 5–12 palavras.** Nada de introdução, nome de canal ou "oi pessoal".
8. **Final em loop**: "E é por isso que..." corta no meio → o vídeo recomeça e a frase "casa" com o início.
9. **CTA binário** (V3): "Se já sabia comente X, se não comente raios" → comentário de 1 palavra = muito comentário.

## 2. LEGENDA
- **1 a 2 palavras por vez**, sincronizadas com a fala.
- Branca, sem caixa, contorno/sombra preto leve, fonte arredondada bold (tipo Poppins/Fredoka).
- Posição: ~68% da altura (terço inferior), centralizada; nunca sobre o rosto.
- Quando fala o **nome do bordão**, a legenda vira **amarela** e maior ("ninho de", "toca de papelão", "Transiluminação").
- Texto de tela extra só para: número (`20 cm`, `2 DEDOS`, `60.000 VOLTS`), nome da peça (`ÂNODO GIRATÓRIO`), placa explicativa ("os cientistas", "na natureza") e CTA final.

## 3. RITMO VISUAL
- Imagem muda a cada **2–4 s** (corte ou movimento de câmera). Nunca imagem parada.
- Cada frase falada = 1 ação na tela (o que é dito acontece).
- Alterna: plano geral (situa) → close no detalhe → "raio-x"/corte por dentro (V3: tubo em fundo azul quadriculado).
- Recursos: rebobinar (◀◀ + linhas) quando "tenta de novo", preto e branco/escuro no drama, cartão-ilustração para fato científico, seta/medida (régua de 20 cm).
- Mesmo cenário o vídeo todo (V1 aquário, V2 casa, V3 sala de raio-X) → continuidade.

## 4. TEMA
Nicho dos vídeos: **"como fazer/construir certo"** explicado como jogo de montar. Sub-nichos: pets (V1, V2) e engenharia/medicina (V3). O kit WillianIA reproduz o estilo do V3 (3D low-poly, `AGENTE.md` + motor de render).

---

# O NOSSO VÍDEO

## Canal
- **Nicho:** engenharia do dia a dia.
- **Subnicho:** **"A casa por dentro"**: o que está escondido nas paredes, no chão e no telhado da sua casa, e por que cada peça existe.
- **Nome sugerido:** *Por Dentro da Casa*
- **Bordão do canal:** "E o pedreiro diz: deixa que eu resolvo." (o nosso running gag, original; o pedreiro sempre propõe a solução errada e barata antes)
- **Por que esse subnicho:** todo mundo tem casa (público enorme), gera comentário ("na minha casa tem isso!"), rende 50+ vídeos (encanamento, fiação, caixa d'água, laje, telhado, ralo, disjuntor) e o kit já tem casas, tubos, tanque, água e personagens de obra.

## Vídeo 1: "Por que o banheiro não fede?" (~120 s, ~320 palavras)

**Personagens (kit):** `homem` = você (dono da casa) · `construtor` = o pedreiro do bordão · `engenheira` = aparece 1 vez na virada.
**Cenário:** `interior` + corte da casa (`opacidade`) mostrando canos (`tubo`) e água (`fluxos: agua`, `ar`).

### Narração (`narracao.txt`)
```
Se você liga o vaso sanitário direto no cano do esgoto, o seu banheiro já funciona.
Mas no dia seguinte a casa inteira cheira a ovo podre.
Esse cheiro é gás que sobe do esgoto da rua pelo cano, direto pro seu banheiro.
E o pedreiro diz: deixa que eu resolvo.
Ele tampa o cano com uma rolha. Agora não sobe gás. E também não desce nada.
Então você faz uma curva no cano, em formato de U.
A água que sobra fica parada no fundo da curva e vira uma tampa.
O que você joga passa, mas o gás não atravessa a água.
Esse é o sifão. Ele está embaixo do vaso, da pia e do ralo.
Mas você viaja um mês, e quando volta o cheiro voltou.
A água do sifão do ralo evaporou, e a tampa sumiu.
E o pedreiro diz: deixa que eu resolvo. E enche o ralo de cimento.
Então você só joga um copo de água no ralo de vez em quando. Pronto.
Agora alguém dá descarga no andar de cima.
Uma onda de água desce no cano e puxa o ar atrás dela, como uma seringa.
E essa sucção chupa a água do seu sifão. Glub. O cheiro volta.
E o pedreiro diz: deixa que eu resolvo. E aperta mais a rolha.
Então você liga um cano extra que sobe até acima do telhado.
Agora o ar entra por cima, e ninguém precisa roubar a água do seu sifão.
Esse é o tubo de ventilação. É aquele cano que sai do telhado sem fazer nada.
E agora vem a parte que quase ninguém sabe.
A pia da cozinha manda gordura quente pro cano.
Ela esfria, endurece, e em alguns anos fecha o cano por dentro.
Então, antes do esgoto, você coloca uma caixa onde a água fica parada.
A gordura boia, fica presa lá em cima, e só a água limpa segue.
Essa é a caixa de gordura. E alguém precisa limpar ela de tempos em tempos.
Então, se o seu banheiro fede, o problema quase nunca é o vaso.
É um sifão seco, ou um cano sem ventilação.
Se você já sabia, comenta sifão. Se não sabia, comenta ovo.
```
(≈ 330 palavras → 110–125 s com voz a ~2,7 palavras/s.)

**Checagem de fatos:** sifão/fecho hídrico, evaporação do fecho em ralos sem uso, sifonagem por descarga, tubo de ventilação acima do telhado e caixa de gordura são exigências comuns de instalação predial de esgoto (no Brasil: NBR 8160). Conferir a norma vigente antes de postar e anotar as fontes em `ideia.md`.

### Plano de cenas (3–4 s cada; o que se move)
| # | Fala (resumo) | Tela |
|---|---|---|
| 1 | liga vaso direto | `homem` conecta `tubo` do vaso ao chão; título na tela: **POR QUE O BANHEIRO NÃO FEDE?** |
| 2 | ovo podre | fumaça verde (`fluxos: fumaca`) sobe do vaso; `homem` `surprised`; `pretoebranco` + ícone `alerta` |
| 3 | gás sobe da rua | corte da casa (`opacidade`), seta subindo pelo cano desde a rua |
| 4–5 | pedreiro + rolha | `construtor` `hammer` na rolha; água acumula (`tanque` subindo nível); ícone `x` |
| 6–8 | curva em U | `tubo` com pontos em U; água (`agua`) passa e para no fundo; gás bate e volta |
| 9 | **SIFÃO** | destaque amarelo **SIFÃO**; câmera passa por vaso, pia e ralo |
| 10–11 | viagem / evaporou | `homem` com mala sai (`walk`); nível de água no U desce (`anim escala`); `vapor` sobe |
| 12 | cimento no ralo | `construtor` derrama `concreto` no ralo; ícone `x` |
| 13 | copo de água | `homem` despeja `agua`; ícone `v` |
| 14–16 | descarga de cima | `sobrado` em corte; onda de `agua` desce, `ar` puxado; água do U some ("glub") |
| 17 | aperta a rolha | gag rápido do `construtor`, `shake_head` do `homem` |
| 18–20 | **TUBO DE VENTILAÇÃO** | `tubo` sobe acima do telhado; `ar` entra por cima; U fica cheio; destaque amarelo |
| 21 | virada | `engenheira` aparece `point`; destaque **QUASE NINGUÉM SABE** |
| 22–23 | gordura | `fluxos` amarelos na pia; camada cresce no cano (`etapa`), fecha |
| 24–26 | **CAIXA DE GORDURA** | `forma` caixa no quintal; gordura boia (amarelo em cima), água azul segue |
| 27–28 | resumo | plano geral da casa em corte com os 3 itens acesos |
| 29 | CTA | painel `pergunta`: **SABIA? COMENTE "SIFÃO" / "OVO"** |

### Postagem
- **Título:** Por que o banheiro não fede? 🚽
- **Capa:** `homem` tampando o nariz + vaso com fumaça verde · texto "POR QUE NÃO FEDE?"
- **Comentário fixado:** "Já sabia? Comenta SIFÃO. Não sabia? Comenta OVO 👇"
- **Próximos vídeos do subnicho:** caixa d'água e boia · disjuntor que desarma · por que a laje não cai · ralo que volta água · fio terra.

## Como gerar com o kit
1. Descompactar o kit, `npm install`, escolher voz (Kokoro grátis ou ElevenLabs).
2. Pedir ao agente: *"Leia AGENTE.md e crie um vídeo de 120s com a narração de ANALISE-E-ROTEIRO.md. Voz local. Modo automático."*
3. Ajustes para ficar no nível dos vídeos analisados: legenda amarela nos bordões, música baixa por baixo (sem direitos autorais), efeito de rebobinar a cada "o pedreiro diz", corte a cada 3–4 s.
