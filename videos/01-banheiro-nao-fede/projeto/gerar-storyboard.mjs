// Storyboard "Por que o banheiro não fede?" — gerado a partir das frases da narração.
// Rode: node projects/banheiro/gerar-storyboard.mjs
import fs from 'node:fs';
const DIR = 'projects/banheiro';
const F = JSON.parse(fs.readFileSync(`${DIR}/frases.json`, 'utf8'));
const ini = (n) => F[n].inicio;
const DUR = 124.6;

// ---------- cortes (início de cada cena = início da frase) ----------
const cortes = [0, 1, 2, 3, 4, 6, 7, 8, 9, 11, 12, 13, 15, 16, 18, 19, 20, 22, 23, 24, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 39, 40, 42, 43, 45, 46];
const T = cortes.map((n, i) => (i === 0 ? 0 : Math.round((ini(n) - 0.08) * 100) / 100));
const S = [];
let k = 0;
const add = (c) => { const a = T[k], b = k + 1 < T.length ? T[k + 1] : DUR; S.push({ inicio: a, fim: b, ...c }); k++; return [a, b]; };
const tempo = () => [T[k], k + 1 < T.length ? T[k + 1] : DUR];

// ---------- helpers ----------
const fo = (id, tipo, tamanho, pos, cor, extra = {}) => ({ id, asset: 'forma', pos, params: { tipo, tamanho, cor, ...(extra.params || {}) }, ...extra, ...(extra.params ? { params: { tipo, tamanho, cor, ...extra.params } } : {}) });
const tubo = (id, pontos, extra = {}) => ({ id, asset: 'tubo', pos: [0, 0, 0], opacidade: 0.42, params: { pontos, raio: extra.raio ?? 0.13, cor: extra.cor ?? '#b9cddd' }, ...extra.o });
const TAM = { agua: 0.055, gordura: 0.055, fedor: 0.22, vapor: 0.22, concreto: 0.07, ar: 0.09 };
const fl = (material, extra) => ({ material, ...(TAM[material] ? { tamanho: TAM[material] } : {}), ...extra });
const talk = (de, ate, extra = {}) => ({ clip: 'talk', de, ate, fala: true, camada: 1, mascara: ['head', 'face', 'armL'], ...extra });
const cam = (em) => [{ em, alvo: 'camera' }];
const IN = { fundo: 'interior', chao: 'madeira' };

// ---------- o banheiro em corte ----------
const FL = 1.62, VX = -2, VZ = -0.3, RX = 0.9;
const SX = 2.6; // tubo de queda
const BRANCO = '#f7f7f4';
function solo(alto = 1.5) {
  return [
    fo('solo', 'caixa', [9, alto, 3.2], [0, 0, 0], '#9a6b45', { opacidade: 0.38 }),
    fo('piso', 'caixa', [9, 0.12, 3.2], [0, alto, 0], '#ece8df'),
  ];
}
function parede(y = FL, h = 2.5, id = 'parede') { return fo(id, 'caixa', [9, h, 0.15], [0, y, -1.55], '#8fd1c9'); }
function vaso(x = VX, y = FL, id = 'v', op = 1) {
  const o = op < 1 ? { opacidade: op } : {};
  return [
    fo(`${id}_pe`, 'cilindro', [0.36, 0.4, 0.46], [x, y, VZ], BRANCO, o),
    fo(`${id}_bacia`, 'cilindro', [0.58, 0.2, 0.7], [x, y + 0.38, VZ], BRANCO, o),
    fo(`${id}_agua`, 'cilindro', [0.42, 0.02, 0.52], [x, y + 0.575, VZ], '#5fb4ee'),
    fo(`${id}_cx`, 'caixa', [0.52, 0.55, 0.2], [x, y + 0.4, VZ - 0.44], BRANCO, o),
  ];
}
const ralo = (x = RX) => fo('ralo', 'cilindro', [0.3, 0.025, 0.3], [x, FL, VZ], '#5b6168');
// caminhos
const P_DIRETO = [[VX, FL, VZ], [VX, 0.35, VZ], [4.5, 0.35, VZ]];
const P_SIFAO = [[VX, FL, VZ], [VX, 0.5, VZ], [VX + 0.5, 0.5, VZ], [VX + 0.5, 1.0, VZ], [VX + 0.9, 1.0, VZ], [VX + 0.9, 0.35, VZ]];
const P_MAIN = [[VX + 0.9, 0.35, VZ], [4.5, 0.35, VZ]];
const P_RALO = [[RX, FL, VZ], [RX, 0.9, VZ], [RX + 0.45, 0.9, VZ], [RX + 0.45, 1.25, VZ], [RX + 0.8, 1.25, VZ], [RX + 0.8, 0.35, VZ]];
const P_RUA_ATE_SIFAO = [[4.5, 0.35, VZ], [VX + 0.9, 0.35, VZ], [VX + 0.9, 0.95, VZ]];
// água parada no U (3 blocos) — anim opcional (encolher/crescer)
function aguaU(id, x0, yb, larg, alt, anim, extra = {}) {
  const a = anim ? { anim: { escala: anim } } : {};
  return [
    fo(`${id}_f`, 'caixa', [larg + 0.16, 0.26, 0.26], [x0 + larg / 2, yb - 0.13, VZ], '#4aa3e0', { ...a, ...extra }),
    fo(`${id}_l1`, 'caixa', [0.24, alt, 0.24], [x0, yb, VZ], '#4aa3e0', { ...a, ...extra }),
    fo(`${id}_l2`, 'caixa', [0.24, alt, 0.24], [x0 + larg, yb, VZ], '#4aa3e0', { ...a, ...extra }),
  ];
}
const aguaSifao = (anim, extra) => aguaU('as', VX, 0.5, 0.5, 0.38, anim, extra);
const aguaRalo = (anim, extra) => aguaU('ar', RX, 0.9, 0.45, 0.26, anim, extra);
function banheiro({ sifao = true, comRalo = true, op = 1, semAgua = false } = {}) {
  return [
    ...solo(), parede(), ...vaso(VX, FL, 'v', op),
    ...(comRalo ? [ralo(), tubo('tr', P_RALO)] : []),
    ...(sifao ? [tubo('ts', P_SIFAO), tubo('tm', P_MAIN)] : [tubo('td', P_DIRETO)]),
    ...(sifao && !semAgua ? aguaSifao() : []),
    ...(comRalo && !semAgua ? aguaRalo() : []),
    fo('pia_m', 'caixa', [0.7, 0.8, 0.45], [-0.6, FL, -1.2], '#e9e2d4'),
    fo('pia_t', 'caixa', [0.74, 0.06, 0.5], [-0.6, FL + 0.8, -1.2], '#cfd6dd'),
    fo('espelho', 'caixa', [0.6, 0.7, 0.04], [-0.6, FL + 1.35, -1.45], '#bfe3f5', { params: { brilho: true } }),
  ];
}
// dois andares
const FL2 = 4.25;
function predio({ ventilado = false } = {}) {
  return [
    ...solo(), parede(FL, 2.48, 'parede1'),
    fo('laje', 'caixa', [9, 0.15, 3.2], [0, 4.1, 0], '#d9d4c8'),
    parede(FL2, 2.4, 'parede2'),
    fo('telhado', 'caixa', [9, 0.22, 3.4], [0, 6.65, 0], '#c8593a'),
    ...vaso(VX, FL, 'v'), ...vaso(1.0, FL2, 'v2'),
    tubo('ts', P_SIFAO), tubo('tm', [[VX + 0.9, 0.35, VZ], [3.6, 0.35, VZ]]),
    tubo('t2', [[1.0, FL2, VZ], [1.0, 3.95, VZ], [SX, 3.95, VZ]]),
    tubo('tq', [[SX, 3.95, VZ], [SX, 0.35, VZ]], { raio: 0.16 }),
    ...(ventilado ? [tubo('tv', [[SX, 3.95, VZ], [SX, 7.35, VZ]], { raio: 0.16, cor: '#ffd27a' })] : []),
  ];
}
const pistao = (de, ate) => fo('pistao', 'cilindro', [0.27, 0.6, 0.27], [SX, 3.35, VZ], '#3f8fd8', { anim: { pos: [[de, [SX, 3.35, VZ]], [ate, [SX, 0.38, VZ]]] } });

