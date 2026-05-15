const setupContainer = document.getElementById('setup-container');
const gameContainer = document.getElementById('game-container');
const wordDisplay = document.getElementById('word-display');
const gameMessage = document.getElementById('game-message');
const errorCount = document.getElementById('error-count');
const resetBtn = document.getElementById('reset-btn');

const audioAcerto = document.getElementById('audio-acerto');
const audioErro = document.getElementById('audio-erro');
const audioVitoria = document.getElementById('audio-vitoria');

const URL_API = 'https://api-palavras-8ptt.onrender.com/';

async function iniciarJogo(event) {
    if (event.key == "Enter") {
        const nickname = document.getElementById('nickname-input').value;

        if (!nickname) {
            alert('Preencha o seu nome');
            return;
        }

        const response = await fetch(`${URL_API}/iniciar`, {
            method: 'POST',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nickname: nickname })
        });

        const data = await response.json();

        if (data.erro) {
            alert(data.erro);
            return;
        }

        setupContainer.classList.add('hidden');
        gameContainer.classList.remove('hidden');
        document.getElementById('player-display').innerText = data.mensagem;

        buscarPalavra();
    }
}

async function buscarPalavra() {
    const response = await fetch(`${URL_API}/status`, {
        credentials: 'include',
    });

    const data = await response.json();

    wordDisplay.innerHTML = '';

    if (data.dica) {
        document.getElementById('hint-display').innerText = data.dica;
        document.getElementById('hint-container').classList.remove('hidden');
    }

    for (let i = 0; i < data.qtde_caracteres; i++) {
        const span = document.createElement('span');
        span.className = 'letter-slot';
        span.id = `slot-${i}`;
        wordDisplay.appendChild(span);
    }
}

async function tentarLetra(event) {
    if (event.key == "Enter") {
        const input = document.getElementById('letter-input');
        const caractere = input.value;
        input.value = '';
        input.focus();

        if (!caractere) {
            alert('Digite um caractere para jogar!');
            return;
        }

        const response = await fetch(`${URL_API}/tentativa`, {
            method: "POST",
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ caractere: caractere })
        });

        const data = await response.json();

        if (data.posicoes && data.posicoes.length > 0) {
            audioAcerto.currentTime = 0;
            audioAcerto.play().catch(erro => console.log("Erro no áudio de acerto:", erro));
        } else {
            audioErro.currentTime = 0;
            audioErro.play().catch(erro => console.log("Erro no áudio de erro:", erro));
        }

        if (data.posicoes) {
            data.posicoes.forEach(pos => {
                document.getElementById(`slot-${pos}`).innerText = caractere;
            });
        }

        errorCount.innerText = data.erros_atuais;
        gameMessage.innerText = data.mensagem;

        if (data.status_jogo && !data.status_jogo.toLowerCase().includes('jogando')) {
            resetBtn.classList.remove('hidden');
            input.disabled = true;

            if (data.status_jogo.toLowerCase().includes('derrota')) {
                gameMessage.style.color = '#d32f2f';
                document.body.style.background = '#ffcdd2';
                
                const palavra = data.palavra_secreta || data.palavra || "Indisponível";
                const wordReveal = document.getElementById('word-reveal');
                wordReveal.innerText = `A palavra era: ${palavra}`;
                wordReveal.classList.remove('hidden');
                
            } else {
                gameMessage.style.color = '#2e7d32';
                document.body.style.background = '#c8e6c9';
                
                audioVitoria.volume = 1.0; 
                audioVitoria.currentTime = 0;
                audioVitoria.play().catch(erro => console.log("Erro no áudio de vitória:", erro));
            }
        }
    }
}

function reiniciarJogo() {
    location.reload();
}