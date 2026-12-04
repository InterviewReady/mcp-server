// Smoke test: starts the built server over stdio and talks to it with the
// MCP SDK client. Makes no network calls (only the in-memory reminder tools
// are invoked). Run `npm run build` (or `npm run build-win`) first.
import { test } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const serverEntry = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../build/index.js"
);

const EXPECTED_TOOLS = [
  "blog-content",
  "create-reminder",
  "get-blog-post-by-keywords",
  "get-blog-post-by-slug",
  "get-blog-post-by-title",
  "get-blog-posts",
  "get-course-by-id",
  "get-courses",
  "get-reminders",
  "get-resources",
];

async function connect() {
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [serverEntry],
    env: {
      ...process.env,
      BASE_URL: "https://interviewready.io",
      API_URL: "https://api.interviewready.io/api",
    },
    stderr: "ignore",
  });
  const client = new Client({ name: "smoke-test", version: "0.0.0" });
  await client.connect(transport);
  return client;
}

test("server starts and lists every tool with an object input schema", async () => {
  const client = await connect();
  try {
    assert.ok(client.getServerCapabilities().tools, "tools capability missing");
    assert.equal(client.getServerVersion().name, "interviewready");
    const { tools } = await client.listTools();
    assert.deepEqual(tools.map((t) => t.name).sort(), EXPECTED_TOOLS);
    for (const tool of tools) {
      assert.equal(tool.inputSchema.type, "object", tool.name);
    }
    const create = tools.find((t) => t.name === "create-reminder");
    assert.deepEqual(create.inputSchema.required.slice().sort(), ["datetime", "title"]);
    assert.equal(create.inputSchema.properties.title.type, "string");
    const course = tools.find((t) => t.name === "get-course-by-id");
    assert.equal(course.inputSchema.properties.courseId.type, "number");
  } finally {
    await client.close();
  }
});

test("tool calls validate arguments and return results", async () => {
  const client = await connect();
  try {
    const created = await client.callTool({
      name: "create-reminder",
      arguments: { title: "Class", datetime: "2030-01-01T10:00:00Z" },
    });
    assert.ok(!created.isError);
    assert.equal(JSON.parse(created.content[0].text).title, "Class");

    const listed = await client.callTool({ name: "get-reminders", arguments: {} });
    assert.equal(JSON.parse(listed.content[0].text).length, 1);

    // A wrong argument type must be rejected by schema validation, either as
    // a protocol error or as an isError tool result (depends on SDK version).
    let rejected = false;
    try {
      const bad = await client.callTool({
        name: "create-reminder",
        arguments: { title: 42, datetime: "2030-01-01T10:00:00Z" },
      });
      rejected = bad.isError === true;
    } catch {
      rejected = true;
    }
    assert.ok(rejected, "invalid arguments were accepted");

    const after = await client.callTool({ name: "get-reminders", arguments: {} });
    assert.equal(JSON.parse(after.content[0].text).length, 1);
  } finally {
    await client.close();
  }
});
