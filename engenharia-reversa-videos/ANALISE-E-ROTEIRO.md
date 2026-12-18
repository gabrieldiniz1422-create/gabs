# Engenharia reversa + o nosso vídeo (v2)

Método: transcrição palavra a palavra (Whisper), quadros a cada 3 s, detecção de cortes, análise de áudio, leitura do kit WillianIA e teste de render do kit nesta máquina (funcionou).

---

## PARTE 1 — O que os 3 vídeos fazem

| | V1 Hamster | V2 Gatos | V3 Raio X |
|---|---|---|---|
| Duração | 2:10 | 2:42 | 2:55 |
| Palavras | 395 | 484 | 581 |
| Velocidade | ~3 palavras/s | ~3 palavras/s | ~3,3 palavras/s |
| Visual | 2D cartoon, contorno preto | 2D cartoon, contorno preto | 3D low-poly |
| Imagem | câmera sempre deslizando + corte a cada ~5–7 s | idem | corte seco a cada ~3,4 s |
| "Esse é o ___" | a cada ~15–18 s (6 vezes) | a cada ~15–20 s (6 vezes) | a cada ~25 s (5 vezes) |
| Piada repetida | — | — | "o médico decide ver com os próprios olhos" (6 vezes) |
| Final | "E é por isso que…" (corta = loop) | idem | "Parabéns, você construiu…" + "comente X / comente raios" |
| Áudio | voz + música baixa contínua | idem | idem + efeitos (rebobinar, zumbido) |

### A fórmula (igual nos 3)
```
GANCHO (0–10 s)  "Se você [faz o óbvio], [parece resolvido]."
                 "Mas [dá errado, de um jeito visual]."
CAPÍTULO x5–8    "Mas..."            problema (mostrado na tela)
                 1 fato com número   ("20 cm", "60.000 volts", "99%")
                 [piada repetida]    a solução errada/absurda (só V3)
                 "Então você..."     a solução certa
                 "Esse é o ___."     nome da peça → legenda amarela
VIRADA (~75%)    "E agora vem a parte que quase ninguém sabe."
FINAL            resume o erro do começo + regra prática
                 CTA de 1 palavra ou corte em loop
```

### O que faz prender
1. **"Você" o tempo todo.** O espectador é quem constrói.
2. **Conectores fixos** (`Mas` → `Então você` → `Esse é o`) viram ritmo. O cérebro já espera o próximo.
3. **Cada solução cria o próximo problema.** Nunca tem "e também...", sempre "mas aí...".
4. **Nome para cada solução** ("a mansão dele", "TV Gato", "ânodo giratório"). É o que a pessoa lembra e comenta.
5. **Piada repetida** a cada ~25 s (V3): dá humor e reinicia a atenção.
6. **Número em quase todo capítulo.** Detalhe específico vale mais que adjetivo.
7. **Toda falha aparece na tela** (grade mordida, gato arrepiado, tubo derretendo, foto borrada).
8. **Frases de 5 a 12 palavras.** Sem "oi pessoal", sem nome de canal, sem introdução.
9. **Pausas curtas de efeito** antes da piada (V3: ~2 s de silêncio com efeito sonoro).
10. **CTA binário** ("se sabia comente X, se não comente raios") = comentário de 1 palavra = muito comentário.

### Legenda
- 1 palavra por vez (às vezes 2), sincronizada.
- Branca, contorno preto fino, fonte arredondada bold. V1/V2 em minúscula; V3 com a 1ª letra maiúscula.
- ~68% da altura da tela, centralizada, nunca sobre o rosto.
- Nome da peça em **amarelo** ("ninho de", "toca de papelão", "Transiluminação").
- Texto extra na tela só para: número/medida, nome da peça, placa explicativa e CTA final.

### Imagem
- Muda a cada 2–4 s (corte ou câmera em movimento). Nunca parada.
- O que é falado acontece na tela, na mesma hora.
- Alterna plano geral → close → "visão por dentro" (V3: fundo azul quadriculado de diagrama).
- Recursos: rebobinar (◀◀) quando "tenta de novo", escurecer/P&B no desastre, régua para medidas, ícones ✗/✓.
- Um cenário só o vídeo todo (aquário, casa, sala de raio X).

