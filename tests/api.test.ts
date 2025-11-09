import request from 'supertest';

// Динамический импорт сервера для избежания проблем с ESM
let server: any;

beforeAll(async () => {
  const module = await import('../src/server');
  server = module.default;
});

afterAll((done) => {
  if (server) {
    server.close(done);
  } else {
    done();
  }
});

describe('CRUD API', () => {
  let createdUserId: string;

  // Тест 1: Получение всех пользователей (пустой массив)
  test('GET /api/users should return empty array initially', async () => {
    const response = await request(server).get('/api/users');
    expect(response.status).toBe(200);
    expect(response.body).toEqual([]);
  });

  // Тест 2: Создание нового пользователя
  test('POST /api/users should create a new user', async () => {
    const userData = {
      username: 'Test User',
      age: 25,
      hobbies: ['reading', 'coding']
    };

    const response = await request(server)
      .post('/api/users')
      .send(userData);

    expect(response.status).toBe(201);
    expect(response.body.username).toBe(userData.username);
    expect(response.body.age).toBe(userData.age);
    expect(response.body.hobbies).toEqual(userData.hobbies);
    expect(response.body.id).toBeDefined();
    expect(typeof response.body.id).toBe('string');

    createdUserId = response.body.id;
  });

  // Тест 3: Получение созданного пользователя по ID
  test('GET /api/users/:id should return created user', async () => {
    const response = await request(server).get(`/api/users/${createdUserId}`);
    expect(response.status).toBe(200);
    expect(response.body.id).toBe(createdUserId);
  });

  // Тест 4: Обновление пользователя
  test('PUT /api/users/:id should update user', async () => {
    const updatedData = {
      username: 'Updated User',
      age: 26,
      hobbies: ['swimming']
    };

    const response = await request(server)
      .put(`/api/users/${createdUserId}`)
      .send(updatedData);

    expect(response.status).toBe(200);
    expect(response.body.username).toBe(updatedData.username);
    expect(response.body.age).toBe(updatedData.age);
    expect(response.body.hobbies).toEqual(updatedData.hobbies);
    expect(response.body.id).toBe(createdUserId);
  });

  // Тест 5: Удаление пользователя
  test('DELETE /api/users/:id should delete user', async () => {
    const response = await request(server).delete(`/api/users/${createdUserId}`);
    expect(response.status).toBe(204);
  });

  // Тест 6: Получение удаленного пользователя должно вернуть 404
  test('GET /api/users/:id should return 404 after deletion', async () => {
    const response = await request(server).get(`/api/users/${createdUserId}`);
    expect(response.status).toBe(404);
  });

  // Дополнительные тесты на ошибки
  test('GET /api/users/invalid-id should return 400 for invalid UUID', async () => {
    const response = await request(server).get('/api/users/invalid-id');
    expect(response.status).toBe(400);
  });

  test('POST /api/users should return 400 for invalid data', async () => {
    const response = await request(server)
      .post('/api/users')
      .send({ username: 'Test' });

    expect(response.status).toBe(400);
  });
});