const $ = (s) => document.querySelector(s),
  dlg = $("dialog");
function load() {
  try {
    return JSON.parse(localStorage.getItem("pystep1") || "null") || {};
  } catch {
    return {};
  }
}
const state = {
  xp: 0,
  solved: 0,
  mistakes: [],
  bugs: [],
  projects: [],
  certs: {},
  wear: {},
  code: {},
  lang: 0,
  level: null,
  done: [],
  days: [],
  energy: 25,
  stamp: Date.now(),
  open: null,
  daily: {},
  ...load(),
};
const save = () => {
  try {
    localStorage.setItem("pystep1", JSON.stringify(state));
  } catch {}
};
const esc = (v) => v.replaceAll("&", "&amp;").replaceAll("<", "&lt;");
const VIDEOS = 12;
const SECTIONS = [
  ["Python негіздері", "Основы Python", 0, 6],
  ["Деректер мен логика", "Данные и логика", 6, 12],
];
let run = null;
const t = (a, b) => [a, b][state.lang],
  loc = (a) => a[state.lang];
let tab = 0,
  quiz = 0,
  score = 0,
  lesson = 0,
  stage = "",
  parts = [],
  order = [],
  choice = -1,
  feedback = "";
function day(offset = 0) {
  let d = new Date();
  d.setDate(d.getDate() + offset);
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].join("-");
}
function streak() {
  let n = 0,
    offset = state.days.includes(day()) ? 0 : -1;
  while (state.days.includes(day(offset - n))) n++;
  return n;
}
function tick() {
  let now = Date.now(),
    delta = Math.floor((now - state.stamp) / 60000);
  if (state.energy < 25 && delta > 0) {
    state.energy = Math.min(25, state.energy + delta);
    state.stamp += delta * 60000;
    save();
  }
  if (state.daily.date !== day()) {
    state.daily = { date: day(), videos: [], code: 0, lessons: 0 };
    save();
    return render();
  }
  document
    .querySelectorAll(".power")
    .forEach((e) => (e.textContent = state.energy));
  document
    .querySelectorAll(".time")
    .forEach(
      (e) =>
        (e.textContent =
          state.energy === 25
            ? t("Энергия толық", "Полный запас энергии")
            : "+1 " +
              t("энергияға дейін ", "через ") +
              Math.ceil(60 - (now - state.stamp) / 1000) +
              " " +
              t("секунд", "сек.")),
    );
  if ($(".energy i")) $(".energy i").style.width = 4 * state.energy + "%";
}
function spend() {
  tick();
  if (!state.energy) {
    info("bolt");
    return false;
  }
  if (state.energy === 25) state.stamp = Date.now();
  state.energy--;
  save();
  return true;
}
const track = (n, m) =>
  `<div class="track"><i style="width:${Math.min(100, (n / m) * 100)}%"></i></div>`;
const languages = () =>
  `<div class="lang">${["ҚАЗ", "РУС"].map((a, i) => `<button class="${state.lang === i ? "on" : ""}" onclick="language(${i})">${a}</button>`).join("")}</div>`;
function language(i) {
  if (i === state.lang) return;
  const video = $("video"),
    ratio = video?.currentTime / video?.duration,
    paused = video?.paused;
  state.lang = i;
  save();
  render();
  if (dlg.open) show();
  if (video) {
    const v = $("video");
    v.onloadedmetadata = () => {
      if (ratio) v.currentTime = v.duration * ratio;
      if (paused) v.pause();
    };
  }
}
function go(i) {
  tab = i;
  render();
  window.scrollTo(0, 0);
}
const plant = `<svg viewBox="0 0 115 104"><ellipse cx="57" cy="92" rx="54" ry="8" fill="#e1f5ed"/><path d="M34 48v43m42-28v30" stroke="#b68d77" stroke-width="8" stroke-linecap="round"/><path fill="#64d5a2" d="M5 58Q14 4 34 4Q50 4 62 58Q65 78 34 78T5 58"/><path fill="#38bb88" d="M34 4Q51 6 62 58Q65 78 34 78Q17 78 12 72Q51 64 34 4"/><path fill="#93e493" d="M54 69Q60 27 76 27T99 69Q102 85 76 85T54 69"/><path fill="#64cf8a" d="M76 27Q92 27 99 69Q102 85 76 85L61 83Q92 69 76 27"/><path fill="#83dba5" d="M3 94Q0 74 13 87Q20 68 23 94M90 95Q85 74 98 88Q112 74 108 95"/></svg>`;
function side() {
  let d = state.daily,
    mon = (new Date().getDay() + 6) % 7;
  return `<section class="card"><h2>${ic("fire", 26)}${t("Күндік серия", "Серия дней")}</h2>
<div class="streak"><strong class="orange">${streak()} ${t("күн", plural(streak()))}</strong><p>${t("Күн сайын сабақ өтіп, отты жақ!", "Проходи урок каждый день!")}</p></div>
<div class="days">${t("Дс Сс Ср Бс Жм Сб Жс", "Пн Вт Ср Чт Пт Сб Вс")
    .split(" ")
    .map(
      (a, i) =>
        `<div class="${mon === i ? "today" : ""}">${a}<i><span class="${state.days.includes(day(i - mon)) ? "" : "off"}">${ic("fire", 19)}</span></i></div>`,
    )
    .join("")}</div></section>
<section class="card"><h2><span style="color:var(--p)">${ic("flag", 24)}</span>${t("Күндік тапсырмалар", "Задания на день")}</h2>
${[
  ["play", t("Материалды қара", "Изучи материал"), d.videos.length, 1],
  ["code", t("Код құрастыр", "Собери код"), d.code, 1],
  ["star", t("2 сабақ өт", "Пройди 2 урока"), d.lessons, 2],
]
  .map(
    ([k, a, n, m], i) =>
      `<div class="task"><span class="tile" style="${["", "background:#e0f6ff;color:#269ee1", "background:#fff4d8"][i]}">${ic(n >= m ? "check" : k, 24)}</span><div><div class="between">${a}<b>${Math.min(n, m)}/${m}</b></div>${track(n, m)}</div></div>`,
  )
  .join("")}</section>
<section class="card energy"><div class="between"><h2>${ic("bolt", 26)}Энергия</h2><strong><span class="power"></span> / 25</strong></div>${track(state.energy, 25)}<p class="time"></p></section>`;
}
function plural(n) {
  return n % 10 === 1 && n % 100 !== 11
    ? "день"
    : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20)
      ? "дня"
      : "дней";
}
function current() {
  let i = state.level ?? 0;
  while (state.done.includes(i)) i++;
  if (i < course.length) return i;
  const left = course.findIndex((_, j) => !state.done.includes(j));
  return left < 0 ? course.length - 1 : left;
}
const unlocked = (i) =>
  state.done.includes(i) || i <= current() || i <= (state.level ?? -1);
function home() {
  let first = state.level === null,
    idx = current(),
    end = state.done.length === course.length;
  return `<section class="hero">${scene}${piMarkup(undefined, 'class="snake" role="img" aria-label="Pi"')}<div class="badge">${ic("flag", 16)} ${first ? t("Бастапқы тест", "Входной тест") : end ? t("Қайталау", "Повторение") : t("Келесі сабақ", "Следующий урок")}</div>
<h1>${first ? t("Деңгейіңді анықта", "Узнай свой уровень") : end ? t("Жарайсың!", "Отличная работа!") : loc(course[idx][0])}</h1>
<p>${first ? t("3 сұраққа жауап бер. Саған қай сабақтан бастау керегін айтамын!", "Ответь на 3 вопроса, и я подскажу, с какого урока начать!") : end ? t("Білімді бекіту үшін сабақтарды қайтала.", "Повтори уроки, чтобы закрепить знания.") : t("Пимен бірге Python үйренуді жалғастыр!", "Продолжай изучать Python вместе с Пи!")}</p>
<button class="primary" onclick="start(${idx})">${first ? t("Тестті бастау", "Начать тест") : end ? t("Қайталау", "Повторить") : t("Жалғастыру", "Продолжить")} ${ic("arrow")}</button></section>
${SECTIONS.map(section).join("")}`;
}
function section([kk, ru, from, to], n) {
  const count = state.done.filter((i) => i >= from && i < to).length;
  return `<section class="card map"><div class="between"><div><div class="chapter">${t(n + 1 + "-БӨЛІМ", "РАЗДЕЛ " + (n + 1))}</div><h2>${t(kk, ru)}</h2></div><span class="count">${count} / ${to - from}</span></div>${track(count, to - from)}
<div class="path"><svg class="road" viewBox="0 0 100 762" preserveAspectRatio="none"><path d="M36 68 C36 129 54 129 54 190 S36 251 36 312 S54 373 54 434 S36 495 36 556 S54 617 54 678" fill="none" stroke="#dde2ef" stroke-width="7" vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-dasharray="7 15"/></svg><div class="plant">${plant}</div><div class="plant right">${plant}</div>
${course
  .slice(from, to)
  .map((c, k) => {
    const i = from + k,
      done = state.done.includes(i),
      lock = !unlocked(i);
    return `<div class="stop" style="--x:${k % 2 ? 54 : 36}%"><button aria-label="${loc(c[0])}" onclick="start(${i})" class="node ${done ? "done" : lock ? "locked" : "active"}">${ic(done ? "check" : lock ? "lock" : "play", 32)}</button><button class="label" onclick="start(${i})"><small>${t(i + 1 + "-сабақ", "Урок " + (i + 1))}</small>${loc(c[0])}</button></div>`;
  })
  .join("")}</div>${sectionEnd(n)}</section>`;
}
function render() {
  document.documentElement.lang = t("kk", "ru");
  $("header").innerHTML =
    `<div class="bar"><button class="logo" onclick="go(0)"><img src="snake.svg" width="53" height="53" alt="">Py<span>Step</span></button>
<nav>${[t("Сабақтар", "Уроки"), t("Жаттығу", "Практика"), t("Код", "Код"), t("Анықтамалық", "Справочник"), t("Жетістіктер", "Достижения")].map((a, i) => `<button class="${tab === i ? "on" : ""}" onclick="go(${i})">${ic(["map", "check", "code", "book", "cup"][i])}<span>${a}</span></button>`).join("")}</nav>
<button class="stat orange" onclick="info('fire')">${ic("fire", 27)}${streak()}</button><button class="stat" onclick="info('bolt')">${ic("bolt", 25)}<span class="power"></span></button>${languages()}</div>`;
  $("main").innerHTML =
    "<div>" +
    [home, training, codeTab, reference, awards][tab]() +
    "</div><aside>" +
    side() +
    "</aside>";
  tick();
}
function reference() {
  return `<section class="card"><h2>${t("Анықтамалық", "Справочник")}</h2>${course.map((c, i) => `<details><summary>${i + 1}. ${loc(c[0])}</summary><p>${loc(c[2])}</p><pre>${esc(c[1])}</pre><p>${loc(c[3])}</p></details>`).join("")}</section>`;
}
function awards() {
  return `<section class="card"><h2>${t("Жетістіктер", "Достижения")}</h2><p class="xp">${state.xp} XP</p>${[
    [t("Алғашқы сабақ", "Первый урок"), state.done.length, 1],
    [
      t("Үш күн қатарынан", "Три дня подряд"),
      Math.max(
        0,
        ...state.days.map((d, i) => {
          let n = 1;
          while (
            i &&
            Date.parse(state.days[i].replaceAll("-", "/")) -
              Date.parse(state.days[--i].replaceAll("-", "/")) <=
              90000000
          )
            n++;
          return n;
        }),
      ),
      3,
    ],
    [t("Python негіздері", "Основы Python"), state.done.filter((i) => i < 6).length, 6],
    [t("Деректер мен логика", "Данные и логика"), state.done.filter((i) => i >= 6).length, 6],
    [t("20 жаттығуды дұрыс шеш", "Реши верно 20 заданий"), state.solved, 20],
    ["200 XP", state.xp, 200],
  ]
    .map(
      ([a, n, m]) =>
        `<div class="task"><span class="${n >= m ? "" : "off"}">${ic("star", 44)}</span><div>${a} · ${Math.min(n, m)}/${m}${track(n, m)}</div></div>`,
    )
    .join("")}</section>${wardrobe()}${certificates()}`;
}
function info(k) {
  stage = k;
  show();
}
function start(i) {
  if (state.level === null) {
    quiz = score = 0;
    choice = -1;
    return info("quiz");
  }
  if (!unlocked(i)) return info("locked");
  lesson = i;
  info("intro");
}
function enter() {
  if (state.open !== lesson && !spend()) return;
  state.open = lesson;
  save();
  render();
  info("video");
}
const questions = [
  ["print(2 + 3)", ["23", "5", "2 + 3"], 1],
  ["x = 4\nx = x * 2\nprint(x + 1)", ["9", "8", "6"], 0],
  ["s = 0\nfor i in range(3):\n    s += i\nprint(s)", ["6", "0", "3"], 2],
];
function primary(label, action, disabled = false) {
  return `<button class="primary" ${disabled ? "disabled" : ""} onclick="${action}">${label}${ic("arrow", 20)}</button>`;
}
function nextQuiz() {
  if (choice === questions[quiz][2]) score++;
  quiz++;
  choice = -1;
  if (quiz === 3) {
    state.level = [0, 1, 3, 5][score];
    save();
    render();
    info("result");
  } else show();
}
function watch() {
  tick();
  if (!state.daily.videos.includes(lesson)) state.daily.videos.push(lesson);
  save();
  render();
}
function build() {
  parts = [];
  feedback = "";
  order = course[lesson][5].map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  if (order.every((n, i) => n === i)) order.reverse();
  if (lesson >= VIDEOS) watch();
  info("build");
}
function checkCode() {
  if (parts.map((i) => course[lesson][5][i]).join("") !== course[lesson][5].join("")) {
    feedback = "wrong";
    show();
    return;
  }
  tick();
  state.daily.code = 1;
  save();
  render();
  choice = -1;
  feedback = "";
  info("question");
}
function finish() {
  if (choice !== course[lesson][9]) {
    remember("L" + lesson);
    feedback = "wrong";
    show();
    return;
  }
  tick();
  if (!state.days.includes(day())) state.days.push(day());
  if (!state.done.includes(lesson)) {
    state.done.push(lesson);
    state.xp += 10;
  }
  state.open = null;
  state.daily.lessons++;
  save();
  render();
  info("win");
}
const question = (id) => {
  const [l, j] = id.slice(1).split("-").map(Number);
  return id[0] === "L" ? course[l].slice(7, 10) : practice[l][j];
};
function remember(id) {
  if (!state.mistakes.includes(id)) state.mistakes.push(id);
  save();
}
function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const pool = (lessons) =>
  lessons.flatMap((l) => practice[l].map((_, j) => `P${l}-${j}`));
// mode: сабақ нөмірі, "mix" немесе "mistakes"
function train(mode) {
  const ids =
    mode === "mistakes"
      ? [...state.mistakes]
      : pool(mode === "mix" ? state.done : [mode]);
  if (!ids.length) return;
  run = { ids: shuffle(ids).slice(0, 5), n: 0, right: 0 };
  nextTask();
}
function nextTask() {
  if (run.n === run.ids.length) return info("summary");
  run.order = shuffle(question(run.ids[run.n])[1].map((_, i) => i));
  choice = -1;
  feedback = "";
  info("practice");
}
function answer() {
  const id = run.ids[run.n];
  if (choice === question(id)[2]) {
    feedback = "right";
    run.right++;
    state.solved++;
    state.xp += 2;
    state.mistakes = state.mistakes.filter((m) => m !== id);
    save();
  } else {
    feedback = "wrong";
    remember(id);
  }
  render();
  show();
}
function skipTask() {
  run.n++;
  nextTask();
}
function training() {
  const none = !state.done.length;
  return `<section class="card"><h2>${ic("code", 26)}${t("Жаттығу", "Практика")}</h2><p>${t("Энергия жұмсалмайды. Әр дұрыс жауап үшін +2 XP.", "Энергия не тратится. За каждый верный ответ +2 XP.")}</p>
${primary(t("Аралас жаттығу", "Смешанная тренировка"), "train('mix')", none)}
<button class="option" ${state.mistakes.length ? "" : "disabled"} onclick="train('mistakes')">${t("Қателермен жұмыс", "Работа над ошибками")} · ${state.mistakes.length}</button>
${none ? `<p>${t("Алдымен бір сабақты аяқта.", "Сначала пройди хотя бы один урок.")}</p>` : ""}</section>
${bugCard()}
<section class="card"><h2>${t("Тақырып бойынша", "По темам")}</h2>${course.map((c, i) => `<button class="option" ${state.done.includes(i) ? "" : "disabled"} onclick="train(${i})">${ic(state.done.includes(i) ? "play" : "lock", 18)}${i + 1}. ${loc(c[0])}</button>`).join("")}</section>`;
}
function show() {
  let c = course[lesson],
    next = t("Келесі", "Далее"),
    check = t("Тексеру", "Проверить"),
    close = primary(t("Картаға оралу", "К карте"), "dlg.close()");
  let html = "";
  switch (stage) {
    case "bolt":
      html = `<h2>${ic("bolt")}Энергия · <span class="power"></span>/25</h2><p>${t("Әр сабаққа 1 энергия жұмсалады. Әр минутта 1 энергия қалпына келеді.", "Урок стоит 1 энергию. Каждую минуту возвращается 1 энергия.")}</p><p class="time good"></p>${close}`;
      break;
    case "fire":
      html = `<h2>${ic("fire")}${streak()} ${t("күн", plural(streak()))}</h2><p>${t("Күніне кемінде бір сабақты аяқта. Бір күн өткізіп алсаң, серия қайта басталады.", "Завершай хотя бы один урок в день. Если пропустишь день, серия начнётся заново.")}</p>${close}`;
      break;
    case "locked":
      html = `<h2>${ic("lock")}${t("Сабақ жабық", "Урок закрыт")}</h2><p>${state.level === null ? t("Алдымен деңгейіңді анықта.", "Сначала определи свой уровень.") : t("Алдымен алдыңғы сабақты аяқта.", "Сначала заверши предыдущий урок.")}</p>${primary(state.level === null ? t("Тестті бастау", "Начать тест") : next, "start(" + current() + ")")}`;
      break;
    case "quiz":
    case "question": {
      let test = stage === "quiz",
        q = test ? questions[quiz] : [c[7], c[8]];
      html = `<h2>${test ? t("Бастапқы тест", "Входной тест") + " · " + (quiz + 1) + "/3" : loc(c[0])}</h2>${track(test ? quiz + 1 : 3, 3)}<p>${t("Экранға не шығады?", "Что появится на экране?")}</p><pre>${esc(q[0])}</pre>${[...q[1], ...(test ? [t("Әзірге білмеймін", "Пока не знаю")] : [])].map((a, i) => `<button class="option ${choice === i ? "selected" : ""}" onclick="choice=${i};feedback='';show()">${esc(a)}</button>`).join("")}${!test && feedback ? '<p class="error">' + t("Тағы бір рет көр!", "Попробуй ещё раз!") + "</p>" : ""}${primary(test ? next : check, test ? "nextQuiz()" : "finish()", choice < 0)}`;
      break;
    }
    case "practice": {
      const q = question(run.ids[run.n]),
        checked = !!feedback;
      html = `<h2>${t("Жаттығу", "Практика")} · ${run.n + 1}/${run.ids.length}</h2>${track(run.n + 1, run.ids.length)}<p>${t("Экранға не шығады?", "Что появится на экране?")}</p><pre>${esc(q[0])}</pre>${run.order.map((i) => `<button class="option ${checked && i === q[2] ? "correct" : checked && choice === i ? "wrong" : choice === i ? "selected" : ""}" ${checked ? "disabled" : ""} onclick="choice=${i};show()">${esc(q[1][i])}</button>`).join("")}${checked ? `<p class="${feedback === "right" ? "good" : "error"}">${feedback === "right" ? t("Дұрыс! +2 XP", "Верно! +2 XP") : t("Қате. Дұрыс жауап жасылмен көрсетілген.", "Неверно. Правильный ответ выделен зелёным.")}</p>${primary(next, "skipTask()")}` : primary(check, "answer()", choice < 0)}`;
      break;
    }
    case "summary":
      html = `<h2>${ic("star")}${t("Жаттығу аяқталды", "Тренировка окончена")}</h2><p>${t("Дұрыс жауап", "Верных ответов")}: ${run.right} / ${run.ids.length}</p>${close}`;
      break;
    case "result":
      html = `<h2>${ic("star")}${t("Нәтиже", "Результат")} · ${score}/3</h2><p>${t("Саған осы тақырыптан бастауды ұсынамын", "Советую начать с этой темы")}</p><h2>${loc(course[state.level][0])}</h2>${primary(next, "start(state.level)")}`;
      break;
    case "intro":
      html = `<h2>${loc(c[0])}</h2><p>${lesson < VIDEOS ? t("Пидің видеосын көр, код құрастыр және сұраққа жауап бер.", "Посмотри видео Пи, собери код и ответь на вопрос.") : t("Түсіндірмені оқы, код құрастыр және сұраққа жауап бер.", "Прочитай объяснение, собери код и ответь на вопрос.")}</p>${primary(state.open === lesson ? t("Жалғастыру", "Продолжить") : t("Бастау · ⚡ 1", "Начать · ⚡ 1"), "enter()")}`;
      break;
    case "video":
      html = `<h2>${loc(c[0])}</h2>${lesson < VIDEOS ? `<video controls playsinline autoplay src="${lesson}${state.lang}.mp4" onended="watch()"></video><details><summary>${t("Видео мәтіні", "Текст видео")}</summary><p>${loc(c[2])} ${loc(c[3])}</p></details>` : `<p>${loc(c[2])}</p><pre>${esc(c[1])}</pre><p>${loc(c[3])}</p>`}${primary(t("Код құрастыру", "Собрать код"), "build()")}`;
      break;
    case "build":
      html = `<h2>${t("Код құрастыр", "Собери код")}</h2><p>${t("Осы нәтижені алу үшін бөліктерді ретімен таңда", "Выбери фрагменты по порядку, чтобы получить результат")} <b>${c[6]}</b></p><pre>${esc(parts.map((i) => c[5][i]).join("")) || "…"}</pre>${order.map((i) => `<button class="token" ${parts.includes(i) ? "disabled" : ""} onclick="parts.push(${i});feedback='';show()">${esc(c[5][i].replace("\n", "↵ "))}</button>`).join("")}<br><button class="link" onclick="parts.pop();feedback='';show()">↶ ${t("Артқа", "Отменить")}</button>${feedback ? '<p class="error">' + t("Ретін тексер", "Проверь порядок") + "</p>" : ""}${primary(check, "checkCode()", parts.length !== order.length)}`;
      break;
    case "win":
      html = `<h2>${ic("star", 30)}${t("Жарайсың! Сабақ аяқталды!", "Отлично! Урок пройден!")}</h2><p>${ic("fire")}${streak()} ${t("күн қатарынан", plural(streak()) + " подряд")}</p>${close}`;
      break;
    default:
      html = EXTRA[stage]();
  }
  dlg.innerHTML =
    `<div class="between">${languages()}<button aria-label="${t("Жабу", "Закрыть")}" onclick="dlg.close()">${ic("close")}</button></div>` +
    html;
  if (!dlg.open) dlg.showModal();
  tick();
}
dlg.onclose = () => {
  if (!dlg.open) dlg.replaceChildren();
};
tick();
render();
setInterval(tick, 1000);


