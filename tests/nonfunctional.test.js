const request = require('supertest');
const { app } = require('../server');

describe('Testes Não Funcionais - Qualidade do Sistema', () => {
  
  describe('TNF-001: Desempenho - Tempo de Resposta', () => {
    test('GET /alunos deve responder em menos de 500ms', async () => {
      const start = Date.now();
      const resposta = await request(app).get('/alunos');
      const end = Date.now();
      const tempo = end - start;
      
      expect(resposta.statusCode).toBe(200);
      expect(tempo).toBeLessThan(500);
    });

    test('POST /alunos deve responder em menos de 500ms', async () => {
      const start = Date.now();
      const resposta = await request(app)
        .post('/alunos')
        .send({ nome: 'Desempenho_1', turma: '1º A', nota: 8 });
      const end = Date.now();
      const tempo = end - start;
      
      expect(resposta.statusCode).toBe(201);
      expect(tempo).toBeLessThan(500);
    });

    test('GET /alunos/:id deve responder em menos de 500ms', async () => {
      const start = Date.now();
      const resposta = await request(app).get('/alunos/1');
      const end = Date.now();
      const tempo = end - start;
      
      expect(resposta.statusCode).toBe(200);
      expect(tempo).toBeLessThan(500);
    });

    test('100 requisições GET devem ter tempo médio aceitável', async () => {
      const tempos = [];
      
      for (let i = 0; i < 100; i++) {
        const start = Date.now();
        await request(app).get('/alunos');
        const end = Date.now();
        tempos.push(end - start);
      }
      
      const media = tempos.reduce((a, b) => a + b, 0) / tempos.length;
      
      expect(media).toBeLessThan(200);
    });
  });

  describe('TNF-002: Usabilidade - Mensagens de Erro Claras', () => {
    test('erro de validação deve ter mensagem compreensível', async () => {
      const resposta = await request(app)
        .post('/alunos')
        .send({ nome: 'A', turma: '1º A', nota: 8 });
      
      expect(resposta.statusCode).toBe(400);
      expect(resposta.body.erro).toBeDefined();
      expect(resposta.body.erro).toBe('Nome inválido');
      expect(typeof resposta.body.erro).toBe('string');
      expect(resposta.body.erro.length).toBeGreaterThan(0);
    });

    test('erro 404 deve ter mensagem compreensível', async () => {
      const resposta = await request(app).get('/alunos/99999');
      
      expect(resposta.statusCode).toBe(404);
      expect(resposta.body.erro).toBeDefined();
      expect(resposta.body.erro).toBe('Aluno não encontrado');
    });

    test('resposta de sucesso deve incluir dados completos', async () => {
      const resposta = await request(app)
        .post('/alunos')
        .send({ nome: 'Usabilidade_1', turma: '1º A', nota: 8 });
      
      expect(resposta.statusCode).toBe(201);
      expect(resposta.body).toHaveProperty('id');
      expect(resposta.body).toHaveProperty('nome');
      expect(resposta.body).toHaveProperty('turma');
      expect(resposta.body).toHaveProperty('nota');
    });
  });

  describe('TNF-003: Segurança - Validação de Entrada', () => {
    test('deve rejeitar nome vazio', async () => {
      const resposta = await request(app)
        .post('/alunos')
        .send({ nome: '', turma: '1º A', nota: 8 });
      
      expect(resposta.statusCode).toBe(400);
    });

    test('deve rejeitar nome com menos de 3 caracteres', async () => {
      const resposta = await request(app)
        .post('/alunos')
        .send({ nome: 'AB', turma: '1º A', nota: 8 });
      
      expect(resposta.statusCode).toBe(400);
    });

    test('deve rejeitar nome com apenas espaços', async () => {
      const resposta = await request(app)
        .post('/alunos')
        .send({ nome: '   ', turma: '1º A', nota: 8 });
      
      expect(resposta.statusCode).toBe(400);
    });

    test('deve validar que ID é número', async () => {
      const resposta = await request(app).get('/alunos/abc123');
      
      // ID inválido (não número) deve retornar 404
      expect(resposta.statusCode).toBe(404);
    });

    test('deve aceitar nomes com caracteres especiais válidos', async () => {
      const resposta = await request(app)
        .post('/alunos')
        .send({ nome: 'José-María-São', turma: '1º A', nota: 8 });
      
      expect(resposta.statusCode).toBe(201);
    });
  });

  describe('TNF-004: Confiabilidade - Integridade de Dados', () => {
    test('dados cadastrados não devem ser perdidos', async () => {
      const aluno = {
        nome: 'Confiabilidade_1',
        turma: '1º A',
        nota: 8.5
      };
      
      const cadastro = await request(app)
        .post('/alunos')
        .send(aluno);
      
      const id = cadastro.body.id;
      
      // Múltiplas buscas devem retornar o mesmo dado
      const busca1 = await request(app).get(`/alunos/${id}`);
      const busca2 = await request(app).get(`/alunos/${id}`);
      const busca3 = await request(app).get(`/alunos/${id}`);
      
      expect(busca1.body).toEqual(busca2.body);
      expect(busca2.body).toEqual(busca3.body);
      expect(busca1.body.nome).toBe(aluno.nome);
    });

    test('lista de alunos deve ser consistente', async () => {
      const lista1 = await request(app).get('/alunos');
      const lista2 = await request(app).get('/alunos');
      
      expect(lista1.body.length).toBe(lista2.body.length);
    });

    test('ID de aluno deve ser único', async () => {
      const aluno1 = await request(app)
        .post('/alunos')
        .send({ nome: 'Unico_1', turma: '1º A', nota: 8 });
      
      const aluno2 = await request(app)
        .post('/alunos')
        .send({ nome: 'Unico_2', turma: '1º B', nota: 9 });
      
      expect(aluno1.body.id).not.toBe(aluno2.body.id);
    });
  });

  describe('TNF-005: Compatibilidade - Formato de Dados', () => {
    test('resposta deve ser JSON válido', async () => {
      const resposta = await request(app).get('/alunos');
      
      expect(resposta.type).toContain('application/json');
      expect(Array.isArray(resposta.body)).toBe(true);
    });

    test('POST deve aceitar JSON', async () => {
      const resposta = await request(app)
        .post('/alunos')
        .send({ nome: 'Compatibilidade_1', turma: '1º A', nota: 8 });
      
      expect(resposta.statusCode).toBe(201);
      expect(resposta.type).toContain('application/json');
    });

    test('resposta deve ter estrutura consistente', async () => {
      const lista = await request(app).get('/alunos');
      
      lista.body.forEach(aluno => {
        expect(typeof aluno.id).toBe('number');
        expect(typeof aluno.nome).toBe('string');
        expect(typeof aluno.turma).toBe('string');
        expect(typeof aluno.nota).toBe('number');
      });
    });
  });

  describe('TNF-006: Acessibilidade - Dados Sem Dependências', () => {
    test('GET /alunos deve funcionar sem autenticação', async () => {
      const resposta = await request(app).get('/alunos');
      expect(resposta.statusCode).toBe(200);
    });

    test('POST deve funcionar sem autenticação', async () => {
      const resposta = await request(app)
        .post('/alunos')
        .send({ nome: 'Acessibilidade_1', turma: '1º A', nota: 8 });
      
      expect(resposta.statusCode).toBe(201);
    });

    test('respostas devem ser claras em português', async () => {
      const resposta = await request(app).get('/alunos/99999');
      
      expect(resposta.body.erro).toContain('Aluno');
      expect(resposta.body.erro).toContain('não encontrado');
    });
  });

  describe('TNF-007: Robustez - Tratamento de Exceções', () => {
    test('deve lidar com nota faltante graciosamente', async () => {
      const resposta = await request(app)
        .post('/alunos')
        .send({ nome: 'Robustez_1', turma: '1º A' });
      
      // Pode aceitar ou rejeitar, mas deve responder
      expect(resposta.statusCode).toBeDefined();
      expect([201, 400]).toContain(resposta.statusCode);
    });

    test('deve lidar com turma faltante graciosamente', async () => {
      const resposta = await request(app)
        .post('/alunos')
        .send({ nome: 'Robustez_2', nota: 8 });
      
      expect(resposta.statusCode).toBeDefined();
      expect([201, 400]).toContain(resposta.statusCode);
    });

    test('deve retornar objeto ao invés de string em erro', async () => {
      const resposta = await request(app).get('/alunos/invalid');
      
      expect(typeof resposta.body).toBe('object');
      expect(resposta.body).not.toBe(null);
    });
  });

  describe('TNF-008: Responsividade - Escalabilidade', () => {
    test('deve lidar com múltiplas requisições simultâneas', async () => {
      const promessas = [];
      
      for (let i = 0; i < 10; i++) {
        promessas.push(request(app).get('/alunos'));
      }
      
      const resultados = await Promise.all(promessas);
      
      resultados.forEach(res => {
        expect(res.statusCode).toBe(200);
      });
    });

    test('deve lidar com múltiplos cadastros rápidos', async () => {
      const promessas = [];
      
      for (let i = 0; i < 5; i++) {
        promessas.push(
          request(app)
            .post('/alunos')
            .send({ nome: `Escalabilidade_${i}`, turma: '1º A', nota: 8 + i })
        );
      }
      
      const resultados = await Promise.all(promessas);
      
      resultados.forEach(res => {
        expect(res.statusCode).toBe(201);
      });
    });
  });

  describe('TNF-009: Organização Visual - Estrutura da Resposta', () => {
    test('lista deve ter alunos organizados consistentemente', async () => {
      const resposta = await request(app).get('/alunos');
      
      expect(Array.isArray(resposta.body)).toBe(true);
      
      resposta.body.forEach(aluno => {
        const chaves = Object.keys(aluno).sort();
        expect(chaves).toContain('id');
        expect(chaves).toContain('nome');
      });
    });

    test('resposta de cadastro deve retornar todos os dados', async () => {
      const resposta = await request(app)
        .post('/alunos')
        .send({ nome: 'Organizacao_1', turma: '1º A', nota: 8 });
      
      expect(resposta.body).toHaveProperty('id');
      expect(resposta.body).toHaveProperty('nome');
      expect(resposta.body).toHaveProperty('turma');
      expect(resposta.body).toHaveProperty('nota');
    });
  });

  describe('TNF-010: Conforto do Usuário - Feedback Claro', () => {
    test('cadastro bem-sucedido deve retornar os dados cadastrados', async () => {
      const dados = { nome: 'Conforto_1', turma: '1º A', nota: 8.5 };
      
      const resposta = await request(app)
        .post('/alunos')
        .send(dados);
      
      expect(resposta.statusCode).toBe(201);
      expect(resposta.body.nome).toBe(dados.nome);
      expect(resposta.body.turma).toBe(dados.turma);
      expect(resposta.body.nota).toBe(dados.nota);
    });

    test('erro deve indicar claramente qual campo está inválido', async () => {
      const resposta = await request(app)
        .post('/alunos')
        .send({ nome: 'X', turma: '1º A', nota: 8 });
      
      expect(resposta.statusCode).toBe(400);
      expect(resposta.body.erro).toContain('Nome');
    });

    test('lista vazia deve retornar array vazio (nunca null)', async () => {
      // Assumindo que podemos ter lista vazia
      const resposta = await request(app).get('/alunos');
      
      expect(Array.isArray(resposta.body)).toBe(true);
      expect(resposta.body).not.toBe(null);
    });
  });
});
