
function mudarSeccao(idSeccao, evento) {
    // 1. Esconde todas as secções
    const secoes = document.querySelectorAll('.secao-spa');
    secoes.forEach(secao => secao.classList.remove('ativa'));

    // 2. Remove a classe 'ativo' de todos os botões do menu
    const botoes = document.querySelectorAll('.nav-btn');
    botoes.forEach(botao => botao.classList.remove('ativo'));

    // 3. Mostra a secção selecionada
    const secaoAtiva = document.getElementById(idSeccao);
    if (secaoAtiva) {
        secaoAtiva.classList.add('ativa');
    }

    // 4. Ativa o botão correspondente no menu
    if (evento && evento.currentTarget) {
        evento.currentTarget.classList.add('ativo');
    } else {
        botoes.forEach(botao => {
            if (botao.getAttribute('onclick').includes(idSeccao)) {
                botao.classList.add('ativo');
            }
        });
    }

    // 5. Rola suavemente para o topo do conteúdo
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Se o narrador estiver ativo,
    // começa a leitura da nova seção
    if (narradorAtivo) {
        narrarSecao();
    }
}

// Função auxiliar para o botão principal de introdução
function mudarSeccaoParaBotao() {
    mudarSeccao('botoes');
}

// Alterna entre o tema claro e o tema escuro
function alternarTema() {
    const body = document.body;
    const btnTema = document.getElementById('btn-tema');

    if (body.getAttribute('data-tema') === 'escuro') {
        body.setAttribute('data-tema', 'claro');
        btnTema.textContent = '🌙 Modo Escuro';
        localStorage.setItem('tema', 'claro');
    } else {
        body.setAttribute('data-tema', 'escuro');
        btnTema.textContent = '☀️ Modo Claro';
        localStorage.setItem('tema', 'escuro');
    }
}

// Ao carregar a página, verifica se o utilizador já tinha uma preferência de tema guardada
window.addEventListener('DOMContentLoaded', () => {
    const temaGuardado = localStorage.getItem('tema');
    const btnTema = document.getElementById('btn-tema');

    if (temaGuardado === 'escuro') {
        document.body.setAttribute('data-tema', 'escuro');
        if (btnTema) btnTema.textContent = '☀️ Modo Claro';
    }
});

// Reproduz a página dentro da lente para ampliar a área sob o cursor.
let lupaAtiva = false;
let iframeLupa = null;
let ultimoX = innerWidth / 2;
let ultimoY = innerHeight / 2;
const aumentoLupa = 2;

function sincronizarLupa() {
    if (!lupaAtiva || !iframeLupa?.contentDocument?.body) return;
    const origem = document.body;
    const destino = iframeLupa.contentDocument.body;
    destino.setAttribute('data-tema', origem.getAttribute('data-tema'));
    // A navegação por seções e os botões são refletidos na cópia.
    origem.querySelectorAll('.secao-spa, .nav-btn').forEach(el => {
        const copia = iframeLupa.contentDocument.getElementById(el.id) ||
            (el.classList.contains('nav-btn') ? [...destino.querySelectorAll('.nav-btn')][[...origem.querySelectorAll('.nav-btn')].indexOf(el)] : null);
        if (copia) copia.className = el.className;
    });
}

function posicionarLupa(x, y) {
    if (!lupaAtiva || !iframeLupa) return;
    ultimoX = x; ultimoY = y;
    const lupa = document.getElementById('lupa');
    const raio = lupa.offsetWidth / 2;
    lupa.style.left = `${x - raio}px`;
    lupa.style.top = `${y - raio}px`;
    iframeLupa.style.left = `${raio - aumentoLupa * x}px`;
    iframeLupa.style.top = `${raio - aumentoLupa * y}px`;
    iframeLupa.contentWindow?.scrollTo(window.scrollX, window.scrollY);
}

