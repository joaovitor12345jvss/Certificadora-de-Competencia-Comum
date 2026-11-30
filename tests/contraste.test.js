'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { razaoContraste } = require('./util');

// Pares de cor de texto/fundo efetivamente usados na interface do site
// (tokens definidos em style.css, para os temas claro e escuro).
// Os critérios do WCAG 2.1 para contraste de texto são:
//   - AA  texto normal: 4,5:1
//   - AA  texto grande: 3:1
//   - AAA texto normal: 7:1
//
// Observação: os exemplos didáticos de MAU contraste do site
// (.caixa-mau-contraste e .mensagem-apenas-cor) são demonstrações
// propositais de más práticas e, por isso, não integram este conjunto.
const PARES = [
  // Tema claro
  { nome: 'Claro — texto principal sobre o fundo da página', texto: '#2D3748', fundo: '#F4F7FA' },
  { nome: 'Claro — texto principal sobre o cartão', texto: '#2D3748', fundo: '#FFFFFF' },
  { nome: 'Claro — texto secundário sobre o cartão', texto: '#4A5568', fundo: '#FFFFFF' },
  { nome: 'Claro — texto secundário sobre o fundo da página', texto: '#4A5568', fundo: '#F4F7FA' },
  { nome: 'Claro — texto da caixa de erro', texto: '#9B2C2C', fundo: '#FFF5F5' },
  { nome: 'Claro — texto da caixa de sucesso', texto: '#22543D', fundo: '#F0FFF4' },
  { nome: 'Claro — bloco de código', texto: '#E2E8F0', fundo: '#2D3748' },
  { nome: 'Claro — texto sobre a caixa de destaque', texto: '#2D3748', fundo: '#EBF8FF' },
  { nome: 'Claro — aba ativa do menu', texto: '#2D3748', fundo: '#FFFFFF' },
  // Tema escuro
  { nome: 'Escuro — texto principal sobre o fundo da página', texto: '#F1F5F9', fundo: '#121824' },
  { nome: 'Escuro — texto principal sobre o cartão', texto: '#F1F5F9', fundo: '#1E293B' },
  { nome: 'Escuro — texto secundário sobre o cartão', texto: '#CBD5E1', fundo: '#1E293B' },
  { nome: 'Escuro — texto secundário sobre o fundo da página', texto: '#CBD5E1', fundo: '#121824' },
  { nome: 'Escuro — texto da caixa de erro', texto: '#FCA5A5', fundo: '#451A03' },
  { nome: 'Escuro — texto da caixa de sucesso', texto: '#A7F3D0', fundo: '#064E3B' },
  { nome: 'Escuro — bloco de código', texto: '#38BDF8', fundo: '#0F172A' },
  { nome: 'Escuro — texto sobre a caixa de destaque', texto: '#F1F5F9', fundo: '#1E3A8A' },
];

test('Contraste de texto — os 17 pares avaliados atendem ao mínimo AA (4,5:1)', async (t) => {
  for (const par of PARES) {
    await t.test(par.nome, () => {
      const razao = razaoContraste(par.texto, par.fundo);
      assert.ok(
        razao >= 4.5,
        `Esperado >= 4,5:1 para "${par.nome}", obtido ${razao.toFixed(2)}:1`,
      );
    });
  }
});
