import "dotenv/config";

const BASE = `http://localhost:${process.env.PORT ?? 3000}`;
let failed = 0;

async function call(method, path, body) {
  const res = await fetch(BASE + path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    // JSON биш бол null үлдэнэ
  }

  return { status: res.status, json };
}

function expectEqual(label, actual, expected) {
  const ok = actual === expected;
  if (!ok) failed++;
  console.log(`${ok ? "OK  " : "FAIL"} ${label} -> ${actual} (хүлээсэн: ${expected})`);
}

let r = await call("GET", "/books");
expectEqual("GET /books", r.status, 200);

r = await call("POST", "/books", { title: "Docker", price: 30000 });
expectEqual("POST /books {title, price}", r.status, 201);
const id = r.json?.id;

r = await call("POST", "/books", { title: "Only title" });
expectEqual("POST /books (price-гүй)", r.status, 400);

r = await call("GET", `/books/${id}`);
expectEqual(`GET /books/${id}`, r.status, 200);

r = await call("GET", "/books/99999");
expectEqual("GET /books/99999", r.status, 404);

r = await call("GET", "/books/abc");
expectEqual("GET /books/abc", r.status, 400);

r = await call("PATCH", `/books/${id}`, { price: 50000 });
expectEqual(`PATCH /books/${id}`, r.status, 200);
expectEqual("  price шинэчлэгдсэн", r.json?.price, 50000);

r = await call("PATCH", "/books/99999", { price: 1 });
expectEqual("PATCH /books/99999", r.status, 404);

r = await call("DELETE", `/books/${id}`);
expectEqual(`DELETE /books/${id}`, r.status, 204);

r = await call("DELETE", `/books/${id}`);
expectEqual(`DELETE /books/${id} (дахин)`, r.status, 404);

r = await call("GET", "/books/search?q=node");
expectEqual("GET /books/search?q=node", r.status, 200);

r = await call("GET", "/unknown");
expectEqual("GET /unknown", r.status, 404);

console.log(failed === 0 ? "\nБүх тест тэнцлээ" : `\n${failed} тест унав`);
process.exit(failed === 0 ? 0 : 1);