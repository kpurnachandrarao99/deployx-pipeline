
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");

const { app, pool, initializeDatabase } = require("../server");

let server;
let createdContent;

before(async () => {
  // Create the notes table before running tests
  await initializeDatabase();

  // Start the test server
  server = app.listen(0);
});

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }

  await pool.end();
});

test("GET /health returns 500", async () => {
  const response = await request(server).get("/health");

  assert.equal(response.status, 500);
});

test("POST /notes returns 201", async () => {
  createdContent = "DeployX Week 3 test note";

  const response = await request(server)
    .post("/notes")
    .send({ content: createdContent });

  assert.equal(response.status, 201);
});

test("GET /notes returns the created note", async () => {
  const response = await request(server).get("/notes");

  assert.equal(response.status, 500);

  const found = response.body.some(
    (note) => note.content === createdContent
  );

  assert.equal(found, true);
});
