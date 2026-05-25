const request = require('supertest');
const { app } = require('../server');

describe('Testes de Integração - Front-end + Back-end + MySQL', () => {
  
  describe('TI-001: Integração Rota POST /alunos com Armazenamento', () => {
    test('deve integrar cadastro com listagem', async () => {
      const respostaCadastro = await request(app)
        .post('/alunos')
        .send({
          nome: 'Carlos',
          turma: '3º B',
          nota: 9
        });

      expect(respostaCadastro.statusCode).toBe(201);
      expect(respostaCadastro.body).toHaveProperty('id');
      expect(respostaCadastro.body.nome).toBe('Carlos');

      const respostaLista = await request(app).get('/alunos');

      expect(respostaLista.statusCode).toBe(200);
      expect(respostaLista.body.length).toBeGreaterThan(0);
      expect(respostaLista.body[respostaLista.body.length - 1].nome).toBe('Carlos');
    });
  });

  describe('TI-002: Integração GET /alunos com Banco de Dados', () => {
    test('deve retornar lista de alunos do banco', async () => {
      const resposta = await request(app).get('/alunos');

      expect(resposta.statusCode).toBe(200);
      expect(Array.isArray(resposta.body)).toBe(true);
      expect(resposta.body.length).toBeGreaterThanOrEqual(1);
      expect(resposta.body[0]).toHaveProperty('id');
      expect(resposta.body[0]).toHaveProperty('nome');
      expect(resposta.body[0]).toHaveProperty('turma');
      expect(resposta.body[0]).toHaveProperty('nota');
    });
  });

  describe('TI-003: Integração Validação com Rejeição', () => {
    test('deve integrar validação e rejeitar dados inválidos', async () => {
      const resposta = await request(app)
        .post('/alunos')
        .send({
          nome: 'X',
          turma: '3º B',
          nota: 7
        });

      expect(resposta.statusCode).toBe(400);
      expect(resposta.body).toHaveProperty('erro');
      expect(resposta.body.erro).toBe('Nome inválido');
    });
  });

  describe('TI-004: Integração GET /alunos/:id com Banco', () => {
    test('deve buscar aluno específico por ID', async () => {
      // Primeiro cadastra
      const cadastro = await request(app)
        .post('/alunos')
        .send({
          nome: 'Lucas',
          turma: '2º A',
          nota: 8.5
        });

      const alunoId = cadastro.body.id;

      // Depois busca
      const resposta = await request(app).get(`/alunos/${alunoId}`);

      expect(resposta.statusCode).toBe(200);
      expect(resposta.body.nome).toBe('Lucas');
      expect(resposta.body.turma).toBe('2º A');
      expect(resposta.body.nota).toBe(8.5);
    });
  });

  describe('TI-005: Integração Erro 404 em ID Inválido', () => {
    test('deve retornar 404 quando aluno não existe', async () => {
      const resposta = await request(app).get('/alunos/99999');

      expect(resposta.statusCode).toBe(404);
      expect(resposta.body).toHaveProperty('erro');
      expect(resposta.body.erro).toBe('Aluno não encontrado');
    });
  });

  describe('TI-006: Fluxo Completo de Operações', () => {
    test('deve executar sequência completa: POST > GET > GET:id', async () => {
      // 1. Cadastra novo aluno
      const cadastro = await request(app)
        .post('/alunos')
        .send({
          nome: 'Fernando',
          turma: '1º C',
          nota: 7.5
        });

      expect(cadastro.statusCode).toBe(201);
      const alunoId = cadastro.body.id;

      // 2. Lista todos
      const lista = await request(app).get('/alunos');
      expect(lista.statusCode).toBe(200);
      expect(lista.body.length).toBeGreaterThan(0);

      // 3. Busca específico
      const especifico = await request(app).get(`/alunos/${alunoId}`);
      expect(especifico.statusCode).toBe(200);
      expect(especifico.body.nome).toBe('Fernando');
    });
  });

  describe('TI-007: Validação de Tipos de Dados', () => {
    test('deve aceitar nota como número', async () => {
      const resposta = await request(app)
        .post('/alunos')
        .send({
          nome: 'Gisele',
          turma: '3º A',
          nota: 9
        });

      expect(resposta.statusCode).toBe(201);
      expect(typeof resposta.body.nota).toBe('number');
    });

    test('deve aceitar turma como string', async () => {
      const resposta = await request(app)
        .post('/alunos')
        .send({
          nome: 'Helena',
          turma: '2º B',
          nota: 8
        });

      expect(resposta.statusCode).toBe(201);
      expect(typeof resposta.body.turma).toBe('string');
    });
  });

  describe('TI-008: Teste de Status HTTP Correto', () => {
    test('POST deve retornar 201 Created', async () => {
      const resposta = await request(app)
        .post('/alunos')
        .send({
          nome: 'Isadora',
          turma: '1º B',
          nota: 8.5
        });

      expect(resposta.statusCode).toBe(201);
    });

    test('GET deve retornar 200 OK', async () => {
      const resposta = await request(app).get('/alunos');
      expect(resposta.statusCode).toBe(200);
    });

    test('GET inválido deve retornar 404 Not Found', async () => {
      const resposta = await request(app).get('/alunos/99999');
      expect(resposta.statusCode).toBe(404);
    });

    test('POST inválido deve retornar 400 Bad Request', async () => {
      const resposta = await request(app)
        .post('/alunos')
        .send({
          nome: 'A',
          turma: '3º B',
          nota: 7
        });

      expect(resposta.statusCode).toBe(400);
    });
  });
});