---

## PARTE 2 — O nosso canal

- **Nicho:** engenharia do dia a dia.
- **Subnicho:** **a casa por dentro**: o que está escondido nas paredes, no chão e no telhado.
- **Nome:** *Por Dentro da Casa*
- **Piada repetida (nossa):** "E o pedreiro diz: deixa que eu resolvo." O pedreiro sempre propõe a gambiarra antes da solução certa.
- **Personagens fixos:** você (dono da casa, kit `homem`), o pedreiro (kit `construtor`), a engenheira (kit `engenheira`, só na virada).
- **Por quê:** todo mundo tem casa (público grande), gera comentário ("na minha casa tem isso!"), rende dezenas de vídeos e o kit já tem casas, canos, tanques, água e operários.
- **Próximos vídeos:** como a água sobe pra caixa d'água · por que o disjuntor desarma · por que a laje não cai · pra que serve o fio terra · por que o ralo volta água · por que a parede racha.

---

## PARTE 3 — Vídeo 1: "Por que o banheiro não fede?"

### Narração limpa (≈ 410 palavras ≈ 2:15 falando rápido, na faixa dos vídeos de referência)
```
Se você liga o vaso sanitário direto no cano do esgoto, o seu banheiro já funciona.
Mas no dia seguinte a casa inteira cheira a ovo podre.
É o gás do esgoto da rua, subindo pelo cano direto pro seu banheiro.
E o pedreiro diz: deixa que eu resolvo.
Ele tampa o cano com uma rolha. O gás não sobe. Mas também não desce mais nada.
Então você faz uma curva no cano, em formato de U.
A água que sobra fica parada no fundo da curva, e vira uma tampa.
O que você joga passa direto. Mas o gás não atravessa a água.
E bastam cinco centímetros de água pra segurar o esgoto da cidade inteira.
Esse é o sifão.
É por isso que sempre tem água no fundo do vaso. O sifão já vem dentro dele.
Mas você viaja um mês, e quando volta, o cheiro voltou.
A água do sifão do ralo evaporou. A tampa sumiu.
E o pedreiro diz: deixa que eu resolvo. E enche o ralo de cimento.
Então você só joga um copo de água no ralo de vez em quando. Pronto, tampa nova.
Agora alguém dá descarga no banheiro de cima.
A água desce no cano feito um pistão, e puxa o ar que está atrás dela.
Essa sucção chupa a água do seu sifão. Glub. E o cheiro volta.
E o pedreiro diz: deixa que eu resolvo. E proíbe o vizinho de dar descarga.
Então você liga um cano extra, que sobe até pelo menos trinta centímetros acima do telhado.
Agora, quando a água desce, o ar entra por cima, e ninguém rouba a água do seu sifão.
Esse é o tubo de ventilação. Aquele cano no telhado que parece não fazer nada.
E agora vem a parte que quase ninguém sabe.
A pia da cozinha manda gordura quente pro cano.
No cano frio, ela endurece, gruda na parede, e com os anos fecha tudo por dentro.
E o pedreiro diz: deixa que eu resolvo. E troca por um cano mais grosso.
Que entope um pouco mais devagar.
Então, antes do esgoto, você coloca uma caixa onde a água descansa.
A gordura boia e fica presa em cima. Só a água segue.
Essa é a caixa de gordura. E alguém precisa limpar ela de vez em quando. Esse alguém é você.
Então, se o seu banheiro fede, antes de chamar o pedreiro, joga um copo de água no ralo.
Se você já sabia disso, comenta sifão. Se não sabia, comenta ovo.
```

**O que mudou da v1:** números verificados na norma (5 cm, 30 cm); 4 piadas do pedreiro em vez de 3 (a 3ª da v1 não fazia sentido: a rolha já tinha saído); nova revelação "por isso sempre tem água no fundo do vaso"; tirei "o problema quase nunca é o vaso" (falso: vedação do vaso também causa cheiro); o final agora fecha a piada do pedreiro e dá uma dica útil.

### Versão para gravar (marcações)
`/` = pausa curta · `//` = pausa longa · **MAIÚSCULA** = ênfase
```
Se você liga o vaso sanitário DIRETO no cano do esgoto, / o seu banheiro já funciona. //
Mas no dia seguinte / a casa inteira cheira a OVO PODRE. //
É o gás do esgoto da rua, / subindo pelo cano / direto pro seu banheiro. //
E o pedreiro diz: / DEIXA QUE EU RESOLVO. //
Ele tampa o cano com uma ROLHA. / O gás não sobe. / Mas também não desce mais NADA. //
Então você faz uma curva no cano, / em formato de U. /
A água que sobra fica parada no fundo da curva, / e vira uma TAMPA. /
O que você joga passa direto. / Mas o gás / não atravessa a água. /
E bastam CINCO CENTÍMETROS de água / pra segurar o esgoto da cidade inteira. //
Esse é o SIFÃO. //
É por isso que sempre tem água no fundo do vaso. / O sifão já vem DENTRO dele. //
Mas você viaja um mês, / e quando volta, / o cheiro VOLTOU. /
A água do sifão do ralo EVAPOROU. / A tampa sumiu. //
E o pedreiro diz: / DEIXA QUE EU RESOLVO. / E enche o ralo de CIMENTO. //
Então você só joga um copo de água no ralo de vez em quando. / Pronto, / tampa nova. //
Agora alguém dá descarga no banheiro de CIMA. /
A água desce no cano feito um PISTÃO, / e puxa o ar que está atrás dela. /
Essa sucção CHUPA a água do seu sifão. / GLUB. / E o cheiro volta. //
E o pedreiro diz: / DEIXA QUE EU RESOLVO. / E PROÍBE o vizinho de dar descarga. //
Então você liga um cano extra, / que sobe até pelo menos TRINTA CENTÍMETROS acima do telhado. /
Agora, quando a água desce, / o ar entra por CIMA, / e ninguém rouba a água do seu sifão. /
Esse é o TUBO DE VENTILAÇÃO. / Aquele cano no telhado / que parece não fazer nada. //
E agora vem a parte / que QUASE NINGUÉM SABE. //
A pia da cozinha manda GORDURA quente pro cano. /
No cano frio, / ela endurece, / gruda na parede, / e com os anos / FECHA tudo por dentro. //
E o pedreiro diz: / DEIXA QUE EU RESOLVO. / E troca por um cano mais GROSSO. /
Que entope / um pouco mais devagar. //
Então, antes do esgoto, / você coloca uma caixa onde a água DESCANSA. /
A gordura BOIA e fica presa em cima. / Só a água segue. /
Essa é a CAIXA DE GORDURA. / E alguém precisa limpar ela de vez em quando. / Esse alguém / é VOCÊ. //
Então, se o seu banheiro fede, / antes de chamar o pedreiro, / joga um copo de água no ralo. //
Se você já sabia disso, / comenta SIFÃO. / Se não sabia, / comenta OVO.
```

### Como gravar
- **Celular**, gravador de voz, a um palmo da boca, levemente de lado (evita o "p" estourar).
- **Lugar abafado**: dentro do guarda-roupa ou com cobertor por perto. Sem ventilador ou geladeira ligada.
- **Energia de quem conta fofoca**, rápido, sorrindo. "Deixa que eu resolvo" sempre com a mesma voz (é a marca do canal).
- **Errou? Pausa 2 s e repete a frase inteira.** Eu corto os erros depois. Não precisa recomeçar o arquivo.
- 1 s de silêncio no começo e no fim. Formato: WAV, MP3 ou M4A.

### Plano de cenas (o que se move em cada uma)
| # | Fala | Tela |
|---|---|---|
| 1 | liga vaso direto | `homem` liga o cano do vaso no chão. Título **POR QUE O BANHEIRO NÃO FEDE?** |
| 2 | ovo podre | fumaça verde sobe do vaso, `homem` `surprised`, efeito `pretoebranco` + ícone alerta |
| 3 | gás da rua | casa em corte (`opacidade`), fumaça subindo pelo `tubo` desde a rua, seta pra cima |
| 4–5 | pedreiro + rolha | `construtor` `hammer` na rolha; água acumulando (`tanque` enchendo); ícone ✗; `tremor` |
| 6–8 | curva em U | `tubo` em U; água passa e fica no fundo; fumaça bate e volta |
| 9 | 5 cm | close no U, etiqueta **5 cm** |
| 10–11 | **SIFÃO** / água no vaso | destaque **SIFÃO**; câmera mostra o vaso por dentro (`opacidade`) com o U embutido |
| 12–13 | viagem / evaporou | `homem` sai com caixa (`carry`); nível do U desce; `vapor` sobe; ícone alerta |
| 14 | cimento | `construtor` despeja `concreto` no ralo; ícone ✗ |
| 15 | copo de água | `homem` despeja `agua`; ícone ✓; `transicao: flash` |
| 16–18 | descarga de cima | `sobrado` em corte; `agua` desce, `ar` puxado; U esvazia ("glub"); `tremor` |
| 19 | proíbe vizinho | `construtor` `shake_head` apontando pra cima; ícone ✗ |
| 20–22 | **TUBO DE VENTILAÇÃO** | `tubo` sobe acima do telhado, etiqueta **30 cm**; `ar` entra por cima; U continua cheio |
| 23 | virada | `engenheira` `point`, destaque **QUASE NINGUÉM SABE** |
| 24–25 | gordura | `fluxos` amarelos na pia; anel de gordura cresce no cano (`forma` com `anim escala`) até fechar |
| 26–27 | cano grosso | `construtor` troca o cano; anel cresce de novo, mais devagar; ícone ✗ |
| 28–30 | **CAIXA DE GORDURA** | `tanque` no quintal: camada amarela boiando, água azul seguindo pro esgoto; `homem` limpando |
| 31 | dica final | `homem` joga água no ralo, `cheer` |
| 32 | CTA | painel `pergunta`: **SABIA? COMENTA "SIFÃO" · NÃO SABIA? "OVO"** |

### Postagem
- **Título:** Por que o banheiro não fede? 🚽
- **Capa:** `homem` tampando o nariz + fumaça verde saindo do vaso. Texto: **POR QUE NÃO FEDE?**
- **Legenda do post:** "5 centímetros de água separam você do esgoto da cidade inteira. 🚽 #shorts #casa #obra #reforma #curiosidades"
- **Comentário fixado:** "Já sabia? Comenta SIFÃO. Não sabia? Comenta OVO 👇"

### Fontes (ABNT NBR 8160:1999, esgoto sanitário)
- 3.14 e 3.22: desconector com fecho hídrico veda a passagem dos gases.
- 4.2.2.1: todos os aparelhos sanitários devem ser protegidos por desconectores.
- 4.2.2.7: o fecho hídrico é ameaçado por evaporação, sucção e sobrepressão.
- 5.1.1.1 a): fecho hídrico com altura mínima de 0,05 m (5 cm).
- 4.3.6 b): ventilação no mínimo 0,30 m acima do telhado (2,00 m se a laje for usada).
- Figuras 6 e 7: "bacia auto-sifonada" (o vaso já tem sifão embutido).
- 4.2.6.1: caixa de gordura é **recomendada** (obrigatória só se a prefeitura/concessionária exigir).
- Cheiro de ovo podre = gás sulfídrico, comum no esgoto.

---

## PARTE 4 — Produção (honesto)

**Testado aqui:** o kit instala e renderiza nesta máquina.

**O que o kit faz sozinho:** cenas 3D low-poly, câmera, personagens, fluxos (água, fumaça, ar), legenda 1 palavra por vez, títulos, ícones, etiquetas, P&B, zoom, tremor, transição flash, capa.

**Limites do kit:**
- O visual é **mais simples que o do vídeo do raio X** (bonecos e cenários mais básicos, ver o exemplo do asfalto). A força vai estar no roteiro e no ritmo.
- **Não tem música:** eu misturo uma trilha sem direitos autorais na edição final (ffmpeg).
- **Não tem rebobinar:** posso fazer na edição final ou trocar por `tremor` + P&B.
- **Legenda amarela só nas palavras-chave:** o kit destaca a palavra falada, mas não palavras específicas; ajusto o motor se quiser esse detalhe.
- Não tem vaso/pia prontos: monto com `forma` e `tubo`.

**Fluxo:** você grava → eu corto os erros → Whisper marca cada palavra → monto as 32 cenas → confiro quadro a quadro → renderizo → mixo música → entrego vídeo, capa e texto do post.
