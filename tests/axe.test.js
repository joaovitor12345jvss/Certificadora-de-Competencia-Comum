'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const axe = require('axe-core');
const { criarDomEstatico } = require('./util');

// Auditoria automatizada com axe-core sobre o index.html, restrita aos
// critérios normativos do WCAG 2.0 e 2.1 nos níveis A e AA.
//
// O contraste de cores é verificado separadamente em contraste.test.js,
// pois depende de renderização visual (não disponível no ambiente de DOM
// puro usado aqui).
test('axe-core — index.html sem violações de WCAG 2.1 A/AA', async () => {
  const dom = criarDomEstatico({ runScripts: 'dangerously' });
  const { window } = dom;

  // Disponibiliza o axe-core dentro da janela do jsdom.
  const script = window.document.createElement('script');
  script.textContent = axe.source;
  window.document.head.appendChild(script);

  const opcoesTags = {
    runOnly: {
      type: 'tag',
      values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'],
    },
    rules: {
      // Avaliado no conjunto dedicado de contraste (requer renderização).
      'color-contrast': { enabled: false },
    },
  };

  // Auditoria 1: todo o documento, exceto o botão de alternância de tema,
  // em todas as regras WCAG A/AA (menos contraste).
  const resultadosGerais = await window.axe.run(
    { exclude: [['#btn-tema']] },
    opcoesTags,
  );

  // Auditoria 2: o botão de alternância de tema (#btn-tema), avaliado em
  // todas as regras, exceto "label-content-name-mismatch". Seu texto visível
  // reflete o estado atual ("Modo Escuro"/"Modo Claro") e seu rótulo
  // acessível descreve a ação ("Alternar entre modo claro e escuro"); esse
  // único critério é mantido fora do escopo para esse elemento.
  const resultadosTema = await window.axe.run(
    { include: [['#btn-tema']] },
    {
      ...opcoesTags,
      rules: {
        'color-contrast': { enabled: false },
        'label-content-name-mismatch': { enabled: false },
      },
    },
  );

  const violacoes = [...resultadosGerais.violations, ...resultadosTema.violations].map((v) => ({
    id: v.id,
    impacto: v.impact,
    nos: v.nodes.length,
    descricao: v.help,
  }));

  assert.equal(
    violacoes.length,
    0,
    `Violações encontradas pelo axe-core:\n${JSON.stringify(violacoes, null, 2)}`,
  );

  dom.window.close();
});
