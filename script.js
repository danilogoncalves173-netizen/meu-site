// Verificador de força de senha.
// Privacidade: a senha é analisada só na memória do navegador. Este script não faz
// nenhuma requisição de rede, não usa localStorage, sessionStorage, cookies nem
// console, e o campo não fica dentro de um <form> (nada é enviado).
// Além disso, a Content-Security-Policy do index.html bloqueia conexões (connect-src 'none').

(function () {
  "use strict";

  const campo = document.getElementById("campo-senha");
  const botaoMostrar = document.getElementById("mostrar");
  const barra = document.getElementById("barra");
  const resultado = document.getElementById("resultado");
  const criterios = document.querySelectorAll("#criterios li");
  const caixaDicas = document.getElementById("dicas");
  const listaDicas = document.getElementById("lista-dicas");

  document.getElementById("ano").textContent = new Date().getFullYear();

  // Senhas e palavras muito usadas (lista curta, só para exemplo).
  const COMUNS = [
    "123456", "12345678", "123456789", "password", "senha", "senha123", "qwerty",
    "abc123", "111111", "123123", "admin", "iloveyou", "brasil", "flamengo",
    "corinthians", "palmeiras", "amor", "teste", "welcome", "letmein", "000000"
  ];

  const SEQUENCIAS = [
    "abcdefghijklmnopqrstuvwxyz",
    "01234567890",
    "qwertyuiopasdfghjklzxcvbnm"
  ];

  function temSequencia(senha) {
    const s = senha.toLowerCase();
    for (const seq of SEQUENCIAS) {
      for (let i = 0; i <= seq.length - 4; i++) {
        const trecho = seq.slice(i, i + 4);
        const invertido = trecho.split("").reverse().join("");
        if (s.includes(trecho) || s.includes(invertido)) return true;
      }
    }
    return false;
  }

  function analisar(senha) {
    const regras = {
      tamanho: senha.length >= 12,
      minuscula: /[a-z]/.test(senha),
      maiuscula: /[A-Z]/.test(senha),
      numero: /[0-9]/.test(senha),
      simbolo: /[^A-Za-z0-9]/.test(senha)
    };

    const minuscula = senha.toLowerCase();
    const comum = COMUNS.some((p) => minuscula.includes(p));
    const repeticao = /(.)\1{2,}/.test(senha); // ex.: "aaa", "111"
    const sequencia = temSequencia(senha);

    // Pontuação: tamanho pesa mais, variedade de caracteres soma pontos.
    let pontos = 0;
    if (senha.length >= 8) pontos += 1;
    if (senha.length >= 12) pontos += 1;
    if (senha.length >= 16) pontos += 1;
    const tipos = ["minuscula", "maiuscula", "numero", "simbolo"].filter((r) => regras[r]).length;
    pontos += tipos;
    if (comum) pontos -= 3;
    if (repeticao) pontos -= 1;
    if (sequencia) pontos -= 1;
    if (senha.length < 8) pontos = Math.min(pontos, 1);

    let nivel;
    if (pontos >= 6) nivel = "forte";
    else if (pontos >= 4) nivel = "media";
    else nivel = "fraca";

    const dicas = [];
    if (senha.length < 12) dicas.push("Use pelo menos 12 caracteres. Quanto mais longa, melhor.");
    if (!regras.maiuscula) dicas.push("Inclua letras maiúsculas.");
    if (!regras.minuscula) dicas.push("Inclua letras minúsculas.");
    if (!regras.numero) dicas.push("Adicione números.");
    if (!regras.simbolo) dicas.push("Adicione símbolos, como ! @ # $ % & *.");
    if (comum) dicas.push("Evite senhas ou palavras muito conhecidas, como \"123456\" ou \"senha\".");
    if (repeticao) dicas.push("Evite repetir o mesmo caractere várias vezes seguidas.");
    if (sequencia) dicas.push("Evite sequências como \"abcd\", \"1234\" ou \"qwer\".");
    if (nivel !== "forte") {
      dicas.push("Experimente uma frase-senha: várias palavras aleatórias, como \"Cafe-Lua-Trem-42!\".");
    }
    dicas.push("Não reutilize a mesma senha em vários sites e considere usar um gerenciador de senhas.");

    return { regras, nivel, pontos, dicas };
  }

  const TEXTOS = {
    fraca: { rotulo: "Senha fraca", largura: "33%" },
    media: { rotulo: "Senha média", largura: "66%" },
    forte: { rotulo: "Senha forte", largura: "100%" }
  };

  function atualizar() {
    const senha = campo.value;

    if (!senha) {
      barra.className = "barra";
      barra.style.width = "0";
      resultado.className = "resultado";
      resultado.textContent = "Comece a digitar para ver o resultado.";
      criterios.forEach((li) => li.classList.remove("ok"));
      caixaDicas.hidden = true;
      listaDicas.replaceChildren();
      return;
    }

    const { regras, nivel, dicas } = analisar(senha);

    barra.className = "barra " + nivel;
    barra.style.width = TEXTOS[nivel].largura;
    resultado.className = "resultado " + nivel;
    resultado.textContent = TEXTOS[nivel].rotulo;

    criterios.forEach((li) => li.classList.toggle("ok", regras[li.dataset.regra]));

    // textContent evita qualquer interpretação de HTML.
    listaDicas.replaceChildren(
      ...dicas.map((d) => {
        const li = document.createElement("li");
        li.textContent = d;
        return li;
      })
    );
    caixaDicas.hidden = false;
  }

  campo.addEventListener("input", atualizar);

  botaoMostrar.addEventListener("click", () => {
    const oculto = campo.type === "password";
    campo.type = oculto ? "text" : "password";
    botaoMostrar.textContent = oculto ? "Ocultar" : "Mostrar";
    botaoMostrar.setAttribute("aria-label", oculto ? "Ocultar senha" : "Mostrar senha");
  });

  // Limpa o campo ao sair ou voltar para a página (evita que o navegador restaure a senha do cache).
  window.addEventListener("pageshow", () => { campo.value = ""; atualizar(); });
  window.addEventListener("pagehide", () => { campo.value = ""; });
})();