// personagens
const HOMEM = (pos, extra = {}) => ({ id: 'homem', preset: 'homem', pos, giro: 0, ...extra });
const PEDREIRO = (pos, extra = {}) => ({ id: 'pedreiro', preset: 'construtor', pos, giro: 0, overrides: { held: { R: 'hammer' } }, ...extra });

// piada repetida: o pedreiro, sempre no mesmo enquadramento
function piada(i) {
  const [a, b] = tempo();
  add({
    transicao: 'flash', ambiente: IN,
    objetos: banheiro(),
    personagens: [PEDREIRO([-1.1, FL, 0.9], { movimentos: [{ de: a, ate: a + 0.6, para: [-0.5, 0.9], clip: 'walk' }], viraPara: [{ em: a + 0.6, alvo: 'camera' }], acoes: [{ clip: 'hammer', de: a + 0.6, ate: a + 1.2 }, { clip: 'talk', de: a + 1.2, ate: b, fala: true, expressao: 'happy', params: { energy: 1.4 } }] })],
    camera: { tipo: 'enquadrar', alvo: 'pedreiro', plano: 'medio', angulo: 12 * (i % 2 ? -1 : 1), elevacao: 6, aproxima: 0.82 },
    elementos: [{ tipo: 'icone', icone: 'lampada', ancora: 'pedreiro', alturaRel: 1.25, dx: 0.16, tamanho: 0.17, pulsa: true, de: a + 0.3, ate: b - 0.1 }],
    efeitos: [{ tipo: 'zoom', de: a, ate: b, para: 1.12 }],
  });
}

