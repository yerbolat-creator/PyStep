// Код іске қосу, шағын жобалар, қатені табу, емтихан мен сертификат, Пидің киімдері

/* ---------- Python (Pyodide) ---------- */
const PY_URL = "https://cdn.jsdelivr.net/pyodide/v0.27.7/full/";
const PY_RUNNER = `
import sys, io, builtins, traceback

class Out(io.StringIO):
    def write(self, s):
        if self.tell() + len(s) > 4000:
            raise RuntimeError("output limit")
        return super().write(s)

def run(code, data, echo):
    out = Out()
    lines = iter(data.split("\\n") if data else [])
    def read(prompt=""):
        line = next(lines, None)
        if line is None:
            raise EOFError("input")
        if echo:
            print(str(prompt) + line)
        return line
    old_out, old_input = sys.stdout, builtins.input
    sys.stdout, builtins.input = out, read
    error = None
    try:
        exec(compile(code, "main.py", "exec"), {"__name__": "__main__"})
    except SystemExit:
        pass
    except BaseException as e:
        number, text = 0, str(e)
        if isinstance(e, SyntaxError):
            number, text = e.lineno or 0, e.msg
        else:
            for frame in traceback.extract_tb(e.__traceback__):
                if frame.filename == "main.py":
                    number = frame.lineno
        error = [type(e).__name__, text, number]
    finally:
        sys.stdout, builtins.input = old_out, old_input
    return [out.getvalue(), error]
`;
// Бөлек ағында орындалады, сондықтан шексіз цикл бетті қатырмайды
const PY_WORKER = `
importScripts("${PY_URL}pyodide.js");
const ready = loadPyodide({ indexURL: "${PY_URL}" }).then((py) => {
  py.runPython(${JSON.stringify(PY_RUNNER)});
  postMessage({ ready: true });
  return py;
});
ready.catch(() => postMessage({ failed: true }));
onmessage = async ({ data }) => {
  const py = await ready;
  const run = py.globals.get("run");
  const proxy = run(data.code, data.input, data.echo);
  const [out, error] = proxy.toJs();
  proxy.destroy();
  run.destroy();
  postMessage({ out, error });
};
`;
let pyWorker = null,
  busy = false;
function bootPython() {
  pyWorker ||= new Promise((resolve, reject) => {
    const url = URL.createObjectURL(new Blob([PY_WORKER], { type: "text/javascript" }));
    const worker = new Worker(url);
    const fail = () => {
      clearTimeout(timer);
      worker.terminate();
      pyWorker = null;
      reject(new Error("python"));
    };
    const timer = setTimeout(fail, 90000);
    worker.onerror = fail;
    worker.onmessage = ({ data }) => {
      if (!data.ready) return fail();
      clearTimeout(timer);
      resolve(worker);
    };
  });
  return pyWorker;
}
// Телефон пернетақтасының «әдемі» тырнақшаларын қарапайымға ауыстырады
const cleanCode = (v) =>
  v.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\u00a0/g, " ").replace(/\t/g, "    ");
async function python(code, input = "", echo = false) {
  const worker = await bootPython();
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      worker.terminate();
      pyWorker = null;
      resolve({ out: "", error: ["Timeout", "", 0] });
    }, 8000);
    worker.onmessage = ({ data }) => {
      clearTimeout(timer);
      resolve(data);
    };
    worker.postMessage({ code: cleanCode(code), input, echo });
  });
}
const HINTS = {
  SyntaxError: ["Жазылуында қате бар: жақша, тырнақша, қос нүктені тексер.", "Ошибка в записи: проверь скобки, кавычки и двоеточие."],
  IndentationError: ["Жол басындағы шегіністі тексер.", "Проверь отступы в начале строк."],
  NameError: ["Мұндай атау жоқ. Жазылуын тексер.", "Такого имени нет. Проверь написание."],
  TypeError: ["Мәндердің типі сәйкес емес (мысалы, мәтін мен сан).", "Типы значений не подходят (например, текст и число)."],
  ValueError: ["Мән дұрыс емес (мысалы, мәтінді санға айналдыру мүмкін емес).", "Неподходящее значение (например, текст нельзя превратить в число)."],
  ZeroDivisionError: ["Нөлге бөлуге болмайды.", "На ноль делить нельзя."],
  IndexError: ["Мұндай нөмірлі элемент жоқ.", "Нет элемента с таким номером."],
  KeyError: ["Сөздікте мұндай кілт жоқ.", "В словаре нет такого ключа."],
  EOFError: ["input() үшін мән жетпеді. Мәндерді әр жолға біреуден жаз.", "Не хватило значения для input(). Пиши по одному на строке."],
  Timeout: ["Код тым ұзақ орындалды. Шексіз цикл жоқ па?", "Код выполнялся слишком долго. Нет ли бесконечного цикла?"],
};
function errorText([type, message, line]) {
  const hint =
    message === "output limit"
      ? t("Нәтиже тым ұзын. Шексіз цикл жоқ па?", "Вывод слишком длинный. Нет ли бесконечного цикла?")
      : HINTS[type]
        ? loc(HINTS[type])
        : "";
  return `<p class="error">${line ? t(line + "-жол. ", "Строка " + line + ". ") : ""}${hint}</p>${message ? `<pre class="trace">${esc(type + ": " + message)}</pre>` : ""}`;
}
const noPython = () =>
  `<p class="error">${t("Python жүктелмеді. Интернетті тексеріп, қайта бас.", "Python не загрузился. Проверь интернет и нажми ещё раз.")}</p>`;
