
const { beforeAll, afterAll, test, expect } = require('@jest/globals');
const request = require('supertest');

// Use the local Docker PostgreSQL database by default.
// GitHub Actions can override this environment variable.
process.env.DATABASE_URL =
    process.env.DATABASE_URL ||
    'postgres://notesuser:notespassword@localhost:5432/notesdb';

const { app, pool, initializeDatabase } = require('../server');

let createdNote;

beforeAll(async () => {
    await initializeDatabase();
});

afterAll(async () => {
    await pool.end();
});

test('GET /health should return HTTP 200', async () => {
    const response = await request(app).get('/health');

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('ok');
});

test('POST /notes should create a note', async () => {
    const response = await request(app)
        .post('/notes')
        .send({ content: 'Automated Jest test note' });

    expect(response.status).toBe(201);
    expect(response.body.content).toBe('Automated Jest test note');

    createdNote = response.body;
});

test('GET /notes should return the created note', async () => {
    const response = await request(app).get('/notes');

    expect(response.status).toBe(200);
    expect(response.body).toEqual(
        expect.arrayContaining([
            expect.objectContaining({
                id: createdNote.id,
                content: createdNote.content
            })
        ])
    );
});
