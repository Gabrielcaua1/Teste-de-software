const request = require('supertest');
const { app } = require('../server');

describe('Testes Funcionais - Validação de Funcionalidades', () => {
  
  describe('TF-001: Listagem de Alunos', () => {
    test('deve listar alunos cadastrados', async () => {
      const resposta = await request(app).get('/alunos');

      expect(resposta.statusCode).toBe(200);
      expect(Array.isArray(resposta.body)).toBe(true);
    });

    test('deve retornar lista não vazia', async () => {
      const resposta = await request(app).get('/alunos');
      expect(resposta.body.length).toBeGreaterThanOrEqual(1);
    });

    test('deve retornar dados com todos os campos', async () => {
      const resposta = await request(app).get('/alunos');
      
      resposta.body.forEach(aluno => {
        expect(aluno).toHaveProperty('id');
        expect(aluno).toHaveProperty('nome');
        expect(aluno).toHaveProperty('turma');
        expect(aluno).toHaveProperty('nota');
      });
    });

    test('deve retornar Content-Type JSON', async () => {
      const resposta = await request(app).get('/alunos');
      expect(resposta.type).toContain('application/json');
    });
  });

  describe('TF-002: Validação de Cadastro com Nome Inválido', () => {
    test('deve bloquear cadastro com nome muito curto', async () => {
      const resposta = await request(app)
        .post('/alunos')
        .send({
          nome: 'A',
          turma: '3º B',
          nota: 7
        });

      expect(resposta.statusCode).toBe(400);
      expect(resposta.body.erro).toBe('Nome inválido');
    });

    test('deve bloquear cadastro com nome vazio', async () => {
      const resposta = await request(app)
        .post('/alunos')
        .send({
          nome: '',
          turma: '3º B',
          nota: 7
        });

      expect(resposta.statusCode).toBe(400);
      expect(resposta.body.erro).toBe('Nome inválido');
    });

    test('deve bloquear cadastro com nome apenas espaços', async () => {
      const resposta = await request(app)
        .post('/alunos')
        .send({
          nome: '   ',
          turma: '3º B',
          nota: 7
        });

      expect(resposta.statusCode).toBe(400);
      expect(resposta.body.erro).toBe('Nome inválido');
    });

    test('deve aceitar nome com exatamente 3 caracteres', async () => {
      const resposta = await request(app)
        .post('/alunos')
        .send({
          nome: 'Ana',
          turma: '3º B',
          nota: 7
        });

      expect(resposta.statusCode).toBe(201);
    });
  });

  describe('TF-003: Busca de Aluno por ID', () => {
    test('deve buscar aluno pelo ID', async () => {
      const resposta = await request(app).get('/alunos/1');

      expect(resposta.statusCode).toBe(200);
      expect(resposta.body).toHaveProperty('nome');
    });

    test('deve retornar aluno com estrutura correta', async () => {
      const resposta = await request(app).get('/alunos/1');

      expect(resposta.body).toHaveProperty('id', 1);
      expect(resposta.body).toHaveProperty('nome');
      expect(resposta.body).toHaveProperty('turma');
      expect(resposta.body).toHaveProperty('nota');
    });
  });

  describe('TF-004: Tratamento de ID Inválido', () => {
    test('deve retornar erro 404 para ID inexistente', async () => {
      const resposta = await request(app).get('/alunos/99999');

      expect(resposta.statusCode).toBe(404);
      expect(resposta.body.erro).toBe('Aluno não encontrado');
    });

    test('deve retornar erro para ID negativo', async () => {
      const resposta = await request(app).get('/alunos/-1');

      expect(resposta.statusCode).toBe(404);
    });

    test('deve retornar erro para ID string inválida', async () => {
      const resposta = await request(app).get('/alunos/abc');

      expect(resposta.statusCode).toBe(404);
    });
  });

  describe('TF-005: Cadastro Válido de Aluno', () => {
    test('deve cadastrar aluno com dados válidos', async () => {
      const resposta = await request(app)
        .post('/alunos')
        .send({
          nome: 'Roberto',
          turma: '2º A',
          nota: 8.5
        });

      expect(resposta.statusCode).toBe(201);
      expect(resposta.body.nome).toBe('Roberto');
      expect(resposta.body.turma).toBe('2º A');
      expect(resposta.body.nota).toBe(8.5);
    });

    test('deve retornar ID do aluno cadastrado', async () => {
      const resposta = await request(app)
        .post('/alunos')
        .send({
          nome: 'Sandra',
          turma: '1º B',
          nota: 9
        });

      expect(resposta.statusCode).toBe(201);
      expect(resposta.body).toHaveProperty('id');
      expect(typeof resposta.body.id).toBe('number');
    });

    test('deve permitir cadastro com caracteres especiais', async () => {
      const resposta = await request(app)
        .post('/alunos')
        .send({
          nome: 'José-Maria',
          turma: '3º C',
          nota: 7.5
        });

      expect(resposta.statusCode).toBe(201);
    });
  });

  describe('TF-006: Validação de Campos Necessários', () => {
    test('deve rejeitar POST sem nome', async () => {
      const resposta = await request(app)
        .post('/alunos')
        .send({
          turma: '3º B',
          nota: 7
        });

      expect(resposta.statusCode).toBe(400);
    });

    test('deve rejeitar POST com nome undefined', async () => {
      const resposta = await request(app)
        .post('/alunos')
        .send({
          nome: undefined,
          turma: '3º B',
          nota: 7
        });

      expect(resposta.statusCode).toBe(400);
    });
  });

  describe('TF-007: Cenários de Sucesso Completos', () => {
    test('deve executar fluxo completo: cadastro > listagem > busca', async () => {
      // Cadastra novo aluno
      const cadastro = await request(app)
        .post('/alunos')
        .send({
          nome: 'Tiago',
          turma: '2º B',
          nota: 8
        });

      expect(cadastro.statusCode).toBe(201);

      // Lista e verifica se está na lista
      const lista = await request(app).get('/alunos');
      expect(lista.statusCode).toBe(200);
      expect(lista.body.some(a => a.nome === 'Tiago')).toBe(true);

      // Busca específico
      const busca = await request(app).get(`/alunos/${cadastro.body.id}`);
      expect(busca.statusCode).toBe(200);
      expect(busca.body.nome).toBe('Tiago');
    });
  });

  describe('TF-008: Respostas HTTP Corretas', () => {
    test('deve retornar Content-Type correto em POST', async () => {
      const resposta = await request(app)
        .post('/alunos')
        .send({
          nome: 'Úrsula',
          turma: '1º A',
          nota: 9.5
        });

      expect(resposta.type).toContain('application/json');
    });

    test('deve incluir dados retornados em POST', async () => {
      const resposta = await request(app)
        .post('/alunos')
        .send({
          nome: 'Vanessa',
          turma: '3º B',
          nota: 7.5
        });

      expect(resposta.body).toEqual(
        expect.objectContaining({
          nome: 'Vanessa',
          turma: '3º B',
          nota: 7.5
        })
      );
    });
  });

  describe('TF-009: Testes com Múltiplas Inserções', () => {
    test('deve permitir múltiplos cadastros em sequência', async () => {
      const nomes = ['Wagner', 'Ximena', 'Yuri'];

      for (const nome of nomes) {
        const resposta = await request(app)
          .post('/alunos')
          .send({
            nome: nome,
            turma: '3º B',
            nota: 8
          });

        expect(resposta.statusCode).toBe(201);
      }

      const lista = await request(app).get('/alunos');
      expect(lista.body.length).toBeGreaterThanOrEqual(nomes.length);
    });
  });

  describe('TF-010: Testes de Requisições HTTP', () => {
    test('deve aceitar método GET em /alunos', async () => {
      const resposta = await request(app).get('/alunos');
      expect(resposta.status).not.toBe(405); // Method Not Allowed
    });

    test('deve aceitar método GET em /alunos/:id', async () => {
      const resposta = await request(app).get('/alunos/1');
      expect(resposta.status).not.toBe(405);
    });

    test('deve aceitar método POST em /alunos', async () => {
      const resposta = await request(app)
        .post('/alunos')
        .send({ nome: 'Zelia', turma: '1º C', nota: 8 });
      
      expect(resposta.status).not.toBe(405);
    });
  });
});