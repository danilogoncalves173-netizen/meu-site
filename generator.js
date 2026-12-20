// Gerador de senhas.
// Privacidade: tudo acontece na memória do navegador, usando crypto.getRandomValues.
// Este script não faz requisições de rede e não salva nada (sem localStorage,
// sessionStorage ou cookies). A Content-Security-Policy do index.html também bloqueia conexões.

(function () {
  "use strict";

  const saida = document.getElementById("gerada");
  const botaoGerar = document.getElementById("gerar");
  const botaoCopiar = document.getElementById("copiar");
  const aviso = document.getElementById("aviso-copia");
  const modos = document.querySelectorAll('input[name="modo"]');
  const blocoFrase = document.getElementById("opcoes-frase");
  const blocoAleatoria = document.getElementById("opcoes-aleatoria");
  const qtdPalavras = document.getElementById("qtd-palavras");
  const valorPalavras = document.getElementById("valor-palavras");
  const tamanho = document.getElementById("tamanho");
  const valorTamanho = document.getElementById("valor-tamanho");
  const usarSimbolos = document.getElementById("usar-simbolos");
  const forcaGerada = document.getElementById("forca-gerada");

  // Palavras comuns, sem acento, fáceis de digitar no celular.
  const PALAVRAS = (
    "agua alto amigo animal arroz azul bala banco barco bola bolo branco cabra cafe caixa calor campo " +
    "canto carro casa cavalo ceu chave chuva cidade cinco claro coisa copo corda corpo costa dado dente " +
    "doce dois dono dedo disco duro escola espelho estrela faca festa feijao ferro fogo folha forno fruta " +
    "gato gelo gente giz globo gota grande grupo hora horta ilha irmao janela jarro jogo jovem lado lago " +
    "lapis leite lento letra livro lobo lua luz maca mala mapa mar mesa metal milho mundo muro nuvem " +
    "ouro ovo padaria pagina palco pao papel parede passo pedra peixe pente perto pilha pinto planta " +
    "ponte porta prato praia preto pulo queijo quente radio rapido rato reta rio roda rosa rua sabao " +
    "sala salto sapato selva sete sino sol sombra sono suco tarde tempo terra tigre tinta tomate trem " +
    "trilha trigo tudo uva vaca vale vento verde vidro vila vinho vizinho voo zebra abelha aldeia andar " +
    "areia arvore asa balao barro beijo bicho bairro bambu bandeira barata batata bule cacho cama canoa " +
    "capa carta cesta cobre coelho colher cozinha cravo cubo curva dama danca deserto dia ema escada " +
    "esquilo faixa farol fazenda fita flor fonte forte fosso fumaca galho garfo garrafa girafa goiaba " +
    "grao grama gruta guarda ima jaca jardim joia lampada lanche leao lenha limao linha lixo loja lona " +
    "luva madeira manga manha marca mel mercado mochila moeda montanha mosca nave neve ninho noite " +
    "novo oceano onda orelha osso ovelha pacote pano pasta pato pavao pedal pelo pena pera pipa pista " +
    "poco polvo pomar poste pote pulga quadro rede regua relogio remo roupa sacola sapo seda tampa " +
    "tela tenda tesoura tijolo tinteiro toalha tora torre trator trovao tucano urso vela vestido viola " +
    "vassoura xicara zero"
  ).split(" ");

  // Número inteiro aleatório uniforme em [0, max), sem viés.
  function inteiroAleatorio(max) {
    const limite = Math.floor(0x100000000 / max) * max;
    const buf = new Uint32Array(1);
    do { crypto.getRandomValues(buf); } while (buf[0] >= limite);
    return buf[0] % max;
  }

  function escolher(lista) { return lista[inteiroAleatorio(lista.length)]; }

  function embaralhar(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = inteiroAleatorio(i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function maiuscula1(p) { return p.charAt(0).toUpperCase() + p.slice(1); }

  function gerarFrase(qtd) {
    const palavras = [];
    for (let i = 0; i < qtd; i++) palavras.push(maiuscula1(escolher(PALAVRAS)));
    const numero = String(inteiroAleatorio(100)).padStart(2, "0");
    const simbolo = escolher("!@#$%&*?".split(""));
    return palavras.join("-") + "-" + numero + simbolo;
  }

  const MINUSC = "abcdefghijkmnopqrstuvwxyz"; // sem "l" (parece 1)
  const MAIUSC = "ABCDEFGHJKLMNPQRSTUVWXYZ"; // sem "I" e "O"
  const NUMEROS = "23456789"; // sem 0, 1
  const SIMBOLOS = "!@#$%&*?-_+=";

  function gerarAleatoria(tam, comSimbolos) {
    const grupos = [MINUSC, MAIUSC, NUMEROS];
    if (comSimbolos) grupos.push(SIMBOLOS);
    const todos = grupos.join("");
    // Garante pelo menos um caractere de cada grupo e completa com o resto.
    const chars = grupos.map((g) => escolher(g.split("")));
    while (chars.length < tam) chars.push(escolher(todos.split("")));
    return embaralhar(chars).join("");
  }

  // Estimativa simples de entropia, em bits.
  function bitsFrase(qtd) {
    return qtd * Math.log2(PALAVRAS.length) + Math.log2(100) + Math.log2(8);
  }
  function bitsAleatoria(tam, comSimbolos) {
    const tamanhoAlfabeto = MINUSC.length + MAIUSC.length + NUMEROS.length + (comSimbolos ? SIMBOLOS.length : 0);
    return tam * Math.log2(tamanhoAlfabeto);
  }

  function modoAtual() {
    return document.querySelector('input[name="modo"]:checked').value;
  }

  function descreverForca(bits) {
    if (bits >= 80) return "Muito forte";
    if (bits >= 60) return "Forte";
    if (bits >= 45) return "Boa para uso comum";
    return "Fraca. Aumente o tamanho";
  }

  function gerar() {
    const frase = modoAtual() === "frase";
    let senha, bits;
    if (frase) {
      const qtd = Number(qtdPalavras.value);
      senha = gerarFrase(qtd);
      bits = bitsFrase(qtd);
    } else {
      const tam = Number(tamanho.value);
      senha = gerarAleatoria(tam, usarSimbolos.checked);
      bits = bitsAleatoria(tam, usarSimbolos.checked);
    }
    saida.value = senha;
    forcaGerada.textContent = "Força estimada: " + descreverForca(bits) + " (cerca de " + Math.round(bits) + " bits)";
    aviso.textContent = "";
    botaoCopiar.disabled = false;
  }

  function mostrarOpcoes() {
    const frase = modoAtual() === "frase";
    blocoFrase.hidden = !frase;
    blocoAleatoria.hidden = frase;
    gerar();
  }

  async function copiar() {
    if (!saida.value) return;
    try {
      await navigator.clipboard.writeText(saida.value);
      aviso.textContent = "Copiada! Guarde em um lugar seguro, ela não fica salva aqui.";
    } catch (e) {
      saida.select();
      aviso.textContent = "Selecionei a senha. Use copiar do seu celular ou computador.";
    }
  }

  modos.forEach((m) => m.addEventListener("change", mostrarOpcoes));
  qtdPalavras.addEventListener("input", () => { valorPalavras.textContent = qtdPalavras.value; gerar(); });
  tamanho.addEventListener("input", () => { valorTamanho.textContent = tamanho.value; gerar(); });
  usarSimbolos.addEventListener("change", gerar);
  botaoGerar.addEventListener("click", gerar);
  botaoCopiar.addEventListener("click", copiar);

  // Limpa a senha gerada ao sair da página.
  window.addEventListener("pagehide", () => { saida.value = ""; });
  window.addEventListener("pageshow", mostrarOpcoes);

  mostrarOpcoes();
})();
