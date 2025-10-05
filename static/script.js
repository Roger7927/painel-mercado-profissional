// Acessando os elementos HTML
const buscarBtn = document.getElementById('buscarBtn');
const tickerInput = document.getElementById('tickerInput');
const tituloGrafico = document.querySelector('h1');
const statusTextAcoes = document.getElementById('status');
const canvasAcoes = document.getElementById('meuGrafico');

const statusTextCripto = document.getElementById('statusCripto');
const canvasCripto = document.getElementById('graficoCripto');

const statusTextEthereum = document.getElementById('statusEthereum');
const canvasEthereum = document.getElementById('graficoEthereum');

const statusTextDolar = document.getElementById('statusDolar');
const canvasDolar = document.getElementById('graficoDolar');

const statusTextOuro = document.getElementById('statusOuro');
const canvasOuro = document.getElementById('graficoOuro');

const statusTextEuro = document.getElementById('statusEuro');
const canvasEuro = document.getElementById('graficoEuro');

const currentPriceAcoes = document.getElementById('current-price-acoes');
const currentPriceBitcoin = document.getElementById('current-price-bitcoin');
const currentPriceEthereum = document.getElementById('current-price-ethereum');
const currentPriceOuro = document.getElementById('current-price-ouro');
const currentPriceDolar = document.getElementById('current-price-dolar');
const currentPriceEuro = document.getElementById('current-price-euro');

let graficoAcoes = null;
let graficoCripto = null;
let graficoEthereum = null;
let graficoDolar = null;
let graficoOuro = null;
let graficoEuro = null;
let intervaloDeAtualizacao = null;

// Funções para buscar dados de Ações
async function buscarDadosAcoes(ticker) {
    statusTextAcoes.textContent = `Carregando dados para ${ticker.toUpperCase()}...`;
    canvasAcoes.style.display = 'none';

    try {
        const resposta = await fetch(`http://127.0.0.1:5000/api/data/${ticker}`);
        if (!resposta.ok) {
            throw new Error(`Ação ${ticker.toUpperCase()} não encontrada ou erro na API.`);
        }
        const dadosJSON = await resposta.json();
        const dados = JSON.parse(dadosJSON);
        const datas = dados.map(item => new Date(item.Date).toLocaleDateString('pt-BR'));
        const precos = dados.map(item => item.Close);
        
        const precoAtual = precos[precos.length - 1].toFixed(2);
        currentPriceAcoes.textContent = `R$ ${precoAtual}`;
        
        criarGrafico(canvasAcoes, graficoAcoes, datas, precos, `Ações de ${ticker.toUpperCase()}`, '#4CAF50');
        statusTextAcoes.textContent = '';
        canvasAcoes.style.display = 'block';

    } catch (erro) {
        statusTextAcoes.textContent = `Erro: ${erro.message}`;
        if (graficoAcoes) graficoAcoes.destroy();
        canvasAcoes.style.display = 'none';
        currentPriceAcoes.textContent = `--`;
    }
}

// Funções para buscar dados de Criptomoedas
async function buscarDadosCripto(coin_id, canvasEl, statusEl, graficoVar, titulo, cor, precoEl) {
    statusEl.textContent = `Carregando dados para ${titulo}...`;
    canvasEl.style.display = 'none';

    try {
        const resposta = await fetch(`http://127.0.0.1:5000/api/cripto/${coin_id}`);
        if (!resposta.ok) {
            throw new Error(`${titulo} não encontrada ou erro na API.`);
        }
        const dados = await resposta.json();
        const datas = dados.map(item => new Date(item.date).toLocaleDateString('pt-BR'));
        const precos = dados.map(item => item.price);
        
        const precoAtual = precos[precos.length - 1].toFixed(2);
        precoEl.textContent = `$ ${precoAtual}`;
        precoEl.classList.add('price-cripto');
        
        criarGrafico(canvasEl, graficoVar, datas, precos, titulo, cor);
        statusEl.textContent = '';
        canvasEl.style.display = 'block';
    } catch (erro) {
        statusEl.textContent = `Erro: ${erro.message}`;
        if (graficoVar) graficoVar.destroy();
        canvasEl.style.display = 'none';
        precoEl.textContent = `--`;
        precoEl.classList.remove('price-cripto');
    }
}

