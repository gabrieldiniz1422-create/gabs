# Engenharia reversa — vídeos "Desmontando o Mundo"

Vídeos analisados (TikTok, 576x1024, 30fps, ~3 min cada):
- **V1** Encanamento (177s) · **V2** Porão (183s) · **V3** Poste/eletricidade (182s)

Os vídeos foram vistos frame a frame (1 por segundo) e o áudio foi transcrito com timestamps por palavra. As transcrições estão em `transcricoes/`.

---

## 1. O formato em uma frase
**"Construa X do zero, errando."** O vídeo monta um objeto do cotidiano peça por peça. Cada peça nasce de um problema que a versão anterior causou. É um explicativo em 3D low-poly com um mascote que se dá mal, narração rápida e legenda de uma palavra por vez.

---

## 2. Roteiro: a fórmula exata

### Gancho (0–10s)
> "Se você **[faz a versão ingênua]**, você não tem **[X]**. Você tem **[resultado absurdo e engraçado]**."

- V1: "...você não vai ter um banho. Você vai ter criado um **aquário**."
- V2: "...você não tem um porão. Você tem uma **casa se mudando pro subsolo**."
- V3: "...você não tem iluminação em casa, você tem um **show de luzes no bairro**."

Em seguida vem "Isso porque...", que explica o erro numa frase.

### Loop principal (repete 8–12 vezes, ~12–17s cada)
1. **Problema:** "Mas agora / Mas quando / Mas um dia..." e uma consequência visual (quase sempre ruim para o mascote).
2. **Solução:** "Então você..." e a descrição física da peça, sem jargão.
3. **Nome técnico:** "**Esse é o [termo].**" Frase curta e isolada, que vira o momento-chave.
4. **Ponte com a vida real (opcional, em ~metade dos loops):** "**É por isso que** [coisa que você já viu e nunca entendeu]."
   - "É por isso que tem casa com um cano saindo do telhado."
   - "É por isso que vala funda de obra tem aquelas escoras atravessadas."

Contagem de "Esse é...": V1 = 9, V2 = 12, V3 = 11.

### Reta final (~15s antes do fim)
- Lista rápida de itens extras sem loop: "Coloque um X pra..., um Y pra..., um Z pra...".
- Fecho com piada: "E agora você pode finalmente tomar seu banho em paz. / Meu Deus, banho de capacete?"

### CTA (últimos ~8s)
> "Parabéns! Você fez/construiu/criou [X]! E se você aprendeu algo, **comenta '[palavra do tema]'** e segue [canal]."

A palavra muda a cada vídeo ("cano", "choque", "Zé Parafuso"). Isso puxa comentários e também serve para medir quem assistiu até o fim. No V3 o CTA cita o vídeo anterior ("achou mais difícil que o telhado?"), o que cria uma série.

### Regras de escrita observadas
- Sempre na **2ª pessoa** ("você bota", "você cava"): o espectador é quem constrói.
- Frases de **2,4–3,1s** em média. Uma ideia por frase.
- Os conectores fixos dão o ritmo: *Se você → Isso porque → Então você → Esse é → É por isso que → Mas...*
- Humor físico a cada 2–3 loops: o mascote se afoga, é soterrado, toma choque, a caixa d'água transborda no forro ("o forro decide tomar banho junto com você").
- Nenhuma introdução ("olá, hoje vamos..."). Começa direto no gancho.

---

## 3. Narração

| Métrica | V1 | V2 | V3 |
|---|---|---|---|
| Palavras | 629 | 602 | 563 |
| Velocidade | **218 ppm** | **204 ppm** | **190 ppm** |
| Pausa média entre frases | 0,39s | 0,41s | 0,48s |

- É **rápida**: um locutor comum fala ~150 ppm. Quase não há silêncio; as pausas são cortes secos de respiração.
- O tom é de conversa, de quem conta um caso. O termo técnico ("Esse é o sifão") sai mais lento e com ênfase.
- Tem **trilha de fundo** contínua ~10 dB abaixo da voz (fala ≈ −16 dB, pausas ≈ −28 dB). Ela é discreta e não compete com a voz.
- Roteiro de ~600 palavras para 3 minutos.

---

## 4. Legendas (o elemento mais característico)

