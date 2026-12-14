# Camelo 1:30 — produção enxuta (Blender só no necessário)

## Regra
- **Blender (B):** só o que precisa ser 3D de verdade: o camelo, o deserto e os cortes internos.
- **Edição (E):** todo o resto: legenda, labels, setas, ícones, zoom/pan de câmera, rebobinar, flash, areia, confete, calor.
- Renderizar em **1440×2560** (maior que o 1080×1920 final) para fazer push-in/pan na edição sem perder qualidade.
- **EEVEE**, 64 amostras, Freestyle 1.2 px (ou modificador Line Art), toon de 2–3 tons.

## Assets (não modelar do zero)
- Camelo low-poly rigado: Quaternius (Animated Animal Pack), Poly Pizza ou Sketchfab (licença CC0/CC-BY).
- Vaca low-poly: mesmo pack.
- Deserto: plano com ruído (Displace) + dunas + 3–4 cactos/pedras low-poly + céu em gradiente.
- Animações: andar e parado do próprio pack; o resto é keyframe simples (escala, posição, cor).

## Shot list

| # | Narração | Tipo | O que fazer |
|---|---|---|---|
| 1 | Gancho: vaca no deserto → carne-seca | B + E | Vaca no deserto (render 3 s). "Secar" = keyframe de escala/cor encolhendo. Ondas de calor e ◀◀ na edição |
| 2 | Isso porque… sua e seca | E | Reaproveitar o shot 1 + gotas de suor (overlay 2D) |
| 3 | Termostato flexível | B + E | Camelo parado no deserto (render 5 s em loop). Termômetro 41°/34° como card 2D, sol→lua como troca de cor na edição |
| 4 | Corcova | B | Camelo com pele transparente mostrando gordura amarela que corre e se junta na corcova (keyframe de shape/escala). Render 6 s |
| 5 | "E não, ela não guarda água" | E | Freeze-frame do shot 4 + ❌ + gota d'água riscada |
| 6 | Hemácias ovais | E | **Tudo 2D**: bolinhas redondas estourando vs ovais esticando (After Effects/CapCut com formas). Fundo: blur do camelo |
| 7 | 100 litros em 10 min | B + E | Camelo bebendo num oásis (render 4 s), ▶▶ + card "100 L / 10 MIN" |
| 8 | Tempestade de areia | B + E | Close do rosto do camelo (render 4 s). Areia = overlay de stock; narina e pálpebra = 2 keyframes simples no Blender |
| 9 | Pata almofadada | B | Close da pata pisando na areia, comparação com casco de cavalo afundando (split screen). Render 2 × 3 s |
| 10 | Rajada (nariz, calos, cacto) | E | 3 freeze-frames/zooms de renders já feitos + pop de ícones |
| 11 | Atravessa o deserto… cospe | B + E | Camelo andando na duna (render 5 s, reaproveitar ciclo de andar). Cuspe = respingo 2D + leve tremida |
| 12 | Parabéns + CTA | E | Último render + confete (overlay) + título "COMENTA 'DESERTO'" + nome Zoolândia |

## Render total
- Cerca de **40 s de 3D** (≈1.200 frames) → com GPU, **~1 h** no EEVEE. Sem GPU, 5–10 h.
- O resto do 1:30 vem de reaproveitamento, freeze-frames e 2D na edição.

## Edição (CapCut / After Effects)
- Câmera: keyframes de escala/posição (push-in, pan) com ease-in-out.
- Legenda automática de 1 palavra, fonte bold arredondada, contorno; termo em amarelo.
- Templates reutilizáveis: label amarelo com pop, pílula branca, card de número, ✔/❌, ◀◀ VHS, flash branco.
- SFX: whoosh em todo movimento, pop nos labels, fita no rebobinar, splash, ding no ✔.