// Funções para buscar dados de Mercadorias (Ouro, Dólar, Euro)
async function buscarDadosMercadoria(rota, canvasEl, statusEl, graficoVar, titulo, cor, precoEl) {
    statusEl.textContent = `Carregando dados para ${titulo}...`;
    canvasEl.style.display = 'none';

    try {
        const resposta = await fetch(`http://127.0.0.1:5000/api/${rota}`);
        if (!resposta.ok) {
            throw new Error(`${titulo} não encontrado ou erro na API.`);
        }
        const dadosJSON = await resposta.json();
        const dados = JSON.parse(dadosJSON);
        const datas = dados.map(item => new Date(item.Datetime).toLocaleTimeString('pt-BR'));
        const precos = dados.map(item => item.Close);
        
        const precoAtual = precos[precos.length - 1].toFixed(2);
        precoEl.textContent = `R$ ${precoAtual}`;
        precoEl.classList.add(`price-${rota}`);
        
        criarGrafico(canvasEl, graficoVar, datas, precos, titulo, cor);
        statusEl.textContent = '';
        canvasEl.style.display = 'block';
    } catch (erro) {
        statusEl.textContent = `Erro: ${erro.message}`;
        if (graficoVar) graficoVar.destroy();
        canvasEl.style.display = 'none';
        precoEl.textContent = `--`;
        precoEl.classList.remove(`price-${rota}`);
    }
}

// Função genérica para criar qualquer gráfico de linha
function criarGrafico(canvas, graficoVar, datas, precos, titulo, cor) {
    if (Chart.getChart(canvas)) {
        Chart.getChart(canvas).destroy();
    }
    const ctx = canvas.getContext('2d');
    graficoVar = new Chart(ctx, {
        type: 'line',
        data: {
            labels: datas,
            datasets: [{
                label: `Preço`,
                data: precos,
                borderColor: cor,
                tension: 0.1,
                fill: false
            }]
        },
        options: {
            plugins: {
                title: { display: true, text: `Gráfico de Preços do ${titulo}` }
            },
            scales: {
                x: {
                    title: {
                        display: true,
                        text: 'Data'
                    }
                },
                y: {
                    title: {
                        display: true,
                        text: 'Preço'
                    }
                }
            }
        }
    });
}

// Eventos e inicialização
buscarBtn.addEventListener('click', () => {
    const ticker = tickerInput.value.trim();
    if (ticker) {
        buscarDadosAcoes(ticker);
        clearInterval(intervaloDeAtualizacao);
        intervaloDeAtualizacao = setInterval(() => {
            buscarDadosAcoes(ticker);
        }, 10000);
    } else {
        alert('Por favor, digite um código de ação.');
    }
});

buscarDadosAcoes('PETR4.SA');
intervaloDeAtualizacao = setInterval(() => { buscarDadosAcoes('PETR4.SA'); }, 10000);

buscarDadosCripto('bitcoin', canvasCripto, statusTextCripto, graficoCripto, 'Bitcoin', '#FFD700', currentPriceBitcoin);
setInterval(() => { buscarDadosCripto('bitcoin', canvasCripto, statusTextCripto, graficoCripto, 'Bitcoin', '#FFD700', currentPriceBitcoin); }, 10000);

buscarDadosCripto('ethereum', canvasEthereum, statusTextEthereum, graficoEthereum, 'Ethereum', '#4B0082', currentPriceEthereum);
setInterval(() => { buscarDadosCripto('ethereum', canvasEthereum, statusTextEthereum, graficoEthereum, 'Ethereum', '#4B0082', currentPriceEthereum); }, 10000);

buscarDadosMercadoria('ouro', canvasOuro, statusTextOuro, graficoOuro, 'Ouro', '#DAA520', currentPriceOuro);
setInterval(() => { buscarDadosMercadoria('ouro', canvasOuro, statusTextOuro, graficoOuro, 'Ouro', '#DAA520', currentPriceOuro); }, 10000);

buscarDadosMercadoria('dolar', canvasDolar, statusTextDolar, graficoDolar, 'Dólar', '#32CD32', currentPriceDolar);
setInterval(() => { buscarDadosMercadoria('dolar', canvasDolar, statusTextDolar, graficoDolar, 'Dólar', '#32CD32', currentPriceDolar); }, 10000);

buscarDadosMercadoria('euro', canvasEuro, statusTextEuro, graficoEuro, 'Euro', '#00008B', currentPriceEuro);
setInterval(() => { buscarDadosMercadoria('euro', canvasEuro, statusTextEuro, graficoEuro, 'Euro', '#00008B', currentPriceEuro); }, 10000);
