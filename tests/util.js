'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');

const RAIZ = path.resolve(__dirname, '..');
const CAMINHO_HTML = path.join(RAIZ, 'index.html');

// Lê o index.html uma única vez.
const HTML = fs.readFileSync(CAMINHO_HTML, 'utf8');

// Cria um DOM a partir do index.html, sem baixar recursos externos
// (fontes, vídeos do YouTube). Por padrão não executa scripts; a auditoria
// axe-core usa runScripts para poder injetar a biblioteca na janela.
function criarDomEstatico(opcoes = {}) {
  const config = {
    url: 'http://localhost/',
    pretendToBeVisual: true,
  };
  if (opcoes.runScripts) config.runScripts = opcoes.runScripts;
  return new JSDOM(HTML, config);
}

// Fórmula de contraste do WCAG 2.1 (mesma lógica de luminanciaRelativa()
// usada no script.js do projeto).
function luminanciaRelativa(hex) {
  const valor = hex.replace('#', '');
  const rgb = [0, 2, 4].map((p) => parseInt(valor.slice(p, p + 2), 16) / 255);
  const linear = rgb.map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

function razaoContraste(corTexto, corFundo) {
  const l1 = luminanciaRelativa(corTexto);
  const l2 = luminanciaRelativa(corFundo);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

module.exports = {
  RAIZ,
  CAMINHO_HTML,
  HTML,
  criarDomEstatico,
  luminanciaRelativa,
  razaoContraste,
};
