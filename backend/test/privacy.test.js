// Checks that phone numbers never reach people who should not see them.
// Needs a local MongoDB; uses (and drops) its own throwaway database.
const test = require("node:test");
const assert = require("node:assert");
const mongoose = require("mongoose");

process.env.JWT_SECRET = "test-secret-that-is-at-least-32-characters-long";
delete process.env.ANTHROPIC_API_KEY;
const URI = process.env.MONGO_TEST_URI || "mongodb://127.0.0.1:27017/petconnect_privacy_test";

const jwt = require("jsonwebtoken");
const app = require("../src/app");
const User = require("../src/models/User");
const Report = require("../src/models/Report");
const Animal = require("../src/models/Animal");

const CONTACT = "+216 11 111 111";
const PHONE = "+216 22 222 222";

test("phone numbers are only shown to those allowed", async (t) => {
  await mongoose.connect(URI);
  await mongoose.connection.db.dropDatabase();
  const server = app.listen(0);
  t.after(async () => {
    server.close();
    await mongoose.connection.db.dropDatabase();
    await mongoose.disconnect();
  });
  const base = `http://127.0.0.1:${server.address().port}/api`;

  const makeUser = (name, role = "user") =>
    User.create({ firstName: name, lastName: "T", email: `${name}@test.local`, password: "secret123", phone: PHONE, role });
  const [owner, other, admin] = [await makeUser("owner"), await makeUser("other"), await makeUser("admin", "admin")];
  const tokenFor = (u) => jwt.sign({ id: u._id }, process.env.JWT_SECRET);

  const location = { latitude: 36.806543, longitude: 10.181532, address: "Tunis" };
  const common = { animalType: "dog", color: "brown", contact: CONTACT, date: new Date(), location };
  const lost = await Report.create({ ...common, type: "lost", reference: "T-LOST", user: owner._id });
  await Report.create({ ...common, type: "found", reference: "T-FOUND", user: other._id });
  const animal = await Animal.create({ name: "Rex", type: "dog", gender: "male", age: 2, ageCategory: "adult", owner: owner._id });

  const get = async (path, token) => {
    const res = await fetch(base + path, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
    assert.strictEqual(res.status, 200, path);
    return res.json();
  };

  for (const [who, token] of [["anonymous", null], ["another user", tokenFor(other)], ["a bad token", "nonsense"]]) {
    await t.test(`${who} gets no phone numbers`, async () => {
      for (const path of ["/reports", "/reports/lost", `/reports/${lost._id}`, `/animals/${animal._id}`]) {
        const body = JSON.stringify(await get(path, token));
        assert.ok(!body.includes(PHONE), `account phone leaked on ${path}`);
      }
      const report = await get(`/reports/${lost._id}`, token);
      assert.strictEqual(report.contact, undefined);
      assert.strictEqual(report.location.latitude, 36.807, "location stays approximate");
    });
  }

  await t.test("matches hide the other person's contact", async () => {
    const matches = await get(`/reports/${lost._id}/matches`, tokenFor(owner));
    assert.strictEqual(matches.length, 1);
    assert.strictEqual(matches[0].report.contact, undefined);
  });

  await t.test("the author sees their own contact and exact position", async () => {
    const report = await get(`/reports/${lost._id}`, tokenFor(owner));
    assert.strictEqual(report.contact, CONTACT);
    assert.strictEqual(report.location.latitude, location.latitude);
  });

  await t.test("an admin sees the contact but not the account phone", async () => {
    const report = await get(`/reports/${lost._id}`, tokenFor(admin));
    assert.strictEqual(report.contact, CONTACT);
    assert.ok(!JSON.stringify(report).includes(PHONE));
  });

  await t.test("the assistant does not return contact numbers", async () => {
    const res = await fetch(`${base}/assistant/ask`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${tokenFor(other)}` },
      body: JSON.stringify({ question: "I lost my dog" }),
    });
    const body = await res.text();
    assert.ok(!body.includes(PHONE));
  });
});
