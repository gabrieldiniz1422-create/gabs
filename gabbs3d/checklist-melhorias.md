# Checklist de melhorias: análise do vídeo "Ponte"

Como foi feita a análise:
- Assisti 1 frame por segundo do vídeo inteiro.
- Medi o movimento da imagem e comparei com os 3 vídeos de referência.
- Transcrevi o áudio final com Whisper para ver se a voz é entendida.

## Visual
- [ ] **Gancho fraco:** de 0 a 3s só aparece uma tábua caindo, sem personagem e sem ação. → O primeiro frame já tem que mostrar o mascote e a situação absurda em movimento.
- [ ] **Mascote some:** ele fica fora de cena em cerca de 60% do vídeo (0:16–0:57 e 1:05–1:39). Quando aparece, está pequeno. → Colocar o mascote em quase todo plano, com closes de reação.
- [ ] **Mascote sem expressão:** olhos e boca ficam fixos. → Fazer rostos de susto, choro e alegria, com gota de suor, "?" e "!".
- [ ] **Câmera parada demais:** o movimento médio é **5,4**, contra **8,4** nas referências (36% menor). → Mais aproximação, órbita e mudança de enquadramento a cada 1–2s.
- [ ] **Composição vazia:** em muitos planos, metade da tela é só água ou céu. → Enquadrar mais fechado, com o objeto no centro da tela.
- [ ] **Cenário pobre e repetitivo:** é sempre o mesmo rio. → Acrescentar vizinhança, rua, pessoas e objetos.
- [ ] **Iluminação chapada e água com cara de plástico.** → Sombras visíveis, sombra de contato nos cantos e materiais melhores.
- [ ] **Planos que não dá para entender sem o áudio:**
  - viga (0:26–0:31): as setas ficam cortadas na borda;
  - drenagem (1:05–1:09): só uma superfície cinza com setas soltas;
  - barreira (1:27–1:30) e apoio de borracha (1:33–1:35): não se lê o que está acontecendo.

  → Testar cada plano com a pergunta "dá pra entender sem som?".
- [ ] **Falta mostrar o "É por isso que…"** com uma cena do mundo real.
- [ ] **Faltam recursos das referências:** tela dividida com analogia, avanço rápido (▶▶) e filtro de cor na hora do erro.
- [ ] **Casa em corte quase não foi usada.** Na casa, ela tem que estar em quase todo plano: parede cortada mostrando o interior e o chão cortado mostrando a fundação.

## Texto e legenda
- [ ] **O rótulo do termo invade a cena seguinte** (0:30–0:32 e 0:42–0:43). → Ele tem que sair junto com a frase.
- [ ] **Pílulas pequenas demais** (texto de 38px). → Aumentar para cerca de 46px.
- [ ] **Nome do canal e @ provisórios.** → Trocar para **gabbs3d**.

## Áudio
- [ ] **Voz sintética e robótica:** o Whisper entendeu 96% das palavras, mas ouviu "viga" como "vida" 3 vezes, e também errou "empoça", "enverga" e "mureta". → Usar a sua narração.
- [ ] **Trilha gerada por código, simples demais.** → Usar uma trilha real livre de direitos.
- [ ] **Efeitos sonoros sintéticos.** → Usar um banco de efeitos reais (splash, quebra, pop, whoosh).

## Formato
- [ ] **Duração de 1:49**, contra cerca de 3:00 nas referências. → Roteiro de cerca de 550 palavras.
- [ ] **O final não tem tela de encerramento com o perfil.**

## O que funcionou (manter)
- Legenda palavra por palavra sincronizada com a voz, com o termo destacado.
- Efeito de rebobinar depois de cada erro.
- Rótulo grande do termo técnico e pílulas de contexto.
- Fórmula do roteiro: erro → solução → "Isso se chama…".
- CTA no final com "comenta [palavra]".