const attr = (v) => esc(v).replaceAll('"', "&quot;");

/* ---------- Код жазу және жобалар ---------- */
const FREE_CODE = [
  "name = 'Пи'\nprint('Сәлем, ' + name)\n",
  "name = 'Пи'\nprint('Привет, ' + name)\n",
];
let slot = "free",
  stdin = "",
  codeResult = null;
const project = () => PROJECTS.find((p) => p.id === slot);
const source = () => state.code[slot] ?? loc(project()?.starter ?? FREE_CODE);
function editSource(value) {
  state.code[slot] = value;
  save();
}
const sectionDone = (s) => {
  const [, , from, to] = SECTIONS[s];
  return course.slice(from, to).every((_, k) => state.done.includes(from + k));
};
function openSlot(id) {
  const p = PROJECTS.find((x) => x.id === id);
  if (p && !sectionDone(p.section)) return;
  slot = id;
  stdin = p ? p.tests[0][0] : "";
  codeResult = null;
  go(2);
}
function resetSource() {
  delete state.code[slot];
  codeResult = null;
  save();
  render();
}
function insert(el, text) {
  el.setRangeText(text, el.selectionStart, el.selectionEnd, "end");
  editSource(el.value);
}
function indent() {
  const el = $(".editor");
  el.focus();
  insert(el, "    ");
}
function editorKey(e) {
  const el = e.target;
  if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
    e.preventDefault();
    runCode();
  } else if (e.key === "Tab" && !e.shiftKey) {
    e.preventDefault();
    insert(el, "    ");
  } else if (e.key === "Enter" && !e.isComposing) {
    e.preventDefault();
    const line = el.value.slice(0, el.selectionStart).split("\n").pop();
    insert(el, "\n" + line.match(/^ */)[0] + (/:\s*$/.test(line) ? "    " : ""));
  }
}
async function execute(job) {
  if (busy) return;
  const started = slot;
  const report = (view) => {
    if (slot !== started) return;
    codeResult = view;
    const el = $("#output");
    if (el) el.innerHTML = view();
  };
  const buttons = (off) =>
    document.querySelectorAll(".actions .primary").forEach((b) => (b.disabled = off));
  busy = true;
  buttons(true);
  report(() => `<p class="sub">${t("Python орындап жатыр… Бірінші рет жүктелуі ұзағырақ.", "Python выполняет… В первый раз загрузка дольше.")}</p>`);
  try {
    await job(report);
  } catch {
    report(noPython);
  }
  busy = false;
  buttons(false);
}
function runCode() {
  const code = source();
  return execute(async (report) => {
    const r = await python(code, stdin, true);
    report(
      () =>
        `<p class="sub">${t("Нәтиже", "Результат")}</p><pre>${esc(r.out) || t("(ештеңе шықпады)", "(ничего не выведено)")}</pre>${r.error ? errorText(r.error) : ""}`,
    );
  });
}
function checkProject() {
  const p = project(),
    code = source();
  const tidy = (v) => v.trim().split("\n").map((x) => x.trim()).join("\n");
  return execute(async (report) => {
    for (const [i, [input, expected]] of p.tests.entries()) {
      const r = await python(code, input);
      if (!r.error && tidy(r.out) === expected) continue;
      report(
        () =>
          `<p class="error">${t(i + 1 + "-тексеруден өтпеді", "Не пройдена проверка " + (i + 1))}</p><p class="sub">input</p><pre>${esc(input)}</pre><p class="sub">${t("Шығуы керек", "Должно быть")}</p><pre>${esc(expected)}</pre><p class="sub">${t("Шыққаны", "Получилось")}</p><pre>${esc(r.out) || "—"}</pre>${r.error ? errorText(r.error) : ""}`,
      );
      return;
    }
    const first = !state.projects.includes(p.id);
    if (first) {
      state.projects.push(p.id);
      state.xp += 30;
      save();
    }
    report(
      () =>
        `<p class="good">${t("Жоба дайын! Барлық тексеруден өтті.", "Проект готов! Все проверки пройдены.")}${first ? " +30 XP" : ""}</p>`,
    );
  });
}
function projectButtons(list) {
  return list
    .map((p) => {
      const open = sectionDone(p.section);
      return `<button class="option ${slot === p.id && tab === 2 ? "selected" : ""}" ${open ? "" : "disabled"} onclick="openSlot('${p.id}')">${ic(state.projects.includes(p.id) ? "check" : open ? "code" : "lock", 18)}${t("Жоба", "Проект")}: ${loc(p.title)}</button>`;
    })
    .join("");
}
function codeTab() {
  const p = project();
  return `<section class="card"><h2>${ic("code", 26)}${p ? loc(p.title) : t("Код жаз", "Пиши код")}</h2>
<p>${p ? loc(p.goal) : t("Python кодын теріп, іске қос. Ол үшін интернет керек.", "Набери код на Python и запусти. Для этого нужен интернет.")}</p>
<textarea class="editor" aria-label="Python" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" oninput="editSource(this.value)" onkeydown="editorKey(event)">${esc(source())}</textarea>
<div class="tools"><button class="token" onclick="indent()">⇥ ${t("Шегініс", "Отступ")}</button><button class="link" onclick="resetSource()">↺ ${t("Қайта бастау", "Сбросить")}</button>${p ? `<button class="link" onclick="openSlot('free')">${t("Еркін режим", "Свободный режим")}</button>` : ""}</div>
<label>${t("input() мәндері, әр жолға біреуден", "Значения для input(), по одному в строке")}<textarea class="stdin" spellcheck="false" autocapitalize="off" autocorrect="off" oninput="stdin=this.value">${esc(stdin)}</textarea></label>
<div class="actions">${primary(t("Іске қосу", "Запустить"), "runCode()", busy)}${p ? primary(t("Тексеру", "Проверить"), "checkProject()", busy) : ""}</div>
<div id="output" aria-live="polite">${codeResult ? codeResult() : ""}</div></section>
<section class="card"><h2>${t("Шағын жобалар", "Мини-проекты")}</h2><p>${t("Жоба бөлімнің 6 сабағы біткенде ашылады. Әрқайсысына +30 XP.", "Проект открывается после 6 уроков раздела. За каждый +30 XP.")}</p>${projectButtons(PROJECTS)}</section>`;
}
function sectionEnd(s) {
  const open = sectionDone(s);
  return `<div class="finale">${projectButtons(PROJECTS.filter((p) => p.section === s))}<button class="option" ${open ? "" : "disabled"} onclick="startExam(${s})">${ic(state.certs[s] ? "check" : open ? "flag" : "lock", 18)}${t("Бөлім емтиханы", "Экзамен раздела")}</button>${open ? "" : `<p class="sub">${t("6 сабақты аяқтаған соң ашылады", "Откроется после 6 уроков")}</p>`}</div>`;
}

