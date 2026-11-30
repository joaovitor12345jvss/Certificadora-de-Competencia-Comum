'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { criarDomEstatico } = require('./util');

const dom = criarDomEstatico();
const doc = dom.window.document;

function nomeAcessivel(el) {
  // Nome acessível simplificado: aria-label quando presente, senão o texto.
  const aria = el.getAttribute('aria-label');
  return (aria && aria.trim()) || (el.textContent || '').trim();
}

test('Idioma da página declarado como pt-BR', () => {
  assert.equal(doc.documentElement.getAttribute('lang'), 'pt-BR');
});

test('Documento possui título não vazio', () => {
  assert.ok(doc.title && doc.title.trim().length > 0);
});

test('Meta viewport definida (responsividade)', () => {
  const viewport = doc.querySelector('meta[name="viewport"]');
  assert.ok(viewport, 'meta viewport ausente');
  assert.match(viewport.getAttribute('content') || '', /width=device-width/);
});

test('Existe exatamente um elemento h1', () => {
  assert.equal(doc.querySelectorAll('h1').length, 1);
});

test('Todos os iframes de vídeo possuem title não vazio', () => {
  const iframes = [...doc.querySelectorAll('iframe')];
  assert.ok(iframes.length > 0, 'nenhum iframe encontrado');
  for (const frame of iframes) {
    const title = (frame.getAttribute('title') || '').trim();
    assert.ok(title.length > 0, `iframe sem title: ${frame.getAttribute('src')}`);
  }
});

test('Botões de controle de acessibilidade são <button> com nome acessível', () => {
  for (const id of ['btn-tema', 'btn-lupa', 'btn-narrador']) {
    const botao = doc.getElementById(id);
    assert.ok(botao, `botão #${id} ausente`);
    assert.equal(botao.tagName.toLowerCase(), 'button');
    assert.ok(nomeAcessivel(botao).length > 0, `botão #${id} sem nome acessível`);
  }
});

test('Botões de alternância (lupa e narrador) expõem estado via aria-pressed', () => {
  for (const id of ['btn-lupa', 'btn-narrador']) {
    const botao = doc.getElementById(id);
    assert.ok(botao.hasAttribute('aria-pressed'), `#${id} sem aria-pressed`);
    assert.equal(botao.getAttribute('aria-pressed'), 'false');
  }
});

test('Todos os itens do menu de navegação são elementos <button>', () => {
  const navBtns = [...doc.querySelectorAll('.nav-spa .nav-btn')];
  assert.ok(navBtns.length >= 1);
  for (const btn of navBtns) {
    assert.equal(btn.tagName.toLowerCase(), 'button');
    assert.ok((btn.textContent || '').trim().length > 0);
  }
});

test('Campos de cor do verificador possuem rótulo <label> associado', () => {
  for (const id of ['cor-texto', 'cor-fundo']) {
    const campo = doc.getElementById(id);
    assert.ok(campo, `campo #${id} ausente`);
    const label = campo.closest('label');
    assert.ok(label, `campo #${id} não está dentro de um <label>`);
    assert.ok((label.textContent || '').trim().length > 0, `rótulo de #${id} vazio`);
  }
});

test('Todos os checkboxes do checklist possuem rótulo textual', () => {
  const caixas = [...doc.querySelectorAll('#checklist-lista input[type="checkbox"]')];
  assert.ok(caixas.length === 10, `esperado 10 itens, encontrado ${caixas.length}`);
  for (const caixa of caixas) {
    const label = caixa.closest('label');
    assert.ok(label, 'checkbox fora de <label>');
    assert.ok((label.textContent || '').trim().length > 0, 'rótulo de checkbox vazio');
  }
});

test('Imagem informativa possui texto alternativo descritivo', () => {
  const sucesso = doc.querySelector('#imagens .caixa-exemplo.sucesso img');
  assert.ok(sucesso, 'imagem de exemplo acessível ausente');
  assert.ok((sucesso.getAttribute('alt') || '').trim().length > 0, 'alt descritivo ausente');
});

test('Exemplo didático "Sem Descrição" usa alt vazio (ignorado por leitores de tela)', () => {
  const semDescricao = doc.querySelector('#imagens .caixa-exemplo.erro img');
  assert.ok(semDescricao, 'imagem do exemplo "Sem Descrição" ausente');
  assert.equal(semDescricao.getAttribute('alt'), '');
});

test('Mensagem de erro acessível combina texto e ícone (não depende só da cor)', () => {
  const msg = doc.querySelector('.mensagem-com-icone');
  assert.ok(msg, 'mensagem acessível ausente');
  assert.match(msg.textContent, /Erro:/);
  const icone = msg.querySelector('[aria-hidden="true"]');
  assert.ok(icone, 'ícone decorativo sem aria-hidden');
});

test('Regiões semânticas de página presentes (header e main)', () => {
  assert.ok(doc.querySelector('header'), 'header ausente');
  assert.ok(doc.querySelector('main'), 'main ausente');
});
