(function (root) {
  const serviceOf = (inc) => inc.of || inc.id;
  const WIDE = ["all", "some", "enc", "frag"];
  // 고른 사건에서 항목별 유출처를 모은다. 미확정 사건은 세지 않는다.
  function exposure(incidents, pickedIds) {
    const out = {};
    for (const inc of incidents) {
      const id = serviceOf(inc);
      if (!pickedIds.has(id) || inc.status === "unclear") continue;
      for (const [item, level] of Object.entries(inc.items)) {
        const list = (out[item] ||= []), same = list.find((e) => e.id === id);
        // 한 서비스에서 여러 번 유출됐으면 한 번만 적고 더 넓은 쪽을 남긴다.
        if (!same) list.push({ id, name: inc.name, level });
        else if (WIDE.indexOf(level) < WIDE.indexOf(same.level)) same.level = level;
      }
    }
    return out;
  }
  const usable = (exposed, item) => (exposed[item] || []).some((e) => e.level !== "frag");
  // when 항목에 해당하는 것만 고르고, 이유가 된 항목을 함께 돌려준다.
  function match(rules, exposed) {
    return rules
      .map((r) => ({ ...r, because: r.when.filter((i) => usable(exposed, i)) }))
      .filter((r) => r.because.length);
  }
  // 조합 위험. together: 혼자서 모든 묶음을 채운 서비스, certain: 일부 이용자나 암호화에 기대지 않고도 성립하는지
  function combine(rules, exposed) {
    const entries = (item) => (exposed[item] || []).filter((e) => e.level !== "frag");
    return rules.filter((r) => r.need.every((g) => g.some((i) => entries(i).length))).map((r) => {
      const perGroup = r.need.map((g) => g.flatMap(entries));
      return { ...r,
        items: r.need.flat().filter((i) => entries(i).length),
        together: [...new Set(perGroup[0].map((e) => e.name))].filter((n) => perGroup.every((g) => g.some((e) => e.name === n))),
        certain: perGroup.every((g) => g.some((e) => e.level === "all")) };
    });
  }
  // 날짜가 월까지만 있으면 그 달의 맨 뒤에 놓는다.
  const byDateDesc = (a, b) => b.date.padEnd(10, "-00").localeCompare(a.date.padEnd(10, "-00"));
  const formatDate = (d) => { const [y, m, day] = d.split("-").map(Number); return `${y}년 ${m}월${day ? ` ${day}일` : ""}`; };

  // "2026-12-12T22:30" 처럼 시각까지 적은 값을 읽기 좋게 바꾼다.
  const formatStamp = (s) => {
    const [d, t] = s.split("T"); const [h, m] = t.split(":").map(Number);
    return `${formatDate(d)} ${h < 12 ? "오전" : "오후"} ${h % 12 || 12}시${m ? ` ${m}분` : ""}`;
  };
  // 이름이나 다른 이름에 검색어가 들어 있는지. 띄어쓰기와 대소문자는 보지 않는다.
  const plain = (s) => s.toLowerCase().replace(/[\s.,()]/g, "");
  const found = (inc, q) => [inc.name, ...(inc.alias || [])].some((n) => plain(n).includes(plain(q)));

  // "약 7만 8천 명" 같은 규모를 숫자로 바꾼다. 숫자가 없으면 0.
  const sizeOf = (s) => {
    const n = (re) => Number((s.match(re)?.[1] || "0").replace(/,/g, ""));
    return n(/([\d,]+)만/) * 1e4 + n(/([\d,]+)천/) * 1e3 + n(/(?:^|[^\d,])([\d,]+) ?(?:명|건|계정)/);
  };

  const api = { sizeOf, serviceOf, exposure, match, combine, byDateDesc, formatDate, formatStamp, found };
  if (typeof module !== "undefined") module.exports = api; else root.LEAK_LOGIC = api;
})(this);