/* ---------- Қатені тап ---------- */
let hunt = null;
function openBug(i) {
  hunt = { i, picked: false, text: "", message: null, solved: false, gain: false };
  info("bug");
}
function pickLine(n) {
  const task = BUGS[hunt.i];
  if (n === task.line) {
    hunt.picked = true;
    hunt.text = task.code[n];
    hunt.message = null;
  } else
    hunt.message = () =>
      `<p class="error">${t("Бұл жол дұрыс. Басқасын таңда.", "Эта строка верная. Выбери другую.")}</p>`;
  show();
}
async function checkBug() {
  const mine = hunt,
    task = BUGS[mine.i],
    norm = (v) => cleanCode(v).trimEnd();
  const solve = () => {
    mine.solved = true;
    if (!state.bugs.includes(mine.i)) {
      state.bugs.push(mine.i);
      state.xp += 5;
      mine.gain = true;
      save();
    }
  };
  const refresh = () => {
    if (hunt === mine && stage === "bug" && dlg.open) {
      render();
      show();
    }
  };
  if (mine.solved) return;
  if (norm(mine.text) === norm(task.fix)) {
    solve();
    return refresh();
  }
  if (busy) return;
  busy = true;
  mine.message = () => `<p class="sub">${t("Тексеріп жатырмын…", "Проверяю…")}</p>`;
  refresh();
  try {
    const r = await python(task.code.map((l, n) => (n === task.line ? mine.text : l)).join("\n"));
    if (!r.error && r.out.trim() === task.out) solve();
    else
      mine.message = () =>
        r.error
          ? errorText(r.error)
          : `<p class="error">${t("Әзірге нәтиже басқа:", "Пока результат другой:")}</p><pre>${esc(r.out) || "—"}</pre>`;
  } catch {
    mine.message = noPython;
  }
  busy = false;
  refresh();
}
function bugCard() {
  return `<section class="card"><h2>${t("Қатені тап", "Найди ошибку")}</h2><p>${t("Қате жолды тауып, түзет. Әр тапсырмаға +5 XP.", "Найди строку с ошибкой и исправь. За каждое задание +5 XP.")}</p>${BUGS.map(
    (_, i) => {
      const open = state.done.includes(i);
      return `<button class="option" ${open ? "" : "disabled"} onclick="openBug(${i})">${ic(state.bugs.includes(i) ? "check" : open ? "play" : "lock", 18)}${i + 1}. ${loc(course[i][0])}</button>`;
    },
  ).join("")}</section>`;
}

