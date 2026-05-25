function somar(a, b) {
  return a + b;
}

function calcularMedia(nota1, nota2) {
  return (nota1 + nota2) / 2;
}

function verificarAprovacao(media) {
  return media >= 7 ? "Aprovado" : "Reprovado";
}

function validarNome(nome) {
  return typeof nome === "string" && nome.trim().length >= 3;
}

function calcularMediaGeral(alunos) {
  const totalNotas = alunos.reduce((soma, aluno) => soma + aluno.nota, 0);
  return totalNotas / alunos.length;
}

module.exports = {
  somar,
  calcularMedia,
  verificarAprovacao,
  validarNome,
  calcularMediaGeral
};