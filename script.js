
function mostrar(id) {
  document.querySelectorAll('.tela').forEach(tela => {
    tela.classList.remove('ativa');
  });

  document.getElementById(id).classList.add('ativa');
}

function iniciar() {
  mostrar('fase1');
}

function responder(fase) {
  if (fase === 1) {
    document.getElementById('resposta1').innerText =
      'Acertou! Você é a parte mais bonita da minha vida ❤️';

    setTimeout(() => mostrar('fase2'), 1800);
  }

  if (fase === 2) {
    document.getElementById('resposta2').innerText =
      'Essa é a resposta que eu queria ouvir! ❤️';

    setTimeout(() => mostrar('fase3'), 1800);
  }
}

function finalizar() {
  mostrar('final');
}