/* ---------- Емтихан және сертификат ---------- */
const EXAM_PASS = 8;
let exam = null,
  certSection = 0,
  certName = "",
  certCanvas = null,
  saver = null;
window.claude?.use?.("downloads").then((d) => (saver = d));
function startExam(s) {
  if (!sectionDone(s)) return;
  exam = {
    s,
    n: 0,
    right: 0,
    items: shuffle(EXAMS[s].map((q) => ({ q, order: shuffle(q[1].map((_, i) => i)) }))),
  };
  choice = -1;
  info("exam");
}
function nextExam() {
  if (choice === exam.items[exam.n].q[2]) exam.right++;
  exam.n++;
  choice = -1;
  if (exam.n < exam.items.length) return show();
  if (exam.right < EXAM_PASS) return info("failed");
  const old = state.certs[exam.s];
  if (!old) state.xp += 50;
  if (!old || exam.right >= old.score)
    state.certs[exam.s] = { date: new Date().toLocaleDateString("ru-RU"), score: exam.right };
  save();
  render();
  openCert(exam.s);
}
function openCert(s) {
  certSection = s;
  certCanvas = null;
  info("cert");
}
async function makeCert() {
  const name = certName.trim();
  if (!name) return $("dialog .name").focus();
  const result = state.certs[certSection],
    section = t(SECTIONS[certSection][0], SECTIONS[certSection][1]);
  const head = t("Бұл сертификат", "Настоящий сертификат подтверждает, что");
  const body = t(
    `«${section}» бөлімінің емтиханын сәтті тапсырғанын растайды`,
    `успешно сдал(а) экзамен раздела «${section}»`,
  );
  const score = `${t("Нәтиже", "Результат")}: ${result.score}/10  ·  ${result.date}`;
  await Promise.all(
    [700, 900].map((w) => document.fonts.load(`${w} 40px N`, name + head + body + score)),
  );
  const pi = new Image();
  pi.src =
    "data:image/svg+xml;charset=utf-8," +
    encodeURIComponent(piMarkup(undefined, 'width="300" height="336"'));
  await pi.decode();
  const canvas = document.createElement("canvas");
  canvas.width = 1400;
  canvas.height = 990;
  const g = canvas.getContext("2d");
  g.fillStyle = "#ffffff";
  g.fillRect(0, 0, 1400, 990);
  g.strokeStyle = "#7051ec";
  g.lineWidth = 18;
  g.strokeRect(36, 36, 1328, 918);
  g.lineWidth = 3;
  g.strokeRect(64, 64, 1272, 862);
  g.textAlign = "center";
  const write = (text, y, size, color, weight = 900) => {
    do g.font = `${weight} ${size}px N, Arial`;
    while (g.measureText(text).width > 1160 && (size -= 2) > 18);
    g.fillStyle = color;
    g.fillText(text, 700, y);
  };
  write("PyStep", 160, 56, "#7051ec");
  write("СЕРТИФИКАТ", 275, 92, "#212941");
  write(head, 355, 30, "#75819b", 700);
  write(name, 465, 76, "#212941");
  g.fillStyle = "#c5bbff";
  g.fillRect(300, 492, 800, 4);
  write(body, 560, 34, "#59577c", 700);
  write(score, 620, 28, "#75819b", 700);
  g.drawImage(pi, 580, 646, 240, 269);
  certCanvas = canvas;
  if (stage === "cert" && dlg.open) show();
}
function saveCert() {
  certCanvas.toBlob(async (blob) => {
    const filename = "PyStep-certificate.png";
    if (window.claude) {
      try {
        await saver.save({ filename, data: blob });
      } catch {}
      return;
    }
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }, "image/png");
}
function certificates() {
  return `<section class="card"><h2>${t("Емтихандар мен сертификаттар", "Экзамены и сертификаты")}</h2><p>${t("10 сұрақтың кемінде 8-іне дұрыс жауап бер.", "Нужно верно ответить минимум на 8 вопросов из 10.")}</p>${SECTIONS.map(
    ([kk, ru], s) =>
      state.certs[s]
        ? `<button class="option" onclick="openCert(${s})">${ic("star", 18)}${t("Сертификат", "Сертификат")}: ${t(kk, ru)} · ${state.certs[s].score}/10</button>`
        : `<button class="option" ${sectionDone(s) ? "" : "disabled"} onclick="startExam(${s})">${ic(sectionDone(s) ? "flag" : "lock", 18)}${t(kk, ru)}</button>`,
  ).join("")}</section>`;
}