function alternarLupa() {
    const lupa = document.getElementById('lupa');
    const botao = document.getElementById('btn-lupa');
    lupaAtiva = !lupaAtiva;
    botao.setAttribute('aria-pressed', String(lupaAtiva));
    botao.textContent = lupaAtiva ? '🔍 Desativar Lupa' : '🔍 Ativar Lupa';
    botao.setAttribute('aria-label', lupaAtiva ? 'Desativar lupa de ampliação' : 'Ativar lupa de ampliação');
    lupa.classList.toggle('ativa', lupaAtiva);
    if (!lupaAtiva) { lupa.replaceChildren(); iframeLupa = null; return; }

    // srcdoc mantém a aparência e as imagens da página original.
    const corpo = document.body.cloneNode(true);
    corpo.querySelector('#lupa')?.remove();
    corpo.querySelectorAll('script').forEach(s => s.remove());
    const base = `<base href="${document.baseURI.replaceAll('"', '&quot;')}">`;
    const estilos = [...document.head.querySelectorAll('link[rel="stylesheet"], style')]
        .map(el => el.outerHTML).join('');
    iframeLupa = document.createElement('iframe');
    iframeLupa.title = 'Visualização ampliada';
    iframeLupa.tabIndex = -1;
    iframeLupa.setAttribute('aria-hidden', 'true');
    iframeLupa.style.width = `${innerWidth}px`;
    iframeLupa.style.height = `${innerHeight}px`;
    iframeLupa.style.transform = `scale(${aumentoLupa})`;
    iframeLupa.srcdoc = `<!doctype html><html lang="pt-BR"><head>${base}${estilos}</head>${corpo.outerHTML}</html>`;
    iframeLupa.addEventListener('load', () => { sincronizarLupa(); posicionarLupa(ultimoX, ultimoY); });
    lupa.appendChild(iframeLupa);
    posicionarLupa(ultimoX, ultimoY);
}

document.addEventListener('pointermove', e => {
    if (lupaAtiva && e.pointerType !== 'touch') posicionarLupa(e.clientX, e.clientY);
});
window.addEventListener('scroll', () => { if (lupaAtiva) posicionarLupa(ultimoX, ultimoY); }, { passive: true });
window.addEventListener('resize', () => {
    if (lupaAtiva) { alternarLupa(); alternarLupa(); }
});
new MutationObserver(() => sincronizarLupa()).observe(document.body, {
    attributes: true, attributeFilter: ['data-tema'], subtree: false
});
// Atualiza o conteúdo ampliado depois de trocar de seção.
document.addEventListener('click', () => { if (lupaAtiva) requestAnimationFrame(sincronizarLupa); });


/* ==========================================
   NARRADOR DE TEXTO
========================================== */

// Guarda se o narrador está ativo ou não
let narradorAtivo = false;

// Recurso do navegador responsável pela fala
const sintetizador = window.speechSynthesis;

// Função responsável por ler a seção atual
function narrarSecao() {

    // Interrompe uma leitura anterior
    sintetizador.cancel();

    // Se o narrador estiver desligado, não faz nada
    if (!narradorAtivo) {
        return;
    }

    // Procura a seção que está visível
    const secao = document.querySelector('.secao-spa.ativa');

    // Se não encontrar a seção, encerra a função
    if (!secao) {
        return;
    }

    // Pega o texto da seção
    const texto = secao.innerText;

    // Cria uma fala com esse texto
    const fala = new SpeechSynthesisUtterance(texto);

    // Configura a voz
    fala.lang = 'pt-BR';
    fala.rate = 1;
    fala.pitch = 1;
    fala.volume = 1;

    // Inicia a narração
    sintetizador.speak(fala);
}


// Função responsável por ligar e desligar
function alternarNarrador() {

    // Procura o botão no HTML
    const botao = document.getElementById('btn-narrador');

    // Verifica se o navegador suporta narração
    if (!('speechSynthesis' in window)) {
        alert('Seu navegador não suporta narração de texto.');
        return;
    }

    // Inverte o estado do narrador
    narradorAtivo = !narradorAtivo;

    // Atualiza a informação de acessibilidade
    botao.setAttribute('aria-pressed', String(narradorAtivo));

    if (narradorAtivo) {

        // Altera o texto do botão
        botao.textContent = '⏹️ Parar Narrador';

        // Começa a leitura
        narrarSecao();

    } else {

        // Volta ao texto original
        botao.textContent = '🔊 Ativar Narrador';

        // Para a leitura
        sintetizador.cancel();
    }
}

