const test = require("node:test");
const assert = require("node:assert/strict");
const D = require("../data.js");
const L = require("../logic.js");

test("사건 데이터 형식", () => {
  assert.equal(new Set(D.INCIDENTS.map((i) => i.id)).size, D.INCIDENTS.length, "id 중복");
  for (const i of D.INCIDENTS) {
    assert.match(i.date, /^20\d\d-\d\d(-\d\d)?$/, i.id);
    assert.ok(i.date <= D.CHECKED.slice(0, 10), `${i.id} 미래 날짜`);
    assert.ok(["공개", "사고", "처분"].includes(i.dateKind), i.id);
    assert.ok(D.STATUS[i.status], i.id);
    assert.ok(D.GROUPS.includes(i.group), `${i.id} 모르는 분류 ${i.group}`);
    if (i.of) assert.equal(i.group, D.INCIDENTS.find((j) => j.id === i.of).group, `${i.id} 분류가 서로 다름`);
    for (const k of ["name", "group", "count", "summary", "check"]) assert.ok(i[k], `${i.id}.${k}`);
    for (const [k, v] of Object.entries(i.items)) {
      assert.ok(D.ITEMS[k], `${i.id} 모르는 항목 ${k}`);
      assert.ok(["all", "some", "enc", "frag"].includes(v), `${i.id}.${k}`);
    }
    if (i.notice) {
      assert.ok(i.notice.length, `${i.id} 공식 안내`);
      for (const [label, href] of i.notice) {
        const u = new URL(href);
        assert.ok(label && u.protocol === "https:", `${i.id} 공식 안내`);
        // 첫 화면에 유출 안내 창을 띄운 곳과 유출 조회 전용 사이트만 첫 화면 주소를 쓴다.
        if (u.pathname === "/" && !u.search && !u.hash) assert.ok(["giftiel", "e9pay", "3protv-2611", "malgn", "vclass", "postech", "sogang", "xi", "gangnamunni", "iscu", "inje", "jobis", "fly", "nicevan-2612", "thesharp", "golfzoncloud", "khu", "martpay", "flybit", "eligaorder", "hostingkr", "mindgaze", "onkpc", "smartcara", "woori-2612", "kwangan", "samwhan", "lynk"].includes(i.id), `${i.id} 첫 화면 주소`);
      }
    }
    if (i.ask) for (const a of i.ask) assert.match(a, /^(0\d{1,2}-\d{3,4}-\d{4}|1\d{3}-\d{4}|080-\d{3,4}-\d{4}|1\d{2,3}|[\w.+-]+@[\w.-]+\.\w+|https:\/\/\S+)$/, `${i.id} 문의 ${a}`);
    if (/물어보/.test(i.check)) assert.ok(i.ask, `${i.id} 물어보라고 했으면 문의처(ask)를 적어주세요`);
    if (i.base) {
      assert.match(i.base.on, /^20\d\d-\d\d-\d\d$/, `${i.id} base.on`);
      assert.equal(new URL(i.base.from).protocol, "https:", `${i.id} base.from`);
      const flat = Object.entries(i.items).map(([k, v]) => `${k}:${v}`).sort().join(" ");
      assert.equal(i.base.items.split(" ").sort().join(" "), flat, `${i.id}: 확정한 유출 항목과 달라요. 원문을 다시 읽고 base까지 고쳐주세요`);
    }
    assert.ok(i.sources.length, `${i.id} 출처 없음`);
    for (const [, u] of i.sources) assert.equal(new URL(u).protocol, "https:");
  }
  for (const r of [...D.ACTIONS, ...D.SCAMS]) for (const k of r.when) assert.ok(D.ITEMS[k], k);
});

const run = (...ids) => { const e = L.exposure(D.INCIDENTS, new Set(ids)); return [e, L.match(D.ACTIONS, e).map((a) => a.id)]; };

