const request = require('supertest');
const { app } = require('../server');

describe('Testes End-to-End - Fluxos Completos do Sistema', () => {
  
  describe('E2E-001: Fluxo Completo de Cadastro e Listagem', () => {
    test('usuário deve conseguir cadastrar e listar aluno', async () => {
      // Step 1: Acessar a API
      const acessoInicial = await request(app).get('/alunos');
      expect(acessoInicial.statusCode).toBe(200);
      
      // Step 2: Cadastrar novo aluno
      const cadastro = await request(app)
        .post('/alunos')
        .send({
          nome: 'E2E_Aluno_1',
          turma: '3º B',
          nota: 8.5
        });
      
      expect(cadastro.statusCode).toBe(201);
      expect(cadastro.body.nome).toBe('E2E_Aluno_1');
      const alunoId = cadastro.body.id;
      
      // Step 3: Listar todos os alunos
      const lista = await request(app).get('/alunos');
      expect(lista.statusCode).toBe(200);
      expect(lista.body.length).toBeGreaterThan(0);
      
      // Step 4: Verificar se aluno foi adicionado à lista
      const alunoNaLista = lista.body.find(a => a.nome === 'E2E_Aluno_1');
      expect(alunoNaLista).toBeDefined();
      expect(alunoNaLista.nota).toBe(8.5);
    });
  });

  describe('E2E-002: Fluxo Completo com Busca e Validação', () => {
    test('usuário deve cadastrar, listar, buscar e validar aluno', async () => {
      // Step 1: Cadastrar aluno
      const cadastro = await request(app)
        .post('/alunos')
        .send({
          nome: 'E2E_Aluno_2',
          turma: '2º A',
          nota: 9
        });
      
      expect(cadastro.statusCode).toBe(201);
      const alunoId = cadastro.body.id;
      
      // Step 2: Listar todos
      const lista = await request(app).get('/alunos');
      expect(lista.statusCode).toBe(200);
      expect(Array.isArray(lista.body)).toBe(true);
      
      // Step 3: Buscar aluno específico
      const busca = await request(app).get(`/alunos/${alunoId}`);
      expect(busca.statusCode).toBe(200);
      expect(busca.body.nome).toBe('E2E_Aluno_2');
      expect(busca.body.turma).toBe('2º A');
      expect(busca.body.nota).toBe(9);
      
      // Step 4: Validar consistência dos dados
      expect(busca.body.id).toBe(alunoId);
      expect(busca.body).toEqual(cadastro.body);
    });
  });

  describe('E2E-003: Fluxo com Validação e Tratamento de Erro', () => {
    test('sistema deve validar entrada e tratar erros apropriadamente', async () => {
      // Step 1: Tentar cadastrar com dados inválidos
      const cadastroInvalido = await request(app)
        .post('/alunos')
        .send({
          nome: 'X', // Nome inválido
          turma: '3º B',
          nota: 7
        });
      
      expect(cadastroInvalido.statusCode).toBe(400);
      expect(cadastroInvalido.body.erro).toBe('Nome inválido');
      
      // Step 2: Listar (não deve estar vazio)
      const lista1 = await request(app).get('/alunos');
      expect(lista1.statusCode).toBe(200);
      const tamanho1 = lista1.body.length;
      
      // Step 3: Cadastrar com dados válidos
      const cadastroValido = await request(app)
        .post('/alunos')
        .send({
          nome: 'E2E_Aluno_3',
          turma: '1º C',
          nota: 7.5
        });
      
      expect(cadastroValido.statusCode).toBe(201);
      
      // Step 4: Listar novamente (deve ter aumentado)
      const lista2 = await request(app).get('/alunos');
      expect(lista2.statusCode).toBe(200);
      expect(lista2.body.length).toBe(tamanho1 + 1);
      
      // Step 5: Buscar aluno que não existe
      const buscaInvalida = await request(app).get('/alunos/99999');
      expect(buscaInvalida.statusCode).toBe(404);
      expect(buscaInvalida.body.erro).toBe('Aluno não encontrado');
    });
  });

  describe('E2E-004: Fluxo Completo com Múltiplas Operações', () => {
    test('usuário deve executar múltiplas operações sequencialmente', async () => {
      // Step 1: Listar inicial
      const listaInicial = await request(app).get('/alunos');
      expect(listaInicial.statusCode).toBe(200);
      const quantidadeInicial = listaInicial.body.length;
      
      // Step 2: Cadastrar aluno 1
      const aluno1 = await request(app)
        .post('/alunos')
        .send({
          nome: 'E2E_Multi_1',
          turma: '3º B',
          nota: 8
        });
      
      expect(aluno1.statusCode).toBe(201);
      
      // Step 3: Cadastrar aluno 2
      const aluno2 = await request(app)
        .post('/alunos')
        .send({
          nome: 'E2E_Multi_2',
          turma: '2º C',
          nota: 7
        });
      
      expect(aluno2.statusCode).toBe(201);
      
      // Step 4: Listar (deve ter 2 a mais)
      const listaIntermediaria = await request(app).get('/alunos');
      expect(listaIntermediaria.statusCode).toBe(200);
      expect(listaIntermediaria.body.length).toBe(quantidadeInicial + 2);
      
      // Step 5: Buscar ambos individualmente
      const buscaAluno1 = await request(app).get(`/alunos/${aluno1.body.id}`);
      const buscaAluno2 = await request(app).get(`/alunos/${aluno2.body.id}`);
      
      expect(buscaAluno1.statusCode).toBe(200);
      expect(buscaAluno2.statusCode).toBe(200);
      expect(buscaAluno1.body.nome).toBe('E2E_Multi_1');
      expect(buscaAluno2.body.nome).toBe('E2E_Multi_2');
      
      // Step 6: Validar que ambos estão na lista
      const listaFinal = await request(app).get('/alunos');
      const nomesNaLista = listaFinal.body.map(a => a.nome);
      expect(nomesNaLista).toContain('E2E_Multi_1');
      expect(nomesNaLista).toContain('E2E_Multi_2');
    });
  });

  describe('E2E-005: Fluxo de Validação Rigorosa', () => {
    test('sistema deve validar todos os campos adequadamente', async () => {
      // Step 1: Teste com nome muito curto (menos de 3 chars)
      const teste1 = await request(app)
        .post('/alunos')
        .send({
          nome: 'AB',
          turma: '3º B',
          nota: 8
        });
      
      expect(teste1.statusCode).toBe(400);
      
      // Step 2: Teste com nome vazio
      const teste2 = await request(app)
        .post('/alunos')
        .send({
          nome: '',
          turma: '3º B',
          nota: 8
        });
      
      expect(teste2.statusCode).toBe(400);
      
      // Step 3: Teste com nome só com espaços
      const teste3 = await request(app)
        .post('/alunos')
        .send({
          nome: '   ',
          turma: '3º B',
          nota: 8
        });
      
      expect(teste3.statusCode).toBe(400);
      
      // Step 4: Teste com nome válido (exatamente 3 chars)
      const teste4 = await request(app)
        .post('/alunos')
        .send({
          nome: 'E2E',
          turma: '3º B',
          nota: 8
        });
      
      expect(teste4.statusCode).toBe(201);
      
      // Step 5: Teste com nome válido (mais de 3 chars)
      const teste5 = await request(app)
        .post('/alunos')
        .send({
          nome: 'E2E_ValidoLongo',
          turma: '1º A',
          nota: 9
        });
      
      expect(teste5.statusCode).toBe(201);
    });
  });

  describe('E2E-006: Fluxo Realista de Usuário', () => {
    test('usuário novo usa o sistema: acesso > cadastro > listagem', async () => {
      // Step 1: Usuário acessa o sistema
      const inicial = await request(app).get('/alunos');
      expect(inicial.statusCode).toBe(200);
      const count1 = inicial.body.length;
      
      // Step 2: Usuário cadastra-se a si mesmo como aluno
      const cadastroUsuario = await request(app)
        .post('/alunos')
        .send({
          nome: 'Usuario_E2E',
          turma: '3º Turma_E2E',
          nota: 8.5
        });
      
      expect(cadastroUsuario.statusCode).toBe(201);
      const userIdRecebido = cadastroUsuario.body.id;
      
      // Step 3: Usuário visualiza a lista
      const listaVisualizada = await request(app).get('/alunos');
      expect(listaVisualizada.statusCode).toBe(200);
      expect(listaVisualizada.body.length).toBe(count1 + 1);
      
      // Step 4: Usuário verifica seus dados
      const usuarioBuscado = await request(app).get(`/alunos/${userIdRecebido}`);
      expect(usuarioBuscado.statusCode).toBe(200);
      expect(usuarioBuscado.body.nome).toBe('Usuario_E2E');
      expect(usuarioBuscado.body.turma).toBe('3º Turma_E2E');
      expect(usuarioBuscado.body.nota).toBe(8.5);
    });
  });

  describe('E2E-007: Teste de Recuperação de Erro', () => {
    test('sistema deve permitir nova tentativa após erro', async () => {
      // Step 1: Tentativa falhada
      const falhada = await request(app)
        .post('/alunos')
        .send({
          nome: 'F', // Inválido
          turma: '3º B',
          nota: 8
        });
      
      expect(falhada.statusCode).toBe(400);
      
      // Step 2: Tentar novamente com dados válidos
      const sucesso = await request(app)
        .post('/alunos')
        .send({
          nome: 'Recuperado', // Válido
          turma: '3º B',
          nota: 8
        });
      
      expect(sucesso.statusCode).toBe(201);
      
      // Step 3: Verificar que foi salvo
      const lista = await request(app).get('/alunos');
      const encontrado = lista.body.find(a => a.nome === 'Recuperado');
      expect(encontrado).toBeDefined();
    });
  });

  describe('E2E-008: Teste de Integridade de Dados', () => {
    test('dados devem ser consistentes ao longo do fluxo', async () => {
      // Step 1: Cadastro
      const cadastro = await request(app)
        .post('/alunos')
        .send({
          nome: 'Integridade_E2E',
          turma: '2º Integridade',
          nota: 8.75
        });
      
      expect(cadastro.statusCode).toBe(201);
      const dadosCadastro = cadastro.body;
      
      // Step 2: Busca individual
      const busca = await request(app).get(`/alunos/${dadosCadastro.id}`);
      expect(busca.statusCode).toBe(200);
      const dadosBusca = busca.body;
      
      // Step 3: Verificar identidade
      expect(dadosBusca.id).toEqual(dadosCadastro.id);
      expect(dadosBusca.nome).toEqual(dadosCadastro.nome);
      expect(dadosBusca.turma).toEqual(dadosCadastro.turma);
      expect(dadosBusca.nota).toEqual(dadosCadastro.nota);
      
      // Step 4: Busca em lista
      const lista = await request(app).get('/alunos');
      const naLista = lista.body.find(a => a.id === dadosCadastro.id);
      
      // Step 5: Verificar que está idêntico
      expect(naLista).toEqual(dadosCadastro);
      expect(naLista).toEqual(dadosBusca);
    });
  });
});
