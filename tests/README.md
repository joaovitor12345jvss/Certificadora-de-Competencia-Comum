# Testes de Acessibilidade — Descomplica Web

Suíte automatizada que valida os recursos de acessibilidade implementados na
página do REA Descomplica Web (`index.html`, `style.css`, `script.js`).

## Execução

```bash
cd tests
npm install
npm test
```

O comando `npm test` executa `node --test` sobre todos os arquivos `*.test.js`.

## Conteúdo da suíte

| Arquivo | Escopo |
| :--- | :--- |
| `axe.test.js` | Auditoria automatizada com axe-core nos critérios do WCAG 2.0 e 2.1, níveis A e AA. |
| `contraste.test.js` | Relação de contraste WCAG dos pares de cor da interface (temas claro e escuro). |
| `estrutura.test.js` | Verificações de estrutura semântica e atributos de acessibilidade do HTML. |
| `comportamento.test.js` | Comportamento acessível dos recursos interativos (tema, narrador, lupa, quiz, verificador e checklist). |
| `util.js` | Funções auxiliares compartilhadas (carregamento do DOM e cálculo de contraste). |

## Ferramentas

- **Node.js** com o executor de testes nativo (`node --test`).
- **jsdom** para carregar o `index.html` em um ambiente de DOM.
- **axe-core** para a auditoria automatizada de conformidade com o WCAG.