test("서비스마다 로고 파일이 있다", () => {
  const { existsSync } = require("node:fs");
  for (const i of D.INCIDENTS.filter((i) => !i.of)) {
    const has = existsSync(`${__dirname}/../icons/${i.id}.png`);
    assert.ok(has && i.logo !== false, `${i.id}: icons/${i.id}.png를 넣어주세요. 만드는 법은 UPDATE.md의 "로고 넣기"에 있습니다`);
  }
});
test("고른 서비스의 할 일만 나온다", () => {
  assert.deepEqual(run()[1], []);
  assert.deepEqual(run("coupang")[1], ["door"]);
  assert.deepEqual(run("skt")[1], ["msafer", "sim"]);
  assert.deepEqual(run("coupang", "lotteon")[0].door.map((e) => e.id), ["lotteon", "coupang"]);
});
test("번호 일부만 유출된 코웨이는 카드 재발급을 권하지 않는다", () => {
  const [e, a] = run("coway");
  assert.ok(e.card); assert.ok(!a.includes("card"));
});
const mix = (...ids) => L.combine(D.COMBOS, L.exposure(D.INCIDENTS, new Set(ids)));
test("조합 위험: 한 곳에서 다 나간 경우와 합쳐야 생기는 경우를 구분한다", () => {
  for (const c of D.COMBOS) for (const k of c.need.flat()) assert.ok(D.ITEMS[k], k);
  assert.deepEqual(mix(), []);
  assert.deepEqual(mix("skt"), []);
  const home = mix("coupang")[0];
  assert.deepEqual([home.id, home.together, home.certain], ["home", ["쿠팡"], false]);
  const pay = mix("skt", "gs25").find((c) => c.id === "payment");
  assert.deepEqual([pay.together, pay.certain], [[], true]);
  assert.ok(!mix("coway").some((c) => c.id === "refund"), "번호 일부는 조합에 쓰지 않는다");
});
test("미확정 사건은 유출로 세지 않는다", () => {
  const fake = [{ id: "x", name: "x", status: "unclear", items: { rrn: "all" } }];
  assert.deepEqual(L.exposure(fake, new Set(["x"])), {});
});
test("같은 서비스의 두 사고는 결과에서 한 번만 나온다", () => {
  for (const i of D.INCIDENTS.filter((i) => i.of)) assert.ok(D.INCIDENTS.some((o) => o.id === i.of && !o.of && o.name === i.name), i.id);
  const [e] = run("gangnamunni", "3protv");
  assert.deepEqual(e.phone.map((x) => x.name), ["강남언니", "삼프로TV"]);
});
test("모든 항목에 민감한 순서가 있다", () => {
  assert.deepEqual([...D.RANK].sort(), Object.keys(D.ITEMS).sort());
  for (const k of D.REPLACEABLE) assert.ok(D.ITEMS[k], k);
});
test("유출 규모를 숫자로 읽는다", () => {
  const cases = { "3,322만 2,472명": 33222472, "약 7만 8천 명": 78000, "497건": 497, "3,954만 계정": 39540000, "고객 약 3,800명": 3800, "약 57만 명": 570000, "규모 미공개": 0 };
  for (const [s, n] of Object.entries(cases)) assert.equal(L.sizeOf(s), n, s);
});
test("최종 업데이트 시각 표기", () => {
  assert.match(D.CHECKED, /^20\d\d-\d\d-\d\dT\d\d:\d\d$/);
  assert.equal(L.formatStamp("2026-12-12T22:05"), "2026년 12월 12일 오후 10시 5분");
  assert.equal(L.formatStamp("2026-12-12T00:00"), "2026년 12월 12일 오전 12시");
});
test("검색은 다른 이름, 띄어쓰기, 대소문자를 가리지 않는다", () => {
  const ids = (q) => D.INCIDENTS.filter((i) => L.found(i, q)).map((i) => i.id);
  assert.ok(ids("skt").includes("skt"));
  assert.ok(ids("g 마켓").includes("gmarket"));
  assert.deepEqual(ids("없는서비스"), []);
});
test("월까지만 있는 날짜의 정렬과 표기", () => {
  assert.deepEqual([{ date: "2025-12" }, { date: "2025-12-03" }, { date: "2026-01-10" }].sort(L.byDateDesc).map((x) => x.date), ["2026-01-10", "2025-12-03", "2025-12"]);
  assert.equal(L.formatDate("2025-09"), "2025년 9월");
});