**Camada 1: palavra por palavra**
- Mostra **uma palavra por vez**, sincronizada com a voz (estilo karaokê sem acumular).
- Fonte sans geométrica **extra-bold** (parecida com Montserrat ExtraBold/Black), em Title Case.
- Cor branca com **contorno preto fino e sombra**.
- Posição: centro horizontal, a **~69% da altura** (acima da UI do TikTok e abaixo da ação).
- Tamanho: ~6% da altura da tela.
- Quando a palavra é **o termo técnico**, ela fica **amarela** (ex.: "Sifão", "Boia", "Extravasor").

**Camada 2: rótulo de termo (o "carimbo")**
- Aparece junto com o "Esse é o ___": o termo em **CAIXA ALTA, amarelo, contorno marrom-escuro grosso, levemente inclinado (~-5° a -10°)** e com leve curvatura.
- Fica **perto do objeto 3D** ou no topo do frame. Aparece com pop/escala e permanece de 2 a 4s.
- Exemplos: "SIFÃO", "CAIXA D'ÁGUA", "REFORÇO DA FUNDAÇÃO", "TRANSFORMADOR".

**Camada 3: pílulas de contexto (aparecem no V3, que é o mais recente)**
- Cápsula branca arredondada com bolinha colorida e texto pequeno em caixa alta: "• FIO NO CONCRETO", "• VENTO FORTE", "• SÓ APOIADA", "• 13.800 VOLTS", "• SEM SOL: ACESA".
- A borda tem cor semântica (vermelho = problema, verde = ok, azul = neutro).
- Também há cards de info: "8.494 VOLTS → 220", um mini gráfico "mesma potência 127V vs 13.800V" e senoides trifásicas.

---

## 5. Visual 3D

- **Estilo:** low-poly limpo, cores chapadas e saturadas, sombras suaves e céu azul com nuvens low-poly. O look é de render **Blender EEVEE** (ou Unity/Unreal com shader toon leve).
- **Corte em seção (cutaway):** quase todo plano mostra o interior. Casa sem parede, chão cortado mostrando a terra em camadas, canos dentro do solo, porão em corte lateral.
- **Materiais translúcidos/"fantasma"** para mostrar o que está escondido: canos de vidro, paredes semitransparentes e a peça-chave destacada com glow (o "U" azul do sifão).
- **Código de cores fixo:**
  - azul = água limpa
  - bege/amarelo brilhando = esgoto ou fluxo
  - **nuvem verde = cheiro**
  - **setas vermelhas = força/peso**
  - setas azuis = água/movimento
  - bolinhas amarelas = elétrons
- **Fluxo animado:** linhas tracejadas que andam dentro dos canos e setas que pulsam.
- **Mascote:** boneco low-poly com proporções de brinquedo de madeira (corpo-cápsula, juntas aparentes), sempre presente como "você". Ele reage com expressões simples (boca, sobrancelha, gota de suor, "?" na cabeça, notas musicais).

---

## 6. Câmera e montagem

- Quase **não há corte seco**: são planos longos com a câmera em movimento constante. A detecção de cena achou só 11 a 36 cortes "duros" por vídeo, mas o enquadramento muda a cada **1–3s**.
- Movimentos padrão:
  - **Push-in** (dolly até o detalhe) quando nomeia a peça.
  - **Pull-out / plano geral** da casa em corte para "resetar" o contexto entre os loops.
  - **Órbita lenta** em volta do objeto, e **travelling vertical** seguindo o fluxo (água descendo, ar subindo, poste até o fio).
  - **Close no rosto** do mascote para as reações.
- **Tela dividida horizontal** para comparações e analogias: em cima o fenômeno, embaixo a analogia. Ex.: sifão sendo sugado com o boneco tomando refri de canudo; usina com a lâmpada.
- A cada loop o cenário evolui: a peça nova **fica** na cena. No fim, o plano geral mostra tudo montado.

---

## 7. Efeitos recorrentes (catálogo)

| Efeito | Quando | Como |
|---|---|---|
| **Rewind VHS** | Depois de um "fail", para voltar e consertar | Ícone ◀◀ no canto superior esquerdo, linhas horizontais brancas (scanlines) e a cena recuando rápido. Aparece ~5–8 vezes por vídeo. |
| **Fast-forward** | Passagem de tempo (dias sem água, caixa enchendo) | Ícone ▶▶ no canto superior direito |
| **X vermelho** | Conceito errado | X grande sobre a cena (V3: "a usina não manda elétrons") |
| **Check verde** | Solução certa | ✓ verde em cima da peça |
| **Tint de cor** | Cena "debaixo d'água" ou erro | Filtro azulado ou avermelhado na tela inteira |
| **Desastre cômico** | Consequência do erro | Boneco afogando, soterrado, raio-X de esqueleto no choque, fumaça, fogo |
| **Partículas** | Água, poeira, faíscas, espuma | Pequenas, low-poly e brilhantes |
| **Confete** | "Parabéns" | Chuva de confete no plano geral final |
| **Ícones de UI** | Dinheiro, sinal | "R$ ???", barras de sinal, relógio |

---

## 8. Fechamento padrão (últimos ~12s)
1. O mascote faz algo bobo (banho de capacete).
2. "Parabéns!" com confete e um plano geral do objeto completo.
3. Título do tema em amarelo inclinado no topo ("ENCANAMENTO", "PORÃO").
4. Sobre o título entra o "COMENTA 'X'". O mascote aparece **acenando grande** na parte de baixo e o nome do canal vem em texto branco.
5. No V2 há um gancho extra: o trailer de um jogo próprio ("JOGO EM BREVE"), o que leva a marca para fora do vídeo.

---

## 9. Mapa de tempo (V1, como referência)
| Tempo | Bloco | Termo |
|---|---|---|
| 0–10s | Gancho: aquário | — |
| 10–24 | Ralo ligado ao cano da rua | Encanamento de esgoto |
| 24–43 | Cheiro sobe → curva com água | Sifão |
| 43–66 | Descarga suga o sifão → cano até o telhado | Ventilação |
| 67–83 | Falta água → caixa no alto | Caixa d'água |
| 83–111 | Transborda → boia / sobra sai fora | Boia, Extravasor ("ladrão") |
| 111–126 | Furou o cano → torneira de fechar | Registro |
| 126–142 | Gordura entope | Caixa de gordura |
| 142–160 | Chuva volta pelo ralo | Rede pluvial |
| 160–173 | Piada + Parabéns + CTA | — |

---

## 10. Pipeline sugerido para o nosso canal

1. **Pauta:** escolher um objeto do cotidiano que tenha 8–12 "peças escondidas" (ver lista abaixo).
2. **Roteiro** de ~600 palavras usando o template da seção 2. Cada "Mas..." tem que gerar uma cena visual engraçada.
3. **Voz:** gravar ou gerar por TTS a ~200 ppm e cortar respirações e silêncios.
4. **Timestamps:** rodar Whisper com word timestamps no áudio. Isso gera automaticamente a legenda palavra por palavra e os marcadores de "Esse é o ___", que viram o pop do rótulo amarelo.
5. **3D:** Blender (EEVEE), com um kit de assets low-poly reutilizável (casa em corte, terreno em camadas, canos, mascote rigado). O mesmo cenário base serve para vários episódios, como eles fazem com a casa.
6. **Animação** guiada pelos timestamps: cada frase vira um bloco de câmera.
7. **Pós:** legendas, rótulos, pílulas, rewind e confete. Dá para fazer no After Effects/CapCut ou gerar por script (ffmpeg/Remotion) a partir do JSON do Whisper.
8. **Formato:** 1080x1920, 2:50–3:00, CTA "comenta [palavra]".

---

## 11. Como diferenciar (não copiar)
- **Mascote próprio:** não usar boneco amarelo de capacete. Criar personagem, paleta e silhueta próprios.
- **Nome e bordão próprios:** não usar "Desmontando o Mundo" nem "Esse é o ___" literal. Vale manter a estrutura com outra frase-assinatura.
- **Identidade de legenda própria:** outra fonte e outra cor de destaque (o amarelo é a marca deles).
- **Ângulo de nicho:** áreas que eles ainda não cobrem, ou outro recorte (ex.: "por que quebra", custos reais, carros, cozinha, corpo humano, celular).

## 12. Ideias de temas no mesmo molde
Caixa de descarga · Geladeira · Ar-condicionado · Elevador · Semáforo · Ponte · Prédio (fundação → estrutura) · Fossa séptica · Poço artesiano · Telhado (eles já fizeram) · Estrada/asfalto · Placa solar · Chuveiro elétrico · Fechadura · Hidrômetro · Pneu · Avião (asa, trem de pouso) · Barragem · Metrô
