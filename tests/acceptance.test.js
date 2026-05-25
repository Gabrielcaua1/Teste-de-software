const request = require('supertest');
const { app } = require('../server');

describe('Testes de Aceitação - Requisitos do Sistema', () => {
  
  describe('TA-001: Requisito - Cadastro de Aluno', () => {
    test('o sistema deve permitir cadastrar um aluno com nome, turma e nota', async () => {
      const resposta = await request(app)
        .post('/alunos')
        .send({
          nome: 'Teste_Aceitação_1',
          turma: '3º B',
          nota: 8.5
        });

      expect(resposta.statusCode).toBe(201);
      expect(resposta.body).toHaveProperty('nome', 'Teste_Aceitação_1');
      expect(resposta.body).toHaveProperty('turma', '3º B');
      expect(resposta.body).toHaveProperty('nota', 8.5);
    });
  });

  describe('TA-002: Requisito - Validação de Entrada', () => {
    test('o sistema deve rejeitar dados inválidos com mensagem clara', async () => {
      const resposta = await request(app)
        .post('/alunos')
        .send({
          nome: 'A',
          turma: '3º B',
          nota: 7
        });

      expect(resposta.statusCode).toBe(400);
      expect(resposta.body).toHaveProperty('erro');
      expect(resposta.body.erro).toBe('Nome inválido');
    });
  });

  describe('TA-003: Requisito - Listagem de Alunos', () => {
    test('o sistema deve exibir todos os alunos cadastrados', async () => {
      const resposta = await request(app).get('/alunos');

      expect(resposta.statusCode).toBe(200);
      expect(Array.isArray(resposta.body)).toBe(true);
      expect(resposta.body.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('TA-004: Requisito - Busca de Aluno', () => {
    test('o sistema deve encontrar um aluno pelo ID', async () => {
      const resposta = await request(app).get('/alunos/1');

      expect(resposta.statusCode).toBe(200);
      expect(resposta.body).toHaveProperty('id', 1);
      expect(resposta.body).toHaveProperty('nome');
      expect(resposta.body).toHaveProperty('turma');
      expect(resposta.body).toHaveProperty('nota');
    });
  });

  describe('TA-005: Requisito - Tratamento de Erro', () => {
    test('o sistema deve retornar erro apropriado para busca inexistente', async () => {
      const resposta = await request(app).get('/alunos/99999');

      expect(resposta.statusCode).toBe(404);
      expect(resposta.body).toHaveProperty('erro');
      expect(resposta.body.erro).toBe('Aluno não encontrado');
    });
  });

  describe('TA-006: Requisito - Funcionalidade Principal Completa', () => {
    test('o objetivo principal do projeto é atendido', async () => {
      // O sistema atende ao objetivo principal?
      // Objetivo: Gerenciar cadastro de alunos
      
      // Etapa 1: Cadastrar
      const cadastro = await request(app)
        .post('/alunos')
        .send({
          nome: 'Objetivo_Principal_1',
          turma: '1º A',
          nota: 8
        });
      
      expect(cadastro.statusCode).toBe(201);
      
      // Etapa 2: Listar
      const lista = await request(app).get('/alunos');
      expect(lista.statusCode).toBe(200);
      expect(lista.body.some(a => a.nome === 'Objetivo_Principal_1')).toBe(true);
      
      // Etapa 3: Buscar
      const busca = await request(app).get(`/alunos/${cadastro.body.id}`);
      expect(busca.statusCode).toBe(200);
      expect(busca.body.nome).toBe('Objetivo_Principal_1');
    });
  });

  describe('TA-007: Requisito - Funcionalidades Principais Completas', () => {
    test('as funcionalidades principais estão implementadas', async () => {
      // Cadastro ✓
      const cadastro = await request(app)
        .post('/alunos')
        .send({
          nome: 'Completo_1',
          turma: '2º B',
          nota: 7.5
        });
      expect(cadastro.statusCode).toBe(201);
      
      // Listagem ✓
      const lista = await request(app).get('/alunos');
      expect(lista.statusCode).toBe(200);
      
      // Busca ✓
      const busca = await request(app).get(`/alunos/${cadastro.body.id}`);
      expect(busca.statusCode).toBe(200);
      
      // Validação ✓
      const invalido = await request(app)
        .post('/alunos')
        .send({
          nome: 'X',
          turma: '2º B',
          nota: 7
        });
      expect(invalido.statusCode).toBe(400);
    });
  });

  describe('TA-008: Requisito - Usabilidade', () => {
    test('o usuário consegue utilizar o sistema sem dificuldades graves', async () => {
      // Fluxo fácil de entender
      
      // 1. Acessar listagem
      const lista = await request(app).get('/alunos');
      expect(lista.statusCode).toBe(200);
      
      // 2. Adicionar aluno
      const novo = await request(app)
        .post('/alunos')
        .send({
          nome: 'Usuario_Final',
          turma: '3º C',
          nota: 8.5
        });
      expect(novo.statusCode).toBe(201);
      
      // 3. Ver resultado na listagem
      const listaAtualizada = await request(app).get('/alunos');
      expect(listaAtualizada.statusCode).toBe(200);
      expect(listaAtualizada.body.some(a => a.nome === 'Usuario_Final')).toBe(true);
      
      // 4. Buscar específico
      const especifico = await request(app).get(`/alunos/${novo.body.id}`);
      expect(especifico.statusCode).toBe(200);
    });
  });

  describe('TA-009: Requisito - Fluxo Principal Funciona Completo', () => {
    test('o fluxo principal do sistema funciona do início ao fim', async () => {
      // Início: Sistema disponível
      const inicio = await request(app).get('/alunos');
      expect(inicio.statusCode).toBe(200);
      
      // Meio: Operações funcionam
      const ops = [];
      
      ops.push(await request(app)
        .post('/alunos')
        .send({ nome: 'Fluxo_1', turma: '1º A', nota: 8 }));
      
      ops.push(await request(app)
        .post('/alunos')
        .send({ nome: 'Fluxo_2', turma: '2º B', nota: 9 }));
      
      ops.push(await request(app).get('/alunos'));
      
      ops.push(await request(app).get(`/alunos/${ops[0].body.id}`));
      
      // Fim: Todas as operações bem-sucedidas
      expect(ops.every(op => op.statusCode === 200 || op.statusCode === 201)).toBe(true);
    });
  });

  describe('TA-010: Requisito - Sistema Aceitável para Apresentação', () => {
    test('o sistema está aceitável para apresentação aos usuários', async () => {
      // Verificações de aceitabilidade
      
      // 1. API responde (status 200)
      const health = await request(app).get('/alunos');
      expect(health.statusCode).toBe(200);
      
      // 2. Dados são válidos (structure check)
      expect(Array.isArray(health.body)).toBe(true);
      health.body.forEach(aluno => {
        expect(aluno).toHaveProperty('id');
        expect(aluno).toHaveProperty('nome');
        expect(aluno).toHaveProperty('turma');
        expect(aluno).toHaveProperty('nota');
      });
      
      // 3. Operações funcionam (POST, GET, GET:id)
      const cadastro = await request(app)
        .post('/alunos')
        .send({ nome: 'Apresentacao', turma: '1º X', nota: 8 });
      
      expect(cadastro.statusCode).toBe(201);
      
      const lista = await request(app).get('/alunos');
      expect(lista.statusCode).toBe(200);
      
      const busca = await request(app).get(`/alunos/${cadastro.body.id}`);
      expect(busca.statusCode).toBe(200);
      
      // 4. Mensagens de erro são claras
      const erro = await request(app)
        .post('/alunos')
        .send({ nome: 'X', turma: '1º X', nota: 8 });
      
      expect(erro.statusCode).toBe(400);
      expect(erro.body.erro).toBe('Nome inválido');
      
      // CONCLUSÃO: Sistema está aceitável
      expect(true).toBe(true);
    });
  });

  describe('TA-011: Requisito - Resposta Rápida', () => {
    test('o sistema deve responder em tempo aceitável', async () => {
      const start = Date.now();
      
      await request(app).get('/alunos');
      await request(app).post('/alunos').send({ nome: 'Rapido_1', turma: '1º A', nota: 8 });
      await request(app).get('/alunos/1');
      
      const end = Date.now();
      const tempo = end - start;
      
      // Deve responder em menos de 1 segundo para 3 requisições
      expect(tempo).toBeLessThan(1000);
    });
  });

  describe('TA-012: Requisito - Sem Perda de Dados', () => {
    test('o sistema não deve perder dados após cadastro', async () => {
      // Cadastro
      const aluno1 = await request(app)
        .post('/alunos')
        .send({ nome: 'Persistencia_1', turma: '1º A', nota: 8 });
      
      const id1 = aluno1.body.id;
      
      // Outros cadastros
      await request(app)
        .post('/alunos')
        .send({ nome: 'Persistencia_2', turma: '2º B', nota: 9 });
      
      // Buscar o primeiro (não foi perdido?)
      const recuperado = await request(app).get(`/alunos/${id1}`);
      
      expect(recuperado.statusCode).toBe(200);
      expect(recuperado.body.nome).toBe('Persistencia_1');
      expect(recuperado.body.nota).toBe(8);
    });
  });

  describe('TA-013: Requisito - Dados Consistentes', () => {
    test('os dados devem ser consistentes entre operações', async () => {
      const aluno = {
        nome: 'Consistencia_Total',
        turma: '3º Especial',
        nota: 9.5
      };
      
      // Cadastro
      const cadastro = await request(app)
        .post('/alunos')
        .send(aluno);
      
      expect(cadastro.statusCode).toBe(201);
      const id = cadastro.body.id;
      
      // Busca individual
      const busca = await request(app).get(`/alunos/${id}`);
      expect(busca.body.nome).toBe(aluno.nome);
      expect(busca.body.turma).toBe(aluno.turma);
      expect(busca.body.nota).toBe(aluno.nota);
      
      // Busca em lista
      const lista = await request(app).get('/alunos');
      const naLista = lista.body.find(a => a.id === id);
      
      expect(naLista.nome).toBe(aluno.nome);
      expect(naLista.turma).toBe(aluno.turma);
      expect(naLista.nota).toBe(aluno.nota);
    });
  });

  describe('TA-014: Requisito - Tratamento de Casos Extremos', () => {
    test('o sistema deve lidar com casos extremos adequadamente', async () => {
      // Teste 1: Nome com caracteres especiais (deve aceitar)
      const especial = await request(app)
        .post('/alunos')
        .send({ nome: 'José-María', turma: '1º A', nota: 8 });
      
      expect(especial.statusCode).toBe(201);
      
      // Teste 2: Nota muito alta (deve aceitar)
      const notaAlta = await request(app)
        .post('/alunos')
        .send({ nome: 'Genio_Max', turma: '1º A', nota: 10 });
      
      expect(notaAlta.statusCode).toBe(201);
      
      // Teste 3: Turma incomum (deve aceitar)
      const turmaIcomum = await request(app)
        .post('/alunos')
        .send({ nome: 'Especial_EJA', turma: 'EJA-Noturno', nota: 7 });
      
      expect(turmaIcomum.statusCode).toBe(201);
    });
  });
});
