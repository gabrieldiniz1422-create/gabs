# Engenharia reversa: 3 vídeos de referência

Os três vídeos são do mesmo canal. Os temas são:
1. **Humanville**: 20 humanos num aquário viram uma civilização.
2. **Storm Chaser**: um caminhão que vira um blindado contra tornado.
3. **Drone**: um drone montado do zero.

## 1. Especificações técnicas

| Item | Valor |
|---|---|
| Formato | 9:16 vertical, 720x1280, 30 fps |
| Duração | 92 a 106 s, ou seja, cerca de 1min30 de conteúdo e 4 s de outro |
| Locução | Inglês, voz única, ritmo de **3,4 a 3,9 palavras/s** (rápido) |
| Áudio | -14 LUFS (padrão de rede social). Música de fundo contínua, praticamente sem silêncio, e SFX por ação |
| Cortes | Quase nenhum corte seco: de 3 a 8 em 90 s. A câmera é contínua num único cenário 3D |
| Marca d'água | Ícone do Instagram com @handle, pequeno, no canto superior direito, fixo |
| Outro | Cerca de 4 s com a tela escurecida e o logo do Instagram pulsando (branco, depois gradiente, depois branco) com o @ |

## 2. Estrutura do roteiro (o mais importante)

Os três usam a mesma fórmula, que chamei de **"Problema → Gambiarra → Novo problema"**:

```
GANCHO:  "If you [ação simples], you have [objeto]."  (0–3 s)
LOOP (×6 a 10):
   "But [algo dá errado / limitação]."
   "So you [solução concreta e visual]."
   "That's the [NOME TÉCNICO]."          ← vira título amarelo na tela
FECHO:   resultado extremo ("250 mph... doesn't move an inch")
         + "And that's how..." (corta no meio = loop pro replay)
```

Variações observadas:
- **Narrativa (Humanville)**: em vez de nomear peças, cada loop é uma escalada absurda (economia, chefe, guerra, religião, fuga). O final volta ao começo: abre com "one human" e fecha com "one human left". É um **loop perfeito** para o vídeo rodar de novo.
- **Técnico (Storm Chaser e Drone)**: cada "So you..." adiciona uma peça. O objeto evolui visualmente diante do espectador.

Regras de escrita:
- Use **2ª pessoa ("you")** o tempo todo, para que o espectador seja quem constrói.
- As frases têm de 4 a 12 palavras. Não há introdução, contexto nem "hoje vamos ver".
- Cada frase precisa ter **uma imagem correspondente** na tela.
- Use **comparações do cotidiano** para números e conceitos: "grosso como 5 celulares empilhados", "pesa como 4 carros", "escorrega como copo em mesa molhada", "como estaca de barraca", "você vira um fidget spinner".
- Inclua um **callback**: algo do início volta depois com outro significado ("aquele fidget spinner agora é seu volante").
- Escale o conflito. Cada solução cria o próximo problema, e o espectador nunca chega a um "fim" antes dos 90 s.
- O conflito aparece a cada **6 a 10 s**, mais ou menos. Esse é o batimento de retenção.

## 3. Estilo visual

- **3D com shader cartoon (toon/cel shading) e contorno preto**, parecendo desenho 2D com textura de papel e granulação leve. As cores são dessaturadas e quentes, como numa HQ ilustrada.
- **Um único cenário** por vídeo (quintal com mesa de piquenique, estrada rural, quarto com aquário). O objeto central fica no meio, e a câmera só passeia.
- **Câmera sempre em movimento**: dolly-in lento, órbita e push-in nos detalhes. Para detalhes internos usa zoom "macro" (motor por dentro, chip do giroscópio, estaca entrando no solo em corte).
- **Montagem in-place**: peças surgem, encaixam ou são removidas com animação rápida (pop/scale). A mão gigante do "você" ou do alien aparece de cima no Humanville.
- **Símbolo ⏩ (fast-forward)** no topo indica passagem de tempo, como acelerar a construção.
- **Corte transversal** quando precisa mostrar algo invisível (solo, interior do vidro).

## 4. Legendas e textos na tela

São duas camadas.

**A) Legenda da fala** (o tempo todo):
- Mostra **1 a 2 palavras por vez**, sincronizadas palavra a palavra (estilo karaokê/CapCut).
- Fonte sans geométrica bold (tipo Poppins/Montserrat SemiBold), **branca, minúscula, com sombra suave**, sem caixa de fundo.
- Fica **no centro da tela**, um pouco abaixo do meio (por volta de 65 a 70% da altura), e não embaixo.
- Tamanho médio, sem pop exagerado e sem emojis.

**B) Títulos ou rótulos-chave** (só nos "That's the X"):
- Mostram a palavra do conceito em **MAIÚSCULA, amarelo-ouro com contorno marrom escuro e sombra**, numa fonte display bem grossa.
- Aparecem com pop (scale-in com overshoot), ficam de 1 a 2 s e encolhem ou somem. Exemplos: STORM CHASER, IMAX TURRET, SKIRTS, ESC, BRAIN, GYROSCOPE, GPS, DRONE.
- O mesmo estilo vale para números: "×2 POWER", "8,000 TIMES/SEC", "250 mph", e EF5 em vermelho.
- **Balões de fala** em estilo HQ para personagens (I'M THE BOSS!, HE LOCKED US IN!) e ícones explicativos (🍕→👟 na placa TRADE).
- Há **setas e diagramas** animados sobre o 3D: setas de rotação azul/laranja nos props, setas de força, cone de câmera e o rótulo "SLOW MOTION".

## 5. Ritmo e edição

- Um evento visual novo acontece a cada **1 a 3 s**: peça nova, movimento de câmera, rótulo ou diagrama.
- Os rótulos amarelos aparecem a cada **~10 s**, porque marcam o fim de cada loop.
- Não há "respiro": a locução emenda uma frase na outra com pausas de 0,3 a 0,5 s.
- Música de fundo leve e constante (tom curioso, tipo lo-fi ou pizzicato), abaixo da voz.
- **SFX em toda ação**: encaixe, solda, whoosh, impacto, vento. É o que faz a animação parecer "física".
- O final é abrupto ("And that's how...") e entra direto no outro de 4 s, o que ajuda no replay.

## 6. Pipeline para produzir os nossos

1. **Tema**: "Como [objeto/sistema] funciona se você construir do zero" ou "o que acontece se [premissa absurda]". Escolha objetos com 6 a 10 "camadas" de problema e solução. Exemplos: geladeira, submarino, foguete caseiro, elevador, cafeteira espresso, freio ABS, ar-condicionado, formigueiro de humanos numa ilha.
2. **Roteiro** (~320 a 370 palavras): use o template da seção 2, liste os loops e marque o NOME de cada um.
3. **Locução**: gravação própria ou TTS (ElevenLabs etc.), com ritmo de 3,5 palavras/s e tom de narrador curioso, sem forçar empolgação.
4. **Storyboard**: uma linha por frase, com câmera, ação no objeto, rótulo e SFX.
5. **Animação 3D**: Blender com shader toon e Freestyle/Line Art para o contorno preto, mais um overlay de textura de papel. Assets low-poly simples. Um cenário só.
   - Alternativa mais barata: imagens geradas por IA no mesmo estilo, animadas com image-to-video e parallax. A sensação de "construção contínua" fica menor.
6. **Edição** (CapCut ou Premiere/AE): legenda automática de 1 a 2 palavras por vez, centralizada, títulos amarelos com pop, setas, música a -20 dB sob a voz, SFX, mix final em -14 LUFS.
7. **Outro**: 3 a 4 s com fundo escurecido e o nosso @.

## 7. O que é nosso e o que não copiar

- **Pode usar**: a fórmula narrativa (problema, solução, nome), o formato de legenda e o ritmo. São padrões de linguagem, não propriedade.
- **Não copiar**: os temas específicos (Humanville, storm chaser, drone com essas mesmas etapas), o alien verde, o @ e as frases deles.
- **Para diferenciar**:
  - Crie um mascote ou uma "mão" própria (ex.: um robô ajudante).
  - Use uma paleta de cor própria para os títulos (ex.: ciano ou laranja, em vez do amarelo).
  - Tenha um bordão de fechamento próprio, em vez de "And that's how...".
  - Faça em português, porque há pouco concorrente nesse formato.
