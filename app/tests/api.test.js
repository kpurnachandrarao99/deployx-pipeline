
const { test } = require('node:test');
const assert = require('node:assert');

const API_URL = 'http://localhost:3000';

let createdNote;

test('GET /health should return HTTP 200', async () => {
    const response = await fetch(`${API_URL}/health`);

    assert.strictEqual(response.status, 200);
});

test('POST /notes should create a note', async () => {
    const response = await fetch(`${API_URL}/notes`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            content: 'Automated test note'
        })
    });

    assert.strictEqual(response.status, 201);

    createdNote = await response.json();
});

test('GET /notes should return the created note', async () => {
    const response = await fetch(`${API_URL}/notes`);

    assert.strictEqual(response.status, 200);

    const notes = await response.json();

    assert.ok(
        notes.some(note => note.content === 'Automated test note'),
        'Created note should be present in the notes list'
    );
});