/* ---------- Пидің киімдері ---------- */
const OUTFITS = [
  {
    id: "cap",
    place: "head",
    xp: 30,
    name: ["Кепка", "Кепка"],
    svg: '<g fill="#ff6b57" stroke="#a5332a" stroke-width="2.5" stroke-linejoin="round"><path d="M55 8Q76 6 83 15Q70 19 56 15Z"/><path d="M11 14Q12 -7 36 -6Q60 -6 62 14Q37 7 11 14Z"/><circle cx="36" cy="-6" r="2.5"/></g>',
  },
  {
    id: "glasses",
    place: "face",
    xp: 80,
    name: ["Көзілдірік", "Очки"],
    svg: '<g fill="#ffffff22" stroke="#4b32b8" stroke-width="3"><circle cx="20" cy="28" r="12"/><circle cx="51" cy="28" r="12"/><path fill="none" d="M32 26Q35.5 23 39 26M8 27L4 24M63 27L68 24"/></g>',
  },
  {
    id: "bow",
    place: "neck",
    xp: 150,
    name: ["Көбелек галстук", "Бабочка"],
    svg: '<g fill="#7051ec" stroke="#3d2a9e" stroke-width="2" stroke-linejoin="round"><path d="M39 62L25 55V70ZM39 62L53 55V70Z"/><circle cx="39" cy="62" r="4"/></g>',
  },
  {
    id: "phones",
    place: "head",
    xp: 250,
    name: ["Құлаққап", "Наушники"],
    svg: '<path d="M7 27Q6 -3 36 -3T66 27" fill="none" stroke="#35355e" stroke-width="4.5"/><g fill="#ffbf28" stroke="#35355e" stroke-width="2.5"><rect x="0" y="22" width="11" height="19" rx="5"/><rect x="61" y="22" width="11" height="19" rx="5"/></g>',
  },
  {
    id: "crown",
    place: "head",
    xp: 350,
    name: ["Тәж", "Корона"],
    svg: '<g fill="#ffcf40" stroke="#b47b00" stroke-width="2.5" stroke-linejoin="round"><path d="M19 9L16 -9L27 -1L36 -11L45 -1L56 -9L53 9Q36 4 19 9Z"/><circle cx="36" cy="1" r="2.5" fill="#ff516d"/></g>',
  },
];
const worn = () => OUTFITS.filter((o) => state.wear[o.place] === o.id && state.xp >= o.xp);
function piMarkup(items = worn(), extra = "") {
  const part = (neck) =>
    items.filter((o) => (o.place === "neck") === neck).map((o) => o.svg).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -12 100 112" ${extra}>${PI_BODY.replace("<!--head-->", () => part(false))}${part(true)}</svg>`;
}
function wear(id) {
  const item = OUTFITS.find((o) => o.id === id);
  if (state.xp < item.xp) return;
  state.wear[item.place] = state.wear[item.place] === id ? null : id;
  save();
  render();
}
function wardrobe() {
  return `<section class="card"><h2>${t("Пидің киімдері", "Гардероб Пи")}</h2><p>${t("XP жинаған сайын жаңа киім ашылады.", "Чем больше XP, тем больше вещей.")}</p>${piMarkup(undefined, 'class="preview" role="img" aria-label="Pi"')}<div class="outfits">${OUTFITS.map(
    (o) => {
      const open = state.xp >= o.xp,
        on = open && state.wear[o.place] === o.id;
      return `<button class="option ${on ? "selected" : ""}" aria-pressed="${on}" ${open ? "" : "disabled"} onclick="wear('${o.id}')">${ic(on ? "check" : open ? "star" : "lock", 18)}${loc(o.name)}<small>${o.xp} XP</small></button>`;
    },
  ).join("")}</div></section>`;
}