/* ==========================================
   ATIVIDADES EDUCACIONAIS
========================================== */

// Quiz de acessibilidade
const perguntasQuiz = [
    { pergunta: 'Qual elemento HTML é mais adequado para criar um botão de ação?', opcoes: ['<div>', '<button>', '<span>'], correta: 1, explicacao: 'A tag button já oferece semântica e interação por teclado.' },
    { pergunta: 'Para que serve o atributo alt em uma imagem informativa?', opcoes: ['Definir o tamanho da imagem', 'Fornecer uma descrição textual', 'Mudar a cor da imagem'], correta: 1, explicacao: 'O texto alternativo transmite a informação da imagem a quem utiliza leitor de tela.' },
    { pergunta: 'Qual contraste mínimo WCAG AA é recomendado para texto normal?', opcoes: ['2:1', '3:1', '4,5:1'], correta: 2, explicacao: 'Para texto normal, o critério AA exige relação mínima de 4,5:1.' },
    { pergunta: 'Por que não devemos transmitir um erro somente pela cor vermelha?', opcoes: ['Porque todos enxergam igual', 'Porque algumas pessoas podem não distinguir a cor', 'Porque vermelho não pode ser usado'], correta: 1, explicacao: 'Combine cor com texto, ícone ou outra indicação compreensível.' },
    { pergunta: 'Qual tecla normalmente move o foco para o próximo controle?', opcoes: ['Tab', 'Esc', 'Caps Lock'], correta: 0, explicacao: 'A tecla Tab permite avançar entre elementos interativos.' }
];
let indicePergunta = 0;
let acertosQuiz = 0;
let respondeuQuiz = false;

function renderizarPergunta() {
    const pergunta = perguntasQuiz[indicePergunta];
    const titulo = document.getElementById('quiz-pergunta');
    const opcoes = document.getElementById('quiz-opcoes');
    const feedback = document.getElementById('quiz-feedback');
    const proximo = document.getElementById('quiz-proximo');
    if (!titulo || !opcoes) return;

    document.getElementById('quiz-progresso').textContent = `Pergunta ${indicePergunta + 1} de ${perguntasQuiz.length}`;
    document.getElementById('quiz-pontos').textContent = `${acertosQuiz} ${acertosQuiz === 1 ? 'acerto' : 'acertos'}`;
    titulo.textContent = pergunta.pergunta;
    opcoes.replaceChildren();
    feedback.textContent = '';
    respondeuQuiz = false;
    proximo.disabled = true;
    proximo.textContent = indicePergunta === perguntasQuiz.length - 1 ? 'Ver resultado' : 'Próxima pergunta';

    pergunta.opcoes.forEach((opcao, i) => {
        const botao = document.createElement('button');
        botao.type = 'button';
        botao.className = 'opcao-quiz';
        botao.textContent = opcao;
        botao.addEventListener('click', () => responderPergunta(i));
        opcoes.appendChild(botao);
    });
}

function responderPergunta(escolha) {
    if (respondeuQuiz) return;
    respondeuQuiz = true;
    const pergunta = perguntasQuiz[indicePergunta];
    const botoes = [...document.querySelectorAll('.opcao-quiz')];
    botoes.forEach((botao, i) => {
        botao.disabled = true;
        if (i === pergunta.correta) botao.classList.add('correta');
        if (i === escolha && i !== pergunta.correta) botao.classList.add('incorreta');
    });
    const acertou = escolha === pergunta.correta;
    if (acertou) acertosQuiz++;
    document.getElementById('quiz-pontos').textContent = `${acertosQuiz} ${acertosQuiz === 1 ? 'acerto' : 'acertos'}`;
    document.getElementById('quiz-feedback').textContent = `${acertou ? 'Resposta correta! ' : 'Não foi dessa vez. '}${pergunta.explicacao}`;
    document.getElementById('quiz-proximo').disabled = false;
}

