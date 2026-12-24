// Checks that chat messages only reach, and only come from, the people in the conversation.
// Needs Node 22+ and a local MongoDB; uses (and drops) its own throwaway database.
const test = require("node:test");
const assert = require("node:assert");
const http = require("node:http");
const mongoose = require("mongoose");
const { Server } = require("socket.io");

process.env.JWT_SECRET = "test-secret-that-is-at-least-32-characters-long";
const URI = process.env.MONGO_TEST_URI || "mongodb://127.0.0.1:27017/petconnect_chat_test";

const app = require("../src/app");
const registerChatSocket = require("../src/sockets/chatSocket");
const generateToken = require("../src/utils/generateToken");
const User = require("../src/models/User");
const Message = require("../src/models/Message");

// Minimal socket.io client. Packets: "0" open, "40" connected, "44" refused, "42" event.
function connect(port, auth) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(`ws://127.0.0.1:${port}/socket.io/?EIO=4&transport=websocket`);
    const events = [];
    const waiting = [];
    ws.onerror = () => reject(new Error("WebSocket failed"));
    ws.onmessage = ({ data }) => {
      if (data.startsWith("0")) ws.send(`40${JSON.stringify(auth)}`);
      if (data.startsWith("44")) resolve({ refused: true, close: () => ws.close() });
      if (data.startsWith("42")) {
        events.push(JSON.parse(data.slice(2)));
        waiting.splice(0).forEach((done) => done());
      }
      if (data.startsWith("40")) {
        resolve({
          refused: false,
          events,
          emit: (...args) => ws.send(`42${JSON.stringify(args)}`),
          nextEvent: () => new Promise((done) => waiting.push(done)),
          close: () => ws.close(),
        });
      }
    };
  });
}

test("chat is limited to the people in the conversation", async (t) => {
  await mongoose.connect(URI);
  await mongoose.connection.db.dropDatabase();
  const server = http.createServer(app);
  const io = new Server(server);
  app.set("io", io);
  registerChatSocket(io);
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  const { port } = server.address();
  t.after(async () => {
    await io.close();
    await mongoose.connection.db.dropDatabase();
    await mongoose.disconnect();
  });

  const makeUser = (name, extra) =>
    User.create({ firstName: name, lastName: "T", email: `${name}@test.local`, password: "secret123", ...extra });
  const [alice, bob, eve, banned] = await Promise.all([
    makeUser("alice"),
    makeUser("bob"),
    makeUser("eve"),
    makeUser("banned", { isBlocked: true }),
  ]);

  const send = (from, body) =>
    fetch(`http://127.0.0.1:${port}/api/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${generateToken(from._id)}` },
      body: JSON.stringify(body),
    });

  for (const [who, auth] of [
    ["no token", {}],
    ["a bad token", { token: "nonsense" }],
    ["a blocked account", { token: generateToken(banned._id) }],
  ]) {
    await t.test(`${who} cannot connect`, async () => {
      const socket = await connect(port, auth);
      socket.close();
      assert.strictEqual(socket.refused, true);
    });
  }

  await t.test("a message reaches its receiver and nobody who asks for their room", async () => {
    const bobSocket = await connect(port, { token: generateToken(bob._id) });
    const eveSocket = await connect(port, { token: generateToken(eve._id) });
    eveSocket.emit("join", bob._id);
    // Eve's own message arrives after her "join" was handled, so silence about Bob's is meaningful.
    const received = Promise.race([
      bobSocket.nextEvent(),
      new Promise((_, fail) => setTimeout(() => fail(new Error("Bob received nothing")), 3000).unref()),
    ]);
    assert.strictEqual((await send(alice, { receiverId: bob._id, message: "for bob" })).status, 201);
    await received;
    const eveReceived = eveSocket.nextEvent();
    await send(alice, { receiverId: eve._id, message: "for eve" });
    await eveReceived;
    const texts = (socket) => socket.events.map(([, message]) => message.message);
    bobSocket.close();
    eveSocket.close();
    assert.deepStrictEqual(texts(bobSocket), ["for bob"]);
    assert.deepStrictEqual(texts(eveSocket), ["for eve"]);
  });

  await t.test("an outsider cannot write into a conversation", async () => {
    const { conversation } = await (await send(alice, { receiverId: bob._id, message: "hello" })).json();
    const outsider = await send(eve, { conversationId: conversation, receiverId: bob._id, message: "intrusion" });
    assert.strictEqual(outsider.status, 403);
    assert.strictEqual(await Message.countDocuments({ message: "intrusion" }), 0);
  });

  await t.test("a participant cannot name an outside receiver to dodge a block", async () => {
    const { conversation } = await (await send(alice, { receiverId: bob._id, message: "hello" })).json();
    const res = await send(alice, { conversationId: conversation, receiverId: eve._id, message: "dodge" });
    assert.strictEqual(res.status, 403);
  });

  await t.test("participants can still reply in their conversation", async () => {
    const { conversation } = await (await send(alice, { receiverId: bob._id, message: "hello" })).json();
    const res = await send(bob, { conversationId: conversation, receiverId: alice._id, message: "reply" });
    assert.strictEqual(res.status, 201);
    assert.strictEqual((await res.json()).conversation, conversation);
  });
});