/* ---------- Терезелер ---------- */
const EXTRA = {
  bug() {
    const task = BUGS[hunt.i];
    return `<h2>${loc(course[hunt.i][0])}</h2><p>${t("Мына нәтиже шығуы керек:", "Должно вывестись:")}</p><pre>${esc(task.out)}</pre>
<p>${hunt.solved ? "" : hunt.picked ? t("Жолды түзет:", "Исправь строку:") : t("Қате жолды бас:", "Нажми на строку с ошибкой:")}</p><div class="listing">${task.code
      .map((line, n) =>
        hunt.picked && n === task.line
          ? `<input class="codeline" aria-label="${t("Түзетілетін жол", "Строка для исправления")}" spellcheck="false" autocapitalize="off" autocorrect="off" autocomplete="off" value="${attr(hunt.text)}" oninput="hunt.text=this.value" onkeydown="if(event.key==='Enter')checkBug()" ${hunt.solved ? "readonly" : ""}>`
          : `<button class="codeline" ${hunt.picked ? "disabled" : ""} onclick="pickLine(${n})">${esc(line)}</button>`,
      )
      .join("")}</div>${
      hunt.solved
        ? `<p class="good">${t("Дұрыс!", "Верно!")}${hunt.gain ? " +5 XP" : ""}</p>${primary(t("Жабу", "Закрыть"), "dlg.close()")}`
        : `${hunt.message ? hunt.message() : ""}${hunt.picked ? primary(t("Тексеру", "Проверить"), "checkBug()", busy) : ""}`
    }`;
  },
  exam() {
    const { q, order } = exam.items[exam.n];
    return `<h2>${t("Емтихан", "Экзамен")} · ${exam.n + 1}/${exam.items.length}</h2>${track(exam.n + 1, exam.items.length)}<p>${t("Экранға не шығады?", "Что появится на экране?")}</p><pre>${esc(q[0])}</pre>${order.map((i) => `<button class="option ${choice === i ? "selected" : ""}" onclick="choice=${i};show()">${esc(q[1][i])}</button>`).join("")}${primary(t("Келесі", "Далее"), "nextExam()", choice < 0)}`;
  },
  failed() {
    return `<h2>${t("Әзірге өтпедің", "Пока не сдан")}</h2><p>${t(`Дұрыс жауап: ${exam.right}/10. Өту үшін ${EXAM_PASS} керек. Сабақтарды қайталап, тағы көр.`, `Верных ответов: ${exam.right}/10. Нужно ${EXAM_PASS}. Повтори уроки и попробуй снова.`)}</p>${primary(t("Қайта тапсыру", "Сдать ещё раз"), `startExam(${exam.s})`)}`;
  },
  cert() {
    const result = state.certs[certSection];
    return `<h2>${ic("star", 30)}${t("Емтиханнан өттің!", "Экзамен сдан!")}</h2><p>${t(SECTIONS[certSection][0], SECTIONS[certSection][1])} · ${result.score}/10</p>
<label>${t("Сертификатқа жазылатын аты-жөнің", "Имя для сертификата")}<input class="name" maxlength="40" autocomplete="name" value="${attr(certName)}" oninput="certName=this.value"></label>${primary(t("Сертификат жасау", "Создать сертификат"), "makeCert()")}${
      certCanvas
        ? `<img class="cert" alt="${t("Сертификат", "Сертификат")}" src="${certCanvas.toDataURL("image/png")}">${!window.claude || saver ? primary(t("Суретті сақтау", "Сохранить картинку"), "saveCert()") : `<p>${t("Сақтау үшін суретті басып тұр.", "Чтобы сохранить, удерживай картинку.")}</p>`}`
        : ""
    }`;
  },
};