function avancarQuiz() {
    if (!respondeuQuiz) return;
    if (indicePergunta < perguntasQuiz.length - 1) {
        indicePergunta++;
        renderizarPergunta();
        return;
    }
    document.getElementById('quiz-container').innerHTML = `
        <div class="resultado-final">
            <h3>Você concluiu o quiz!</h3>
            <p>Seu resultado: <strong>${acertosQuiz} de ${perguntasQuiz.length}</strong> respostas corretas.</p>
            <p>${acertosQuiz === perguntasQuiz.length ? 'Excelente! Você acertou todas.' : acertosQuiz >= 3 ? 'Muito bem! Continue praticando.' : 'Continue estudando e tente novamente.'}</p>
            <button type="button" class="botao-acao-principal" id="quiz-reiniciar-final">Refazer quiz</button>
        </div>`;
    document.getElementById('quiz-reiniciar-final').addEventListener('click', reiniciarQuiz);
}

function reiniciarQuiz() {
    indicePergunta = 0;
    acertosQuiz = 0;
    const container = document.getElementById('quiz-container');
    container.innerHTML = `
        <div class="quiz-topo"><span id="quiz-progresso">Pergunta 1 de 5</span><span id="quiz-pontos">0 acertos</span></div>
        <h3 id="quiz-pergunta"></h3><div id="quiz-opcoes" class="quiz-opcoes"></div>
        <p id="quiz-feedback" class="feedback-quiz" aria-live="polite"></p>
        <div class="atividade-acoes"><button id="quiz-proximo" class="botao-acao-principal" type="button" disabled>Próxima pergunta</button></div>`;
    document.getElementById('quiz-proximo').addEventListener('click', avancarQuiz);
    renderizarPergunta();
}

function luminanciaRelativa(hex) {
    const valor = hex.replace('#', '');
    const rgb = [0, 2, 4].map(pos => parseInt(valor.slice(pos, pos + 2), 16) / 255);
    const linear = rgb.map(c => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
    return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

function atualizarContraste() {
    const texto = document.getElementById('cor-texto')?.value;
    const fundo = document.getElementById('cor-fundo')?.value;
    if (!texto || !fundo) return;
    const l1 = luminanciaRelativa(texto);
    const l2 = luminanciaRelativa(fundo);
    const razao = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    document.getElementById('valor-contraste').textContent = `${razao.toFixed(2).replace('.', ',')}:1`;
    document.getElementById('amostra-contraste').style.color = texto;
    document.getElementById('amostra-contraste').style.backgroundColor = fundo;
    const status = document.getElementById('status-contraste');
    const normal = razao >= 4.5;
    const grande = razao >= 3;
    status.textContent = `${normal ? 'AA para texto normal' : 'Não atende AA para texto normal'}; ${grande ? 'AA para texto grande' : 'Não atende AA para texto grande'}.`;
    status.className = normal ? 'status-ok' : 'status-atencao';
}

function atualizarChecklist() {
    const itens = [...document.querySelectorAll('#checklist-lista input[type="checkbox"]')];
    const marcados = itens.filter(item => item.checked).length;
    document.getElementById('checklist-contagem').textContent = `${marcados} de ${itens.length} itens verificados`;
    document.getElementById('checklist-progresso').style.width = `${(marcados / itens.length) * 100}%`;
}

document.addEventListener('DOMContentLoaded', () => {
    const quizProximo = document.getElementById('quiz-proximo');
    if (quizProximo) quizProximo.addEventListener('click', avancarQuiz);
    const quizReiniciar = document.getElementById('quiz-reiniciar');
    if (quizReiniciar) quizReiniciar.addEventListener('click', reiniciarQuiz);
    if (document.getElementById('quiz-pergunta')) renderizarPergunta();

    ['cor-texto', 'cor-fundo'].forEach(id => {
        document.getElementById(id)?.addEventListener('input', atualizarContraste);
    });
    atualizarContraste();

    document.querySelectorAll('#checklist-lista input[type="checkbox"]').forEach(item => {
        item.addEventListener('change', atualizarChecklist);
    });
    document.getElementById('checklist-limpar')?.addEventListener('click', () => {
        document.querySelectorAll('#checklist-lista input[type="checkbox"]').forEach(item => item.checked = false);
        atualizarChecklist();
    });
});
