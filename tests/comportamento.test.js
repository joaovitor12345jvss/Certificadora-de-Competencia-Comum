'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { criarDomEstatico } = require('./util');

const SCRIPT = fs.readFileSync(path.resolve(__dirname, '..', 'script.js'), 'utf8');

// Monta um DOM com o script.js do projeto em execução, substituindo por
// stubs os recursos do navegador ausentes no ambiente de teste
// (síntese de voz, rolagem e diálogos).
function montarComScript() {
  const dom = criarDomEstatico({ runScripts: 'dangerously' });
  const { window } = dom;

  window.scrollTo = () => {};
  window.alert = () => {};
  window.requestAnimationFrame = (cb) => cb();
  window.speechSynthesis = { falou: null, speak(u) { this.falou = u; }, cancel() {} };
  window.SpeechSynthesisUtterance = function (texto) { this.text = texto; };

  const script = window.document.createElement('script');
  script.textContent = SCRIPT;
  window.document.body.appendChild(script);

  // Dispara o DOMContentLoaded para ativar os inicializadores (quiz,
  // verificador de contraste e checklist).
  window.document.dispatchEvent(new window.Event('DOMContentLoaded', { bubbles: true }));

  return dom;
}

test('Alternância de tema altera data-tema e persiste a preferência', () => {
  const dom = montarComScript();
  const { window } = dom;
  const body = window.document.body;

  assert.equal(body.getAttribute('data-tema'), 'claro');
  window.alternarTema();
  assert.equal(body.getAttribute('data-tema'), 'escuro');
  assert.equal(window.localStorage.getItem('tema'), 'escuro');
  window.alternarTema();
  assert.equal(body.getAttribute('data-tema'), 'claro');
  assert.equal(window.localStorage.getItem('tema'), 'claro');

  dom.window.close();
});

test('Narrador alterna aria-pressed e o rótulo do botão', () => {
  const dom = montarComScript();
  const { window } = dom;
  const botao = window.document.getElementById('btn-narrador');

  assert.equal(botao.getAttribute('aria-pressed'), 'false');
  window.alternarNarrador();
  assert.equal(botao.getAttribute('aria-pressed'), 'true');
  assert.equal(botao.textContent, '⏹️ Parar Narrador');
  window.alternarNarrador();
  assert.equal(botao.getAttribute('aria-pressed'), 'false');
  assert.equal(botao.textContent, '🔊 Ativar Narrador');

  dom.window.close();
});

test('Lupa alterna aria-pressed do botão correspondente', () => {
  const dom = montarComScript();
  const { window } = dom;
  const botao = window.document.getElementById('btn-lupa');

  assert.equal(botao.getAttribute('aria-pressed'), 'false');
  window.alternarLupa();
  assert.equal(botao.getAttribute('aria-pressed'), 'true');
  window.alternarLupa();
  assert.equal(botao.getAttribute('aria-pressed'), 'false');

  dom.window.close();
});

test('Quiz renderiza a primeira pergunta com suas opções', () => {
  const dom = montarComScript();
  const { window } = dom;

  const pergunta = window.document.getElementById('quiz-pergunta');
  const opcoes = window.document.querySelectorAll('#quiz-opcoes .opcao-quiz');
  assert.ok((pergunta.textContent || '').trim().length > 0, 'pergunta não renderizada');
  assert.ok(opcoes.length >= 2, 'opções não renderizadas');
  assert.equal(
    window.document.getElementById('quiz-progresso').textContent,
    'Pergunta 1 de 5',
  );

  dom.window.close();
});

test('Verificador de contraste calcula a relação WCAG a partir das cores', () => {
  const dom = montarComScript();
  const { window } = dom;

  const corTexto = window.document.getElementById('cor-texto');
  const corFundo = window.document.getElementById('cor-fundo');
  corTexto.value = '#000000';
  corFundo.value = '#FFFFFF';
  corTexto.dispatchEvent(new window.Event('input', { bubbles: true }));

  // Preto sobre branco = 21:1 (máximo possível).
  assert.equal(window.document.getElementById('valor-contraste').textContent, '21,00:1');
  assert.match(window.document.getElementById('status-contraste').textContent, /AA para texto normal/);

  dom.window.close();
});

test('Checklist atualiza a contagem ao marcar itens', () => {
  const dom = montarComScript();
  const { window } = dom;

  const caixas = [...window.document.querySelectorAll('#checklist-lista input[type="checkbox"]')];
  caixas[0].checked = true;
  caixas[0].dispatchEvent(new window.Event('change', { bubbles: true }));
  caixas[1].checked = true;
  caixas[1].dispatchEvent(new window.Event('change', { bubbles: true }));

  assert.equal(
    window.document.getElementById('checklist-contagem').textContent,
    '2 de 10 itens verificados',
  );

  dom.window.close();
});
