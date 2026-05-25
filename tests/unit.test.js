const { describe, test, expect, beforeEach } = require('@jest/globals');

const {
  somar,
  calcularMedia,
  verificarAprovacao,
  validarNome,
  calcularMediaGeral,
} = require('../src/utils');

describe('Testes Unitários - Funções Isoladas', () => {
  
  describe('TU-001: Função de Soma', () => {
    test('deve somar dois números positivos corretamente', () => {
      expect(somar(2, 3)).toBe(5);
    });

    test('deve somar números negativos corretamente', () => {
      expect(somar(-2, 3)).toBe(1);
    });

    test('deve somar zero', () => {
      expect(somar(0, 0)).toBe(0);
    });

    test('deve somar decimais', () => {
      expect(somar(2.5, 3.5)).toBe(6);
    });
  });

  describe('TU-002: Função de Cálculo de Média', () => {
    test('deve calcular a média de duas notas corretamente', () => {
      expect(calcularMedia(8, 6)).toBe(7);
    });

    test('deve calcular média de 10 e 0', () => {
      expect(calcularMedia(10, 0)).toBe(5);
    });

    test('deve calcular média de notas iguais', () => {
      expect(calcularMedia(7, 7)).toBe(7);
    });

    test('deve calcular média com decimais', () => {
      expect(calcularMedia(8.5, 9.5)).toBe(9);
    });
  });

  describe('TU-003: Função de Verificação de Aprovação', () => {
    test('deve retornar Aprovado para média 7', () => {
      expect(verificarAprovacao(7)).toBe('Aprovado');
    });

    test('deve retornar Aprovado para média maior que 7', () => {
      expect(verificarAprovacao(9)).toBe('Aprovado');
    });

    test('deve retornar Reprovado para média menor que 7', () => {
      expect(verificarAprovacao(5)).toBe('Reprovado');
    });

    test('deve retornar Reprovado para média 0', () => {
      expect(verificarAprovacao(0)).toBe('Reprovado');
    });

    test('deve retornar Aprovado para média 10', () => {
      expect(verificarAprovacao(10)).toBe('Aprovado');
    });
  });

  describe('TU-004: Função de Validação de Nome', () => {
    test('deve aceitar nome com 3 caracteres', () => {
      expect(validarNome('Ana')).toBe(true);
    });

    test('deve aceitar nome com mais de 3 caracteres', () => {
      expect(validarNome('Joãozinho')).toBe(true);
    });

    test('deve rejeitar nome com menos de 3 caracteres', () => {
      expect(validarNome('AB')).toBe(false);
    });

    test('deve rejeitar nome vazio', () => {
      expect(validarNome('')).toBe(false);
    });

    test('deve rejeitar nome com apenas espaços', () => {
      expect(validarNome('   ')).toBe(false);
    });

    test('deve rejeitar se não for string', () => {
      expect(validarNome(123)).toBe(false);
    });

    test('deve aceitar nome com caracteres especiais', () => {
      expect(validarNome('José')).toBe(true);
    });
  });

  describe('TU-005: Função de Cálculo de Média Geral', () => {
    test('deve calcular a média geral de múltiplos alunos', () => {
      const alunos = [
        { nome: 'Ana', nota: 8 },
        { nome: 'João', nota: 6 },
        { nome: 'Maria', nota: 7 },
      ];
      const resultado = calcularMediaGeral(alunos);
      expect(resultado).toBe(7);
    });

    test('deve calcular média geral com notas iguais', () => {
      const alunos = [
        { nome: 'Ana', nota: 8 },
        { nome: 'João', nota: 8 },
      ];
      const resultado = calcularMediaGeral(alunos);
      expect(resultado).toBe(8);
    });

    test('deve calcular média com um único aluno', () => {
      const alunos = [
        { nome: 'Ana', nota: 9 },
      ];
      const resultado = calcularMediaGeral(alunos);
      expect(resultado).toBe(9);
    });

    test('deve calcular média com muitos alunos', () => {
      const alunos = [
        { nome: 'Ana', nota: 10 },
        { nome: 'João', nota: 8 },
        { nome: 'Maria', nota: 6 },
        { nome: 'Pedro', nota: 9 },
        { nome: 'Carla', nota: 7 },
      ];
      const resultado = calcularMediaGeral(alunos);
      expect(resultado).toBe(8);
    });
  });

  describe('TU-006: Casos Extremos e Validações', () => {
    test('deve lidar com números muito grandes', () => {
      expect(somar(1000000, 2000000)).toBe(3000000);
    });

    test('deve validar nome com acentos e caracteres especiais', () => {
      expect(validarNome('Júlia-María')).toBe(true);
    });

    test('deve rejeitar null como nome', () => {
      expect(validarNome(null)).toBe(false);
    });

    test('deve rejeitar undefined como nome', () => {
      expect(validarNome(undefined)).toBe(false);
    });
  });

  describe('TU-007: Testes de Performance', () => {
    test('deve calcular soma em tempo aceitável', () => {
      const start = Date.now();
      for (let i = 0; i < 10000; i++) {
        somar(i, i + 1);
      }
      const end = Date.now();
      expect(end - start).toBeLessThan(100);
    });

    test('deve validar nomes em tempo aceitável', () => {
      const start = Date.now();
      for (let i = 0; i < 10000; i++) {
        validarNome('TesteName');
      }
      const end = Date.now();
      expect(end - start).toBeLessThan(100);
    });
  });
});