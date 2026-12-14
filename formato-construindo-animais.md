# Formato — "Construindo um Animal" (adaptado do Desmontando o Mundo)

Mesma fórmula, ritmo, legenda, câmera e efeitos do original (ver `engenharia-reversa-desmontando-o-mundo.md`).
Mudanças: **tema = construir um animal**, **sem mascote**, **line art fininha** em tudo.

---

## 1. O que muda

| Original | Versão animal |
|---|---|
| Mascote de capacete sofre os desastres | **Sem personagem.** O próprio animal "em construção" sofre (desmaia, incha, cai) |
| Casa em corte | **Animal em corte / raio-X**: pele semitransparente mostrando ossos, coração, vasos, traqueia |
| "Você coloca um cano" | "Você coloca um coração / uma válvula / uma pele" — peças **encaixam voando** no corpo (snap + pop) |
| Cenário casa/rua | Habitat low-poly (savana, oceano, floresta, gelo) |
| Fechamento com mascote comemorando | Animal pronto fazendo algo marcante + confete |

## 2. Estética (line art fininha)

- 3D low-poly com cores chapadas/saturadas (mesma vibe).
- **Contorno fino escuro (1–1,5 px em 1080p)** em todos os objetos e silhuetas internas, cor marrom-escuro/azul-escuro (#2B2118 ou #1E2A3A), não preto puro.
- Sombreamento simples (toon de 2–3 tons) pra a linha ler bem.
- Órgãos internos em cores "de livro de biologia": sangue vermelho, veias azuis, ossos creme, músculo rosa, ligamento amarelo.
- Fluxos animados: sangue = bolinhas vermelhas correndo nos vasos; ar = partículas brancas; calor = ondinhas laranjas.

**Como fazer a linha:**
- Blender: modificador **Line Art** (Grease Pencil) ou **Freestyle** (thickness 1.0–1.5, crease 140°) + material Toon/Shader to RGB no EEVEE.
- Alternativa: shader de outline invertido (inverted hull, espessura 0.003–0.005).
- Unity/Unreal: post-process de edge detection (depth + normal) com espessura 1 px.

## 3. Gráficos (iguais ao original)

- Legenda 1 palavra por vez, centro, bold arredondada branca com contorno; **termo técnico em amarelo**.
- Label grande amarelo com contorno ("VÁLVULAS DA JUGULAR") com pop perto da peça.
- Pílulas brancas de dado ("● 11 KG", "● 2X SUA PRESSÃO", "● 50 CM").
- Cards brancos para comparações (coração humano vs girafa, pressão em mmHg).
- ✔ verde quando funciona, ❌ vermelho quando falha.
- Rebobinar VHS (◀◀) depois de cada "desastre".

## 4. Câmera e efeitos

Igual ao original: plano contínuo, push-in no órgão, pull-out pro animal inteiro, órbita lenta, aéreo do habitat, flash branco, rebobinar/avançar, partículas, confete no fim.
Sem mascote, os "closes de reação" viram **close no olho do animal** (piscando, revirando ao desmaiar).

## 5. Voz (estilo)

- **Masculina jovem, animada, tom de "amigo explicando"**, sorriso na voz, sem tom de professor.
- **~210 palavras/min**, sem respiro entre frases (cortar silêncios na edição).
- Ênfase/subida no termo técnico ("Essa é a **pressão alta** da girafa") e leve pausa dramática antes das piadas ("e a cabeça vira... uma panela de pressão").
- Frases "Mas…" com tom de problema; "Então você…" com tom de solução, mais confiante.
- **ElevenLabs (sugestão):** modelo Multilingual v2/v3, Stability 35–45, Similarity 75–80, Style 30–45, Speaker boost ON, Speed 1.10–1.15. Gerar por bloco (problema→solução) e juntar, pra manter energia.
- Gravação própria: microfone perto, gravar 10% mais lento do que o final e acelerar; compressor forte + de-esser; normalizar −14 LUFS.

## 6. Episódios sugeridos

1. Girafa (roteiro pronto) · 2. Baleia · 3. Polvo · 4. Pinguim · 5. Elefante · 6. Camelo · 7. Morcego · 8. Pica-pau · 9. Tubarão · 10. Beija-flor

## 7. Roteiro 01 — Girafa (shot list)

Narração limpa: `roteiros/01-girafa-narracao.txt` (626 palavras ≈ 3:00).

| Bloco | Visual | Label |
|---|---|---|
| Gancho | Cavalo low-poly, pescoço estica até a copa da acácia; olhos reviram, desmaia de lado → ◀◀ | — |
| Coração | Raio-X do peito, coração pequeno sai, coração grande encaixa; sangue sobe pelo pescoço; card "11 KG / 2X SUA PRESSÃO" | PRESSÃO ALTA |
| Pernas | Pernas incham como balão → pele aperta, sangue sobe; pílula "NASA" | MEIA DE COMPRESSÃO |
| Beber/cérebro | Cabeça desce, sangue despenca, cabeça treme vermelha → portinhas abrem/fecham nas veias | VÁLVULAS DA JUGULAR |
| Ligamento | Pescoço cai cansado → faixa amarela elástica estica da nuca às costas | LIGAMENTO NUCAL |
| Vértebras | Pescoço reto travado ❌, pescoço mole ❌ → 7 vértebras grandes encaixam; comparação lado a lado com pescoço humano | VÉRTEBRAS CERVICAIS |
| Respiração | Partículas de ar indo e voltando no tubo, ar "cinza" voltando → tubo afina, respiração lenta; mini snorkel comprido | ESPAÇO MORTO |
| Língua | Acácia com espinhos, língua enrolando; sol batendo, língua vermelha → fica roxa | LÍNGUA PREÊNSIL |
| Manchas | Corpo com onda de calor laranja → manchas surgem com vasos embaixo soltando calor | JANELAS TÉRMICAS |
| Beber | Pernas abrem, leão aparece no mato → corta pra girafa comendo folhas, relógio ▶▶ dias | HIDRATAÇÃO PELAS FOLHAS |
| Coice | Leão pula → casco "prato" encaixa, coice, leão voa | COICE |
| Rajada | Ossicones, cílios, olhos no alto encaixando rápido com pop | — |
| Final | Filhote cai 2 m (câmera acompanha a queda, quica), "Bem-vindo ao mundo!" → girafa adulta na savana ao pôr do sol + confete + "COMENTA 'PESCOÇO'" | — |