// ================= CENAS =================
// 0 gancho: liga o vaso direto
{ const [a, b] = tempo(); add({
  ambiente: IN,
  objetos: [...banheiro({ sifao: false, comRalo: false }), { ...tubo('td2', P_DIRETO), aparece: 0.6 }].filter((o) => o.id !== 'td'),
  personagens: [HOMEM([-1.1, FL, 0.7], { giro: -40, acoes: [{ clip: 'crouch', de: a, ate: 1.8 }, { clip: 'nod', de: 2.2, ate: b, expressao: 'happy' }], viraPara: [{ em: 1.9, alvo: 'camera' }] })],
  fluxos: [fl('agua', { caminho: P_DIRETO, taxa: 24, velocidade: 2.2, de: 1.2, ate: b })],
  camera: { tipo: 'travelling', de: { pos: [-1.5, 2.4, 7.6], olha: [-1.5, 1.55, 0] }, para: { pos: [-1.5, 2.2, 6.8], olha: [-1.5, 1.45, 0] }, fov: 42 },
  textos: [{ texto: 'POR QUE O BANHEIRO NÃO FEDE?', de: 0.1, ate: b - 0.1, estilo: 'titulo' }],
}); }
// 1 ovo podre
{ const [a, b] = tempo(); add({
  transicao: 'flash', ambiente: IN,
  objetos: banheiro({ sifao: false, comRalo: false }),
  personagens: [HOMEM([-1.1, FL, 0.7], { giro: -20, viraPara: cam(a), acoes: [{ clip: 'surprised', de: a + 0.4, ate: b, expressao: 'worried' }] })],
  fluxos: [fl('fedor', { origem: [VX, FL + 0.6, VZ], taxa: 14, dispersao: 0.25, de: a, ate: b })],
  camera: { tipo: 'enquadrar', alvo: 'homem', plano: 'medio', angulo: 18, elevacao: 6, aproxima: 0.85 },
  elementos: [{ tipo: 'icone', icone: 'alerta', ancora: 'v_bacia', alturaRel: 2.5, tamanho: 0.18, pulsa: true, de: a + 0.6, ate: b }],
  efeitos: [{ tipo: 'pretoebranco', de: a + 1.2, ate: b, zoom: 1.1 }, { tipo: 'tremor', de: a + 0.4, ate: a + 1.0, intensidade: 0.4 }],
}); }
// 2 o gás sobe da rua pelo cano
{ const [a, b] = tempo(); add({
  transicao: 'flash', ambiente: IN,
  objetos: banheiro({ sifao: false, comRalo: false }).map((o) => (o.id === 'td' ? { ...o, anim: { pulsa: 0.04 } } : o)),
  fluxos: [
    fl('fedor', { caminho: [[4.5, 0.35, VZ], [VX, 0.35, VZ], [VX, FL + 0.4, VZ]], taxa: 10, velocidade: 2.4, tamanho: 0.12, de: a, ate: b }),
    fl('fedor', { origem: [VX, FL + 0.6, VZ], taxa: 10, de: a + 1.5, ate: b }),
  ],
  camera: { tipo: 'travelling', de: { pos: [3.2, 1.2, 6.8], olha: [3.2, 0.6, 0] }, para: { pos: [-0.8, 1.6, 6.4], olha: [-1.0, 0.9, 0] }, fov: 42 },
  elementos: [
    { tipo: 'seta', direcao: 'esquerda', pos: [0.5, 0.52], tamanho: 0.15, pulsa: true, de: a + 0.2, ate: a + 2.0 },
    { tipo: 'etiqueta', texto: 'esgoto da rua', pos: [0.5, 0.3], ponto: '#76a83a', de: a + 0.3, ate: b - 0.2 },
  ],
}); }
// 3 piada 1
piada(1);
// 4 rolha (frases 4-5)
{ const [a, b] = tempo(); add({
  transicao: 'flash', ambiente: IN,
  objetos: [...banheiro({ sifao: false, comRalo: false }), fo('rolha', 'cilindro', [0.3, 0.3, 0.3], [VX, 1.05, VZ], '#b07a46', { aparece: a + 0.9 })],
  personagens: [PEDREIRO([-1.3, FL, 0.6], { giro: -50, acoes: [{ clip: 'hammer', de: a, ate: b }] })],
  fluxos: [fl('fedor', { caminho: [[4.5, 0.35, VZ], [VX, 0.35, VZ], [VX, 0.95, VZ]], taxa: 10, velocidade: 2.4, tamanho: 0.12, de: a, ate: b })],
  camera: { tipo: 'travelling', de: { pos: [VX + 0.9, 1.5, 4.6], olha: [VX + 0.2, 1.25, VZ] }, para: { pos: [VX + 0.7, 1.35, 4.0], olha: [VX + 0.1, 1.15, VZ] }, fov: 42 },
  elementos: [{ tipo: 'icone', icone: 'v', ancora: 'rolha', alturaRel: 3.5, dx: 0.18, tamanho: 0.16, de: b - 1.3, ate: b }],
}); }
// 5 mas também não desce nada
{ const [a, b] = tempo(); add({
  transicao: 'flash', ambiente: IN,
  objetos: [...banheiro({ sifao: false, comRalo: false }), fo('rolha', 'cilindro', [0.3, 0.3, 0.3], [VX, 1.05, VZ], '#b07a46'),
    fo('poca', 'cilindro', [1.6, 0.02, 1.4], [VX + 0.3, FL, 0.3], '#5fb4ee', { anim: { escala: [[a, 0.1], [b, 1]] } })],
  personagens: [PEDREIRO([-0.6, FL, 0.8], { giro: -30, viraPara: cam(a + 0.5), acoes: [{ clip: 'surprised', de: a + 0.3, ate: b, expressao: 'worried' }] })],
  fluxos: [fl('agua', { origem: [VX, FL + 0.62, VZ + 0.1], destino: [VX + 0.5, FL + 0.02, 0.4], taxa: 30, espalha: 0.6, de: a + 0.2, ate: b })],
  camera: { tipo: 'fixa', pos: [VX + 1.0, 2.9, 4.6], olha: [VX + 0.6, 2.1, 0], fov: 42 },
  elementos: [{ tipo: 'icone', icone: 'x', pos: [0.5, 0.36], tamanho: 0.2, de: a + 0.6, ate: b }],
  efeitos: [{ tipo: 'pretoebranco', de: a + 0.6, ate: b, zoom: 1.08 }],
}); }
// 6 curva em U
{ const [a, b] = tempo(); add({
  transicao: 'flash', ambiente: IN,
  objetos: [...banheiro({ comRalo: false, semAgua: true }).map((o) => (o.id === 'ts' ? { ...o, aparece: a + 0.8 } : o))],
  personagens: [HOMEM([-1.0, FL, 0.8], { giro: -35, acoes: [{ clip: 'crouch', de: a, ate: b }], overrides: { held: { R: 'hammer' } } })],
  camera: { tipo: 'travelling', de: { pos: [VX + 0.6, 1.9, 5.0], olha: [VX + 0.5, 1.2, VZ] }, para: { pos: [VX + 0.5, 1.6, 4.2], olha: [VX + 0.4, 1.0, VZ] }, fov: 42 },
  elementos: [{ tipo: 'etiqueta', texto: 'curva em U', pos: [0.5, 0.3], ponto: '#3f8fd8', de: a + 1.0, ate: b }],
}); }
// 7 água parada vira tampa
{ const [a, b] = tempo(); add({
  transicao: 'flash', ambiente: IN,
  objetos: [...banheiro({ comRalo: false, semAgua: true }), ...aguaSifao([[a + 0.6, 0.05], [a + 2.6, 1]])],
  fluxos: [fl('agua', { caminho: P_SIFAO, taxa: 26, velocidade: 1.8, de: a, ate: a + 2.4 })],
  camera: { tipo: 'fixa', pos: [VX + 0.5, 1.0, 3.6], olha: [VX + 0.4, 0.75, VZ], fov: 40 },
  elementos: [{ tipo: 'seta', direcao: 'baixo', pos: [0.5, 0.4], tamanho: 0.12, pulsa: true, de: a + 2.6, ate: b }],
}); }
// 8 passa direto / gás não atravessa
{ const [a, b] = tempo(); const m = ini(10); add({
  transicao: 'flash', ambiente: IN,
  objetos: banheiro({ comRalo: false }).map((o) => (o.id.startsWith('as_') ? { ...o, anim: { pulsa: 0.05 } } : o)),
  fluxos: [
    fl('agua', { caminho: [...P_SIFAO, ...P_MAIN.slice(1)], taxa: 26, velocidade: 2.6, de: a, ate: m }),
    fl('fedor', { caminho: P_RUA_ATE_SIFAO, taxa: 12, velocidade: 2.2, tamanho: 0.22, de: m - 0.3, ate: b }),
  ],
  camera: { tipo: 'travelling', de: { pos: [-0.6, 1.4, 5.6], olha: [-0.9, 0.8, 0] }, para: { pos: [-1.2, 1.0, 4.2], olha: [-1.3, 0.75, 0] }, fov: 42 },
  elementos: [{ tipo: 'icone', icone: 'proibido', pos: [0.62, 0.36], tamanho: 0.15, de: m + 0.5, ate: b }],
}); }
// 9 cinco centímetros
{ const [a, b] = tempo(); add({
  transicao: 'flash', ambiente: IN,
  objetos: banheiro({ comRalo: false }).map((o) => (o.id.startsWith('as_') ? { ...o, anim: { pulsa: 0.04 } } : o)),
  fluxos: [fl('fedor', { caminho: P_RUA_ATE_SIFAO, taxa: 8, velocidade: 2.0, tamanho: 0.2, de: a, ate: b })],
  camera: { tipo: 'fixa', pos: [VX + 0.45, 0.8, 2.6], olha: [VX + 0.35, 0.7, VZ], fov: 40 },
  elementos: [
    { tipo: 'seta', direcao: 'vertical', pos: [0.3, 0.45], tamanho: 0.12, balanca: false, de: a + 0.4, ate: b },
    { tipo: 'etiqueta', texto: '5 cm de água', pos: [0.5, 0.26], ponto: '#3f8fd8', de: a + 0.4, ate: b },
  ],
  efeitos: [{ tipo: 'zoom', de: a, ate: b, para: 1.15 }],
}); }
// 10 ESSE É O SIFÃO
{ const [a, b] = tempo(); add({
  transicao: 'flash', ambiente: IN,
  objetos: banheiro({ comRalo: false }).map((o) => (o.id === 'ts' ? { ...o, opacidade: 0.75, params: { ...o.params, cor: '#ffd27a' } } : o)),
  personagens: [HOMEM([-0.6, FL, 0.8], { giro: -30, viraPara: cam(a), acoes: [{ clip: 'point', de: a, ate: b, params: { dir: 'down' } }, talk(a, b)] })],
  fluxos: [fl('agua', { caminho: [...P_SIFAO, ...P_MAIN.slice(1)], taxa: 14, velocidade: 2.4, de: a, ate: b })],
  camera: { tipo: 'travelling', de: { pos: [VX + 0.6, 2.0, 6.4], olha: [VX + 0.8, 1.6, 0] }, para: { pos: [VX + 1.2, 1.9, 6.0], olha: [VX + 0.9, 1.5, 0] }, fov: 42 },
  textos: [{ texto: 'SIFÃO', de: a + 0.2, ate: b, estilo: 'destaque' }],
}); }
// 11 água no fundo do vaso: o sifão já vem dentro
{ const [a, b] = tempo(); const T2 = [[VX + 0.08, FL + 0.52, VZ + 0.05], [VX + 0.08, FL + 0.12, VZ + 0.05], [VX - 0.1, FL + 0.12, VZ + 0.05], [VX - 0.1, FL + 0.34, VZ + 0.05], [VX - 0.16, FL + 0.34, VZ + 0.05], [VX - 0.16, FL - 0.1, VZ + 0.05]];
add({
  transicao: 'flash', ambiente: IN,
  objetos: [...banheiro({ comRalo: false, op: 0.3 }), { ...tubo('tin', T2, { raio: 0.05, cor: '#ffd27a' }), opacidade: 0.9, aparece: ini(14) }],
  fluxos: [fl('agua', { caminho: T2, taxa: 18, velocidade: 0.9, tamanho: 0.05, de: ini(14), ate: b })],
  camera: { tipo: 'travelling', de: { pos: [VX + 0.3, FL + 1.6, 1.6], olha: [VX, FL + 0.5, VZ] }, para: { pos: [VX + 0.7, FL + 0.7, 1.2], olha: [VX, FL + 0.35, VZ] }, fov: 40 },
  elementos: [{ tipo: 'seta', direcao: 'baixo', ancora: 'v_agua', y: 0.35, tamanho: 0.12, pulsa: true, de: a + 0.3, ate: ini(14) }],
}); }
// 12 viaja um mês e o cheiro voltou
{ const [a, b] = tempo(); add({
  transicao: 'flash', ambiente: IN,
  objetos: banheiro({ sifao: true }).filter((o) => !o.id.startsWith('ar_')),
  personagens: [HOMEM([0.2, FL, 0.9], { movimentos: [{ de: a + 0.1, ate: a + 1.6, para: [4.6, 0.9], clip: 'carry' }, { de: a + 2.0, ate: a + 3.0, para: [1.9, 0.9], clip: 'walk' }], acoes: [{ clip: 'surprised', de: a + 3.1, ate: b, expressao: 'worried' }], viraPara: [{ em: a + 3.0, alvo: 'camera' }] })],
  fluxos: [fl('fedor', { origem: [RX, FL + 0.05, VZ], taxa: 12, de: a + 2.6, ate: b })],
  camera: { tipo: 'fixa', pos: [1.6, 2.8, 7.8], olha: [1.4, 1.9, 0], fov: 42 },
  elementos: [{ tipo: 'icone', icone: 'relogio', pos: [0.5, 0.3], tamanho: 0.17, pulsa: true, de: a + 1.0, ate: a + 2.6 }, { tipo: 'etiqueta', texto: '1 mês depois', pos: [0.5, 0.42], ponto: '#f2994a', de: a + 1.2, ate: a + 2.6 }],
}); }
// 13 o sifão do ralo evaporou
{ const [a, b] = tempo(); add({
  transicao: 'flash', ambiente: IN,
  objetos: [...banheiro({ sifao: true }).filter((o) => !o.id.startsWith('ar_')), ...aguaRalo([[a + 0.2, 1], [ini(17) - 0.2, 0.04]])],
  fluxos: [fl('vapor', { origem: [RX + 0.2, FL + 0.05, VZ], taxa: 10, de: a, ate: ini(17) }), fl('fedor', { origem: [RX, FL + 0.05, VZ], taxa: 14, de: ini(17), ate: b })],
  camera: { tipo: 'fixa', pos: [RX + 0.4, 1.4, 3.4], olha: [RX + 0.35, 1.1, VZ], fov: 42 },
  elementos: [{ tipo: 'icone', icone: 'alerta', pos: [0.5, 0.3], tamanho: 0.17, pulsa: true, de: ini(17), ate: b }],
  efeitos: [{ tipo: 'pretoebranco', de: ini(17), ate: b, zoom: 1.08 }],
}); }
// 14 piada 2
piada(2);
// 15 enche o ralo de cimento
{ const [a, b] = tempo(); add({
  transicao: 'flash', ambiente: IN,
  objetos: [...banheiro({ sifao: true }).filter((o) => !o.id.startsWith('ar_')), fo('cimento', 'esfera', [0.5, 0.25, 0.5], [RX, FL, VZ], '#b5b5b0', { anim: { escala: [[a + 0.3, 0.1], [b, 1]] } })],
  personagens: [PEDREIRO([RX + 0.75, FL, 0.35], { giro: -60, acoes: [{ clip: 'crouch', de: a, ate: b }], overrides: { held: { R: 'shovel' } } })],
  fluxos: [fl('concreto', { origem: [RX + 0.4, FL + 0.9, VZ + 0.3], destino: [RX, FL + 0.1, VZ], taxa: 30, de: a + 0.2, ate: b - 0.3 })],
  camera: { tipo: 'enquadrar', alvo: 'pedreiro', plano: 'medio', angulo: 30, elevacao: 18 },
  elementos: [{ tipo: 'icone', icone: 'x', pos: [0.32, 0.34], tamanho: 0.18, de: a + 0.8, ate: b }],
}); }
// 16 copo de água no ralo — tampa nova
{ const [a, b] = tempo(); add({
  transicao: 'flash', ambiente: IN,
  objetos: [...banheiro({ sifao: true }).filter((o) => !o.id.startsWith('ar_')), ...aguaRalo([[a + 1.0, 0.04], [a + 3.2, 1]]), fo('copo', 'cilindro', [0.1, 0.16, 0.1], [RX + 0.25, FL + 0.55, VZ + 0.25], '#cfeaf7', { opacidade: 0.7 })],
  personagens: [HOMEM([RX + 0.7, FL, 0.45], { giro: -55, acoes: [{ clip: 'crouch', de: a, ate: b }], viraPara: [{ em: b - 1.4, alvo: 'camera' }] })],
  fluxos: [fl('agua', { origem: [RX + 0.25, FL + 0.6, VZ + 0.25], destino: [RX, FL, VZ], taxa: 30, de: a + 0.4, ate: a + 2.4 }), fl('agua', { caminho: P_RALO.slice(0, 3), taxa: 20, velocidade: 1.2, de: a + 0.8, ate: a + 3.0 })],
  camera: { tipo: 'fixa', pos: [RX + 0.6, 2.0, 5.6], olha: [RX + 0.4, 1.55, VZ], fov: 42 },
  elementos: [{ tipo: 'icone', icone: 'v', pos: [0.5, 0.3], tamanho: 0.18, de: ini(21), ate: b }],
}); }
// 17 descarga no banheiro de cima
{ const [a, b] = tempo(); add({
  transicao: 'flash', ambiente: IN,
  objetos: [...predio(), ...aguaSifao()],
  personagens: [{ id: 'vizinha', preset: 'mulher', pos: [0.2, FL2, 0.7], giro: 20, viraPara: [{ em: a, alvo: 'v2_cx' }], acoes: [{ clip: 'point', de: a + 0.3, ate: b, params: { dir: 'forward' } }] }],
  fluxos: [fl('agua', { origem: [1.0, FL2 + 0.62, VZ], destino: [1.0, FL2 + 0.4, VZ], taxa: 30, de: a + 0.5, ate: b })],
  camera: { tipo: 'fixa', pos: [0.3, 3.6, 12.5], olha: [0.3, 3.5, 0], fov: 42 },
  elementos: [{ tipo: 'etiqueta', texto: 'vizinha de cima', pos: [0.5, 0.18], ponto: '#eb5757', de: a + 0.3, ate: b }],
}); }
// 18 a água desce como pistão
{ const [a, b] = tempo(); add({
  transicao: 'flash', ambiente: IN,
  objetos: [...predio(), ...aguaSifao(), pistao(a + 0.2, b - 0.3)],
  fluxos: [fl('ar', { caminho: [[SX, 3.95, VZ], [SX, 0.6, VZ]], taxa: 16, velocidade: 1.0, de: a + 0.6, ate: b })],
  camera: { tipo: 'travelling', de: { pos: [SX - 0.6, 3.6, 6], olha: [SX, 3.0, VZ] }, para: { pos: [SX - 0.6, 1.6, 6], olha: [SX, 0.9, VZ] }, fov: 42 },
  elementos: [{ tipo: 'seta', direcao: 'baixo', ancora: 'pistao', alturaRel: 1.6, dx: 0.14, tamanho: 0.12, de: a + 0.4, ate: b }, { tipo: 'etiqueta', texto: 'efeito pistão', pos: [0.5, 0.26], ponto: '#3f8fd8', de: a + 0.4, ate: b }],
}); }
// 19 sucção chupa o sifão — GLUB
{ const [a, b] = tempo(); const g = ini(25); add({
  transicao: 'flash', ambiente: IN,
  objetos: [...predio(), ...aguaSifao([[a + 0.2, 1], [g, 0.25]])],
  personagens: [HOMEM([-0.7, FL, 0.8], { giro: -20, viraPara: cam(g), acoes: [{ clip: 'surprised', de: g, ate: b, expressao: 'worried' }] })],
  fluxos: [fl('agua', { caminho: [[VX + 0.5, 0.9, VZ], [VX + 0.5, 1.0, VZ], [VX + 0.9, 1.0, VZ], [VX + 0.9, 0.35, VZ], [SX, 0.35, VZ]], taxa: 24, velocidade: 2.4, de: a + 0.2, ate: g }), fl('fedor', { origem: [VX, FL + 0.6, VZ], taxa: 14, de: g + 0.2, ate: b })],
  camera: { tipo: 'fixa', pos: [-1.0, 1.9, 7.6], olha: [-1.1, 1.6, 0], fov: 42 },
  elementos: [{ tipo: 'etiqueta', texto: 'GLUB!', pos: [0.3, 0.55], ponto: '#3f8fd8', tamanho: 1.6, de: g - 0.05, ate: g + 1.0 }],
  efeitos: [{ tipo: 'tremor', de: g - 0.05, ate: g + 0.4, intensidade: 0.6 }, { tipo: 'pretoebranco', de: g + 0.5, ate: b, zoom: 1.06 }],
}); }
// 20 piada 3
piada(3);
// 21 proíbe o vizinho
{ const [a, b] = tempo(); add({
  transicao: 'flash', ambiente: IN,
  objetos: [...predio(), ...aguaSifao()],
  personagens: [
    PEDREIRO([-0.6, FL, 0.8], { viraPara: cam(a), acoes: [{ clip: 'point', de: a, ate: b, params: { dir: 'up' } }, { clip: 'shake_head', de: a + 0.3, ate: b, camada: 1, mascara: ['head', 'face'] }] }),
    { id: 'vizinha', preset: 'mulher', pos: [0.2, FL2, 0.7], giro: 0, viraPara: cam(a), acoes: [{ clip: 'shrug', de: a + 0.4, ate: b }] },
  ],
  fluxos: [fl('fedor', { origem: [VX, FL + 0.6, VZ], taxa: 5 })],
  camera: { tipo: 'fixa', pos: [-0.2, 3.5, 11.5], olha: [-0.2, 3.3, 0], fov: 42 },
  elementos: [{ tipo: 'icone', icone: 'proibido', ancora: 'v2_bacia', alturaRel: 3, tamanho: 0.17, pulsa: true, de: a + 0.4, ate: b }],
}); }
// 22 cano extra até acima do telhado
{ const [a, b] = tempo(); const sobe = a + 2.6; add({
  transicao: 'flash', ambiente: { fundo: 'cidade', chao: 'grama' },
  objetos: [
    { id: 'casa', asset: 'casa_simples', pos: [0, 0, 0], giro: 0 },
    { ...tubo('vent', [[2.2, 2.6, 0], [2.2, 5.75, 0]], { raio: 0.11, cor: '#ffd27a' }), opacidade: 1, anim: { pos: [[a + 0.3, [0, -2.6, 0]], [sobe, [0, 0, 0]]] } },
    { id: 'arv', asset: 'arvore_redonda', pos: [-5.5, 0, 2.5] },
  ],
  personagens: [HOMEM([-0.6, 0, 6.2], { viraPara: cam(a), acoes: [{ clip: 'point', de: a + 0.3, ate: b, params: { dir: 'forwardUp' } }, talk(a, b)] })],
  fluxos: [fl('poeira', { origem: [2.2, 5.2, 0], taxa: 10, de: a + 0.6, ate: sobe })],
  camera: { tipo: 'fixa', pos: [-1.5, 2.4, 15], olha: [0.6, 3.4, 0], fov: 44 },
  elementos: [{ tipo: 'etiqueta', texto: '30 cm acima do telhado', pos: [0.5, 0.2], ponto: '#f2994a', de: sobe, ate: b }, { tipo: 'seta', direcao: 'cima', pos: [0.72, 0.3], tamanho: 0.12, pulsa: true, de: sobe, ate: b }],
}); }
// 23 o ar entra por cima — ninguém rouba a água
{ const [a, b] = tempo(); add({
  transicao: 'flash', ambiente: IN,
  objetos: [...predio({ ventilado: true }), ...aguaSifao().map((o) => ({ ...o, anim: { pulsa: 0.03 } })), pistao(a + 0.2, a + 3.0)],
  fluxos: [fl('ar', { caminho: [[SX, 7.35, VZ], [SX, 3.95, VZ], [SX, 0.6, VZ]], taxa: 22, velocidade: 2.2, de: a, ate: b })],
  camera: { tipo: 'fixa', pos: [0.4, 3.8, 13.5], olha: [0.4, 3.7, 0], fov: 42 },
  elementos: [{ tipo: 'seta', direcao: 'baixo', pos: [0.78, 0.2], tamanho: 0.12, pulsa: true, de: a + 0.3, ate: b }, { tipo: 'icone', icone: 'v', pos: [0.22, 0.5], tamanho: 0.17, de: ini(30) + 2.6, ate: b }],
}); }
// 24 ESSE É O TUBO DE VENTILAÇÃO
{ const [a, b] = tempo(); add({
  transicao: 'flash', ambiente: { fundo: 'cidade', chao: 'grama' },
  objetos: [
    { id: 'casa', asset: 'casa_simples', pos: [0, 0, 0], giro: 0 },
    { ...tubo('vent', [[2.2, 2.6, 0], [2.2, 5.75, 0]], { raio: 0.11, cor: '#ffd27a' }), opacidade: 1, anim: { pulsa: 0.06 } },
    { id: 'arv', asset: 'arvore_redonda', pos: [-5.5, 0, 2.5] },
  ],
  fluxos: [fl('vapor', { origem: [2.2, 5.8, 0], taxa: 8, tamanho: 0.25 })],
  camera: { tipo: 'travelling', de: { pos: [-0.5, 3.0, 15], olha: [1.4, 4.5, 0] }, para: { pos: [0.2, 3.4, 12.5], olha: [1.6, 4.8, 0] }, fov: 34 },
  textos: [{ texto: 'TUBO DE VENTILAÇÃO', de: a + 0.2, ate: b, estilo: 'destaque' }],
}); }
// 25 cano que parece não fazer nada
{ const [a, b] = tempo(); add({
  transicao: 'corte', ambiente: { fundo: 'cidade', chao: 'grama' },
  objetos: [
    { id: 'casa', asset: 'casa_simples', pos: [0, 0, 0], giro: 0 },
    { ...tubo('vent', [[2.2, 2.6, 0], [2.2, 5.75, 0]], { raio: 0.11, cor: '#ffd27a' }), opacidade: 1 },
    { id: 'arv', asset: 'arvore_redonda', pos: [-5.5, 0, 2.5] },
  ],
  personagens: [HOMEM([0.6, 0, 6.6], { viraPara: cam(a), acoes: [{ clip: 'look_around', de: a, ate: a + 1.0 }, { clip: 'shrug', de: a + 1.0, ate: b }] })],
  fluxos: [fl('vapor', { origem: [2.2, 5.8, 0], taxa: 6, tamanho: 0.25 })],
  camera: { tipo: 'enquadrar', alvo: 'homem', plano: 'geral', angulo: -12, elevacao: -4, aproxima: 0.9 },
  elementos: [{ tipo: 'icone', icone: 'interrogacao', ancora: 'homem', alturaRel: 1.25, dx: 0.15, tamanho: 0.15, pulsa: true, de: a + 0.8, ate: b }],
}); }
// 26 virada: quase ninguém sabe
{ const [a, b] = tempo(); add({
  transicao: 'flash', ambiente: IN,
  objetos: banheiro(),
  personagens: [{ id: 'eng', preset: 'engenheira', pos: [-0.4, FL, 0.9], giro: 0, viraPara: cam(a), movimentos: [{ de: a, ate: a + 0.8, para: [-0.4, 0.9], clip: 'walk' }], acoes: [{ clip: 'point', de: a + 0.4, ate: b, params: { dir: 'forward' } }, talk(a, b)] }],
  camera: { tipo: 'enquadrar', alvo: 'eng', plano: 'medio', angulo: 0, elevacao: 5, aproxima: 0.8 },
  textos: [{ texto: 'QUASE NINGUÉM SABE', de: a + 0.2, ate: b, estilo: 'destaque' }],
  efeitos: [{ tipo: 'zoom', de: a, ate: b, para: 1.15 }],
}); }
// ---------- cozinha ----------
const P_PIA = [[0, 0.82, 0], [0, 0.3, 0], [2.5, 0.3, 0]];
const cozinha = () => [
  fo('armario', 'caixa', [1.5, 0.82, 0.62], [0, 0, 0], '#c79a63', { opacidade: 0.35 }),
  fo('bancada', 'caixa', [1.6, 0.06, 0.66], [0, 0.82, 0], '#cfd6dd'),
  fo('cuba', 'cilindro', [0.5, 0.04, 0.4], [0, 0.885, 0], '#9aa3ad'),
  fo('parede_c', 'caixa', [6, 2.6, 0.15], [0, 0, -0.42], '#f4d58d'),
  fo('azulejo', 'caixa', [1.6, 0.5, 0.04], [0, 0.9, -0.33], '#ffffff'),
  { ...tubo('tpia', P_PIA, { raio: 0.06 }), opacidade: 0.6 },
];
// 27 gordura quente na pia
{ const [a, b] = tempo(); add({
  transicao: 'flash', ambiente: IN,
  objetos: [...cozinha(), fo('panela', 'cilindro', [0.42, 0.14, 0.42], [0.15, 1.45, 0.05], '#3b3f46', { params: { brilho: true }, anim: { oscila: { eixo: 'y', amp: 0.03, freq: 1 } } })],
  personagens: [HOMEM([0.95, 0, 0.5], { giro: -50, acoes: [{ clip: 'point', de: a, ate: b, params: { dir: 'forward' } }] })],
  fluxos: [fl('gordura', { origem: [0.1, 1.45, 0.05], destino: [0, 0.9, 0], taxa: 30, de: a + 0.2, ate: b }), fl('vapor', { origem: [0.15, 1.6, 0.05], taxa: 6 }), fl('gordura', { caminho: P_PIA, taxa: 16, velocidade: 1.2, tamanho: 0.06, de: a + 0.8, ate: b })],
  camera: { tipo: 'fixa', pos: [0.45, 1.6, 4.4], olha: [0.4, 1.05, 0], fov: 42 },
  elementos: [{ tipo: 'etiqueta', texto: 'gordura quente', pos: [0.5, 0.24], ponto: '#f2c94c', de: a + 0.4, ate: b }],
}); }
// cano entupindo
function canoGordura(id, raio, de, ate, n, ateFecha) {
  const obs = [];
  for (let i = 0; i < n; i++) {
    const x = -2 + (4 * i) / (n - 1);
    const cima = i % 2 === 0;
    obs.push(fo(`${id}_g${i}`, 'esfera', [0.22, 0.16, 0.22], [x, cima ? 1 + raio - 0.14 : 1 - raio + 0.0, 0], '#f2c94c', { aparece: de + ((ate - de) * i) / n }));
  }
  if (ateFecha) obs.push(fo(`${id}_tampao`, 'esfera', [0.55, raio * 2 - 0.05, raio * 2 - 0.05], [0.6, 1, 0], '#e8b931', { params: { apoiada: false }, aparece: ateFecha }));
  return obs;
}
// 28 no cano frio ela endurece e fecha tudo
{ const [a, b] = tempo(); const fecha = b - 1.7; add({
  transicao: 'flash', ambiente: IN,
  objetos: [fo('solo_c', 'caixa', [7, 2, 1.6], [0, 0, 0], '#9a6b45', { opacidade: 0.3 }), { ...tubo('cano', [[-3.2, 1, 0], [3.2, 1, 0]], { raio: 0.36 }), opacidade: 0.35 }, ...canoGordura('c1', 0.36, a + 0.4, fecha - 0.2, 12, fecha)],
  fluxos: [fl('agua', { caminho: [[-3.2, 1, 0], [3.2, 1, 0]], taxa: 22, velocidade: 2.4, dispersao: 0.15, de: a, ate: fecha }), fl('agua', { caminho: [[-3.2, 1, 0], [0.25, 1, 0]], taxa: 22, velocidade: 2.4, dispersao: 0.15, de: fecha, ate: b })],
  camera: { tipo: 'travelling', de: { pos: [-1.6, 1.4, 4.2], olha: [-1.2, 1, 0] }, para: { pos: [0.4, 1.2, 3.4], olha: [0.5, 1, 0] }, fov: 42 },
  elementos: [{ tipo: 'icone', icone: 'relogio', pos: [0.5, 0.28], tamanho: 0.15, pulsa: true, de: a + 1.5, ate: fecha }, { tipo: 'icone', icone: 'x', pos: [0.5, 0.34], tamanho: 0.2, de: fecha + 0.1, ate: b }],
  efeitos: [{ tipo: 'pretoebranco', de: fecha + 0.1, ate: b, zoom: 1.08 }],
}); }
// 29 piada 4
piada(4);
// 30 cano mais grosso que entope mais devagar
{ const [a, b] = tempo(); const fecha = b - 0.9; add({
  transicao: 'flash', ambiente: IN,
  objetos: [fo('solo_c', 'caixa', [7, 2.4, 1.9], [0, 0, 0], '#9a6b45', { opacidade: 0.3 }), { ...tubo('cano', [[-3.2, 1.1, 0], [3.2, 1.1, 0]], { raio: 0.56 }), opacidade: 0.35, aparece: a + 0.2 }, ...canoGordura('c2', 0.56, a + 1.2, fecha, 8, fecha).map((o) => ({ ...o, pos: [o.pos[0], o.pos[1] + 0.1, 0] }))],
  personagens: [PEDREIRO([-1.9, 2.4, 0.5], { viraPara: cam(a), acoes: [{ clip: 'nod', de: a, ate: a + 2, expressao: 'happy' }, { clip: 'shrug', de: a + 2.2, ate: b }] })],
  fluxos: [fl('agua', { caminho: [[-3.2, 1.1, 0], [3.2, 1.1, 0]], taxa: 22, velocidade: 2.4, dispersao: 0.25, de: a, ate: b })],
  camera: { tipo: 'fixa', pos: [-1.1, 2.5, 7.4], olha: [-1.0, 1.9, 0], fov: 42 },
  elementos: [{ tipo: 'etiqueta', texto: 'cano mais grosso', pos: [0.5, 0.24], ponto: '#9aa3ad', de: a + 0.3, ate: b - 1.2 }, { tipo: 'icone', icone: 'x', pos: [0.62, 0.36], tamanho: 0.18, de: fecha, ate: b }],
}); }
// ---------- caixa de gordura ----------
const P_IN = [[-4, 1.45, 0], [-0.75, 1.45, 0]];
const P_OUT = [[0.75, 0.55, 0], [4, 0.55, 0]];
const quintal = (gord = null, extraTanque = {}) => [
  fo('terra', 'caixa', [9, 2, 3], [0, 0, 0], '#8a5a3a', { opacidade: 0.5 }),
  { id: 'caixa', asset: 'tanque', pos: [0, 0.05, 0], params: { raio: 0.85, altura: 1.6, liquido: '#5fb4ee', nivel: 0.72 }, ...extraTanque },
  { ...tubo('tin', P_IN, { raio: 0.12 }), opacidade: 0.5 },
  { ...tubo('tout', P_OUT, { raio: 0.12 }), opacidade: 0.5 },
  { id: 'casa', asset: 'casa_simples', pos: [-7, 2, -6], giro: 30 },
  ...(gord ? [gord] : []),
];
const camadaGord = (anim) => fo('gord', 'cilindro', [1.62, 0.18, 1.62], [0, 1.2, 0], '#f2c94c', anim ? { anim: { escala: anim } } : {});
// 31 caixa onde a água descansa
{ const [a, b] = tempo(); add({
  transicao: 'flash', ambiente: { fundo: 'campo', chao: 'grama' },
  objetos: quintal(null, { aparece: a + 0.5 }),
  personagens: [HOMEM([1.5, 2, 1.0], { giro: -30, acoes: [{ clip: 'crouch', de: a, ate: b }] })],
  fluxos: [fl('agua', { caminho: [...P_IN, [-0.4, 1.0, 0]], taxa: 20, velocidade: 2, de: a + 0.8, ate: b }), fl('agua', { caminho: P_OUT, taxa: 16, velocidade: 2, de: a + 1.4, ate: b })],
  camera: { tipo: 'fixa', pos: [0.2, 2.4, 7.8], olha: [0.2, 1.4, 0], fov: 42 },
}); }
// 32 a gordura boia; só a água segue
{ const [a, b] = tempo(); add({
  transicao: 'flash', ambiente: { fundo: 'campo', chao: 'grama' },
  objetos: quintal(camadaGord([[a, 0.3], [a + 2.2, 1]])),
  fluxos: [fl('gordura', { caminho: [...P_IN, [-0.4, 1.25, 0]], taxa: 18, velocidade: 2, de: a, ate: b }), fl('agua', { caminho: P_OUT, taxa: 22, velocidade: 2.2, de: a, ate: b })],
  camera: { tipo: 'travelling', de: { pos: [-1.0, 3.0, 5.4], olha: [-0.3, 1.2, 0] }, para: { pos: [1.2, 2.6, 5.4], olha: [0.6, 1.0, 0] }, fov: 42 },
  elementos: [{ tipo: 'etiqueta', texto: 'gordura fica', pos: [0.32, 0.3], ponto: '#f2c94c', de: a + 0.4, ate: b }, { tipo: 'etiqueta', texto: 'água segue', pos: [0.7, 0.62], ponto: '#3f8fd8', de: ini(41), ate: b }],
}); }
// 33 ESSA É A CAIXA DE GORDURA
{ const [a, b] = tempo(); add({
  transicao: 'flash', ambiente: { fundo: 'campo', chao: 'grama' },
  objetos: quintal(fo('gord', 'cilindro', [1.62, 0.18, 1.62], [0, 1.2, 0], '#f2c94c', { anim: { pulsa: 0.05 } })),
  fluxos: [fl('gordura', { caminho: [...P_IN, [-0.4, 1.25, 0]], taxa: 10, velocidade: 2 }), fl('agua', { caminho: P_OUT, taxa: 16, velocidade: 2.2 })],
  camera: { tipo: 'travelling', de: { pos: [-0.8, 3.4, 6.2], olha: [0, 1.2, 0] }, para: { pos: [0.8, 3.2, 6.0], olha: [0, 1.2, 0] }, fov: 42 },
  textos: [{ texto: 'CAIXA DE GORDURA', de: a + 0.2, ate: b, estilo: 'destaque' }],
}); }
// 34 alguém precisa limpar... esse alguém é você
{ const [a, b] = tempo(); const voce = ini(44); add({
  transicao: 'flash', ambiente: { fundo: 'campo', chao: 'grama' },
  objetos: quintal(camadaGord([[a + 0.3, 1], [voce, 0.2]])),
  personagens: [HOMEM([1.2, 2, 0.6], { giro: -40, overrides: { held: { R: 'shovel' } }, viraPara: cam(voce), acoes: [{ clip: 'dig', de: a, ate: voce }, { clip: 'point', de: voce + 0.2, ate: b, params: { dir: 'forward' } }] })],
  fluxos: [fl('gordura', { origem: [0.3, 1.4, 0], destino: [1.4, 2.05, 0.9], taxa: 16, de: a + 0.3, ate: voce })],
  camera: { tipo: 'travelling', de: { pos: [0.6, 2.6, 6.4], olha: [0.6, 1.6, 0] }, para: { pos: [1.2, 3.0, 4.6], olha: [1.2, 2.9, 0.6] }, fov: 42 },
  elementos: [{ tipo: 'icone', icone: 'estrela', pos: [0.72, 0.26], tamanho: 0.14, pulsa: true, de: voce, ate: b }],
}); }
// 35 joga um copo de água no ralo
{ const [a, b] = tempo(); add({
  transicao: 'flash', ambiente: IN,
  objetos: [...banheiro(), fo('copo', 'cilindro', [0.1, 0.16, 0.1], [RX + 0.25, FL + 0.55, VZ + 0.25], '#cfeaf7', { opacidade: 0.7 })],
  personagens: [HOMEM([RX + 0.7, FL, 0.45], { giro: -55, viraPara: [{ em: b - 1.6, alvo: 'camera' }], acoes: [{ clip: 'crouch', de: a, ate: b - 1.6 }, { clip: 'nod', de: b - 1.5, ate: b, expressao: 'happy' }] }),
    PEDREIRO([-1.0, FL, 0.6], { viraPara: cam(a), acoes: [{ clip: 'shrug', de: a + 1.0, ate: b }] })],
  fluxos: [fl('agua', { origem: [RX + 0.25, FL + 0.6, VZ + 0.25], destino: [RX, FL, VZ], taxa: 30, de: a + 0.3, ate: b - 1.6 })],
  camera: { tipo: 'fixa', pos: [0.3, 2.5, 7.8], olha: [0.3, 2.0, 0], fov: 42 },
  elementos: [{ tipo: 'icone', icone: 'v', ancora: 'homem', alturaRel: 1.3, dx: 0.15, tamanho: 0.15, de: b - 1.5, ate: b }],
}); }
// 36 pergunta final
{ const [a, b] = tempo(); add({
  transicao: 'flash', ambiente: IN,
  objetos: banheiro(),
  personagens: [HOMEM([0.4, FL, 0.8], { viraPara: cam(a), acoes: [{ clip: 'cheer', de: a, ate: b, expressao: 'laugh' }] }), PEDREIRO([-1.0, FL, 0.6], { viraPara: cam(a), acoes: [{ clip: 'cheer', de: a + 0.4, ate: b, expressao: 'happy' }] })],
  fluxos: [fl('agua', { caminho: [...P_SIFAO, ...P_MAIN.slice(1)], taxa: 10, velocidade: 2 })],
  camera: { tipo: 'fixa', pos: [-0.3, 2.6, 7.4], olha: [-0.3, 2.2, 0], fov: 42 },
  textos: [{ texto: 'JÁ SABIA? COMENTA "SIFÃO"\nNÃO SABIA? COMENTA "OVO"', de: a + 0.1, ate: b, estilo: 'pergunta' }],
}); }

if (k !== T.length) throw new Error(`cenas ${k} != cortes ${T.length}`);
const sb = {
  versao: 1, titulo: 'Por que o banheiro não fede?',
  formato: { largura: 1080, altura: 1920, fps: 30 }, duracao: DUR,
  audio: 'narracao.wav', palavras: 'palavras.json',
  legendas: { ativo: true, palavrasPorBloco: 1, corDestaque: '#ffffff' },
  ambiente: { horario: 'dia', fundo: 'interior', chao: 'madeira' },
  cenas: S,
};
fs.writeFileSync(`${DIR}/storyboard.json`, JSON.stringify(sb, null, 1));
console.log(`${S.length} cenas, ${DUR}s`);
