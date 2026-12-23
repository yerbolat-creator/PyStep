// Аккаунт және бұлтпен синхрондау. Ескі кодты өзгертпей, функцияларын орап алады.
(() => {
  if (!window.supabase || SUPABASE_URL.includes("СІЗДІҢ")) return;
  const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  const FIELDS = ["mistakes", "code", "wear", "lang", "level", "energy", "stamp", "open", "daily"];
  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const write = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  const pick = () => JSON.stringify(Object.fromEntries(FIELDS.map((f) => [f, state[f]])));
  let user = null, me = null, ready = false, message = "", chain = Promise.resolve();

  const queue = (kind, ref, answer = null) => {
    if (!user) return;
    write("pystep_queue", [...read("pystep_queue", []), [kind, String(ref), answer === null ? null : String(answer)]]);
    sync();
  };
  async function flush() {
    let q;
    while ((q = read("pystep_queue", [])).length) {
      const [p_kind, p_ref, p_answer] = q[0];
      const { error } = await db.rpc("award", { p_kind, p_ref, p_answer });
      if (error && !error.code) throw error; // байланыс жоқ: кейін қайталаймыз
      write("pystep_queue", read("pystep_queue", []).slice(1));
    }
  }
  async function push() {
    const now = pick();
    if (now === read("pystep_sync", null)) return;
    const { error } = await db.from("profiles").update({ data: JSON.parse(now) }).eq("id", user.id);
    if (error) throw error;
    write("pystep_sync", now);
  }
  async function pull() {
    const { data, error } = await db.rpc("get_me");
    if (error) throw error;
    me = data;
    const of = (k) => data.events.filter((e) => e.kind === k);
    Object.assign(state, data.data, {
      xp: data.xp,
      done: of("L").map((e) => +e.ref),
      bugs: of("B").map((e) => +e.ref),
      projects: of("J").map((e) => e.ref),
      solved: of("P").length,
      days: of("D").map((e) => e.day.split("-").map(Number).join("-")).sort((a, b) => Date.parse(a.replaceAll("-", "/")) - Date.parse(b.replaceAll("-", "/"))),
      certs: Object.fromEntries(of("E").map((e) => [e.ref, { score: e.score, date: e.day.split("-").reverse().join(".") }])),
    });
    save();
    write("pystep_sync", pick());
    ready = true;
    render();
  }
  // Барлық сұраныс кезекпен орындалады
  function sync(full) {
    chain = chain.then(async () => {
      if (!user) return;
      const last = read("pystep_sync", null);
      const own = (s) => { const o = JSON.parse(s); return JSON.stringify(["mistakes", "code", "wear", "lang", "level"].map((f) => o[f])); };
      // Ескі құрылғы жаңа деректі баспауы үшін тек нақты өзгерісті жібереміз
      if (full && last !== null && own(pick()) !== own(last)) await push();
      if (!ready && !full) return;
      await flush();
      if (full) await pull();
      else await push();
    }).catch((e) => console.warn("sync", e.message));
    return chain;
  }
  async function start(u) {
    user = u;
    const owner = read("pystep_owner", null);
    if (owner && owner !== u.id) {
      ["pystep1", "pystep_queue", "pystep_sync", "pystep_owner"].forEach((k) => localStorage.removeItem(k));
      return location.reload();
    }
    if (!owner) {
      // Қонақ ретінде жиналған прогресті бір рет көшіру
      const items = [...state.done.map((i) => "L:" + i), ...state.bugs.map((i) => "B:" + i), ...state.projects.map((i) => "J:" + i)];
      const local = JSON.parse(pick());
      const { error } = await db.rpc("import_local", { p_items: items });
      if (error) return console.warn(error.message);
      const { data } = await db.rpc("get_me");
      if (data && !Object.keys(data.data).length) await db.from("profiles").update({ data: local }).eq("id", u.id);
      write("pystep_owner", u.id);
    }
    await sync(true);
  }

  EXTRA.auth = () => user
    ? `<h2>${esc(me?.name || user.email)}</h2><p>${t("Деңгей", "Уровень")} ${1 + Math.floor(state.xp / 100)} · ${state.xp} XP</p>${primary(t("Шығу", "Выйти"), "cloudLogout()")}<p class="error">${esc(message)}</p>`
    : `<h2>${t("Аккаунт", "Аккаунт")}</h2><label>${t("Аты-жөнің (тіркелу үшін)", "Имя (для регистрации)")}<input class="name" id="a-name" maxlength="40"></label><label>Email<input class="name" id="a-mail" type="email"></label><label>${t("Құпиясөз (кемінде 8 таңба)", "Пароль (минимум 8 символов)")}<input class="name" id="a-pass" type="password"></label>${primary(t("Кіру", "Войти"), "cloudAuth(false)")}<button class="option" onclick="cloudAuth(true)">${t("Тіркелу", "Регистрация")}</button><p class="error">${esc(message)}</p>`;
  window.cloudAuth = async (signup) => {
    const email = $("#a-mail").value.trim(), password = $("#a-pass").value, name = $("#a-name").value.trim();
    const { data, error } = signup
      ? await db.auth.signUp({ email, password, options: { data: { name } } })
      : await db.auth.signInWithPassword({ email, password });
    message = error ? error.message : "";
    if (error || !data.session) return show();
    dlg.close();
    await start(data.session.user);
  };
  window.cloudLogout = async () => {
    await sync(false);
    if (read("pystep_queue", []).length || pick() !== read("pystep_sync", null)) {
      message = t("Интернетсіз шықсаң, прогресс жоғалады.", "Без интернета прогресс потеряется.");
      return show();
    }
    await db.auth.signOut();
    ["pystep1", "pystep_queue", "pystep_sync", "pystep_owner"].forEach((k) => localStorage.removeItem(k));
    location.reload();
  };

  const wrap = (name, fn) => { const old = window[name]; window[name] = fn(old); };
  wrap("render", (old) => () => {
    old();
    $("header .bar")?.insertAdjacentHTML("beforeend", `<button class="stat" onclick="info('auth')">${user ? esc((me?.name || "👤").slice(0, 10)) : t("Кіру", "Войти")}</button>`);
  });
  wrap("finish", (old) => () => { const l = lesson, c = choice; old(); if (c === course[l][9]) queue("L", l, c); });
  wrap("answer", (old) => () => { const id = run.ids[run.n], c = choice; old(); if (c === question(id)[2]) queue("P", id, c); });
  let picks = [];
  wrap("nextExam", (old) => () => {
    const s = exam.s, last = exam.n === exam.items.length - 1;
    if (!exam.n) picks = [];
    picks[EXAMS[s].indexOf(exam.items[exam.n].q)] = choice;
    old();
    if (last) queue("E", s, picks.join(","));
  });
  wrap("checkBug", (old) => async () => { const mine = hunt; await old(); if (mine.solved) queue("B", mine.i); });
  wrap("checkProject", (old) => async () => { const id = slot; await old(); if (state.projects.includes(id)) queue("J", id); });

  setInterval(() => sync(false), 5000);
  document.addEventListener("visibilitychange", () => !document.hidden && sync(true));
  db.auth.getSession().then(({ data }) => data.session && start(data.session.user));
  render();
})();
