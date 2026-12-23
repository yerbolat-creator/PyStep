// Қатені тап (сабақ ретімен): code — жолдар, line — қате жол (0-ден), fix — дұрыс жол, out — шығуы тиіс нәтиже
const BUGS = [
  { code: ["print('Hello')", "print('Python)", "print('Pi')"], line: 1, fix: "print('Python')", out: "Hello\nPython\nPi" },
  { code: ["score = 8", "bonus = 2", "print(scor + bonus)"], line: 2, fix: "print(score + bonus)", out: "10" },
  { code: ["a = 4", "b = 3", "print(a + b)"], line: 2, fix: "print(a * b)", out: "12" },
  { code: ["x = 5", "if x > 2", "    print('OK')"], line: 1, fix: "if x > 2:", out: "OK" },
  { code: ["total = 0", "for i in range(4):", "total += i", "print(total)"], line: 2, fix: "    total += i", out: "6" },
  { code: ["def double(x):", "    print(x * 2)", "y = double(4)", "print(y + 1)"], line: 1, fix: "    return x * 2", out: "9" },
  { code: ["a = [4, 7, 9]", "last = a[3]", "print(last)"], line: 1, fix: "last = a[2]", out: "9" },
  { code: ["age = 12", "text = 'Age: ' + age", "print(text)"], line: 1, fix: "text = 'Age: ' + str(age)", out: "Age: 12" },
  { code: ["n = 3", "while n > 0:", "    print(n)", "    n += 1"], line: 3, fix: "    n -= 1", out: "3\n2\n1" },
  { code: ["a = 7", "if a > 0 or a % 2 == 0:", "    print('even')", "else:", "    print('odd')"], line: 1, fix: "if a > 0 and a % 2 == 0:", out: "odd" },
  { code: ["cat = {'name': 'Tom', 'age': 2}", "cat['age'] = cat['age'] + 1", "print(cat[age])"], line: 2, fix: "print(cat['age'])", out: "3" },
  { code: ["a = '5'", "b = '3'", "print(a + b)"], line: 2, fix: "print(int(a) + int(b))", out: "8" },
];

// Шағын жобалар: tests — [input мәндері, шығуы тиіс нәтиже]
const PROJECTS = [
  {
    id: "calc",
    section: 0,
    title: ["Калькулятор", "Калькулятор"],
    goal: [
      "Екі сан мен амал белгісі (+, - немесе *) енгізіледі. Амалдың нәтижесін шығар.",
      "Вводятся два числа и знак действия (+, - или *). Выведи результат действия.",
    ],
    starter: [
      "a = int(input())\nop = input()\nb = int(input())\n\n# op \"+\" болса, қосындыны шығар\n",
      "a = int(input())\nop = input()\nb = int(input())\n\n# если op равно \"+\", выведи сумму\n",
    ],
    tests: [["7\n+\n5", "12"], ["9\n-\n4", "5"], ["6\n*\n3", "18"]],
  },
  {
    id: "guess",
    section: 1,
    title: ["«Санды тап» ойыны", "Игра «Угадай число»"],
    goal: [
      "Жасырын сан — 7. Ол табылғанша сан оқы. Енгізілген сан кіші болса UP, үлкен болса DOWN шығар. Тапқанда WIN шығарып, тоқта.",
      "Загадано число 7. Читай числа, пока его не угадают. Если число меньше, выведи UP, если больше — DOWN. Когда угадали, выведи WIN и остановись.",
    ],
    starter: [
      "secret = 7\n\n# Дұрыс сан табылғанша қайтала:\n# n = int(input())\n",
      "secret = 7\n\n# Повторяй, пока число не угадано:\n# n = int(input())\n",
    ],
    tests: [["3\n9\n7", "UP\nDOWN\nWIN"], ["7", "WIN"], ["1\n2\n10\n7", "UP\nUP\nDOWN\nWIN"]],
  },
  {
    id: "bot",
    section: 1,
    title: ["Сұрақ-жауап боты", "Бот «вопрос — ответ»"],
    goal: [
      "bye енгізілгенше сөз оқы. Сөз answers сөздігінде болса, жауабын шығар, болмаса ? шығар. bye келгенде Bye шығарып, тоқта.",
      "Читай слова, пока не введут bye. Если слово есть в словаре answers, выведи ответ, иначе выведи ?. На bye выведи Bye и остановись.",
    ],
    starter: [
      "answers = {\"hi\": \"Hello\", \"name\": \"Pi\", \"lang\": \"Python\"}\n\n# \"bye\" енгізілгенше сұрақ оқы\n",
      "answers = {\"hi\": \"Hello\", \"name\": \"Pi\", \"lang\": \"Python\"}\n\n# читай вопросы, пока не введут \"bye\"\n",
    ],
    tests: [["hi\nbye", "Hello\nBye"], ["name\nfood\nlang\nbye", "Pi\n?\nPython\nBye"]],
  },
];

// Бөлім емтихандары: [код, жауап нұсқалары, дұрыс жауап нөмірі]
const EXAMS = [
  [
    ["print('2 + 2')", ["4", "2 + 2", "22"], 1],
    ["a = 7\nb = a - 2\nprint(b)", ["5", "7", "a - 2"], 0],
    ["print(10 - 2 * 3)", ["24", "4", "16"], 1],
    ["x = 8\nif x < 5:\n    print('small')\nelse:\n    print('big')", ["small", "big", "8"], 1],
    ["for i in range(2, 5):\n    print(i)", ["2 → 3 → 4", "2 → 3 → 4 → 5", "0 → 1 → 2"], 0],
    ["def f(x):\n    return x + x\nprint(f(6))", ["66", "12", "36"], 1],
    ["n = 3\nn *= 4\nprint(n)", ["7", "12", "34"], 1],
    ["s = 0\nfor i in range(1, 5):\n    s += i\nprint(s)", ["10", "15", "4"], 0],
    ["def g(a, b=3):\n    return a * b\nprint(g(2))", ["2", "6", "5"], 1],
    ["x = 4\nif x % 2 == 0:\n    x += 1\nif x > 4:\n    print(x)", ["4", "5", "6"], 1],
  ],
  [
    ["a = [1, 2, 3]\nprint(len(a) + a[1])", ["5", "4", "6"], 0],
    ["s = 'code'\nprint(s[3] + s[0])", ["ec", "ce", "code"], 0],
    ["n = 1\nwhile n < 20:\n    n *= 3\nprint(n)", ["9", "27", "20"], 1],
    ["x = 6\nprint(x > 3 and not x == 6)", ["True", "False", "6"], 1],
    ["d = {'a': 2, 'b': 5}\nprint(d['a'] * d['b'])", ["7", "10", "25"], 1],
    ["print(int('4') + int('5'))", ["45", "9", "4 + 5"], 1],
    ["a = [9, 1]\na.append(5)\nprint(a[2])", ["1", "5", "3"], 1],
    ["w = 'ha'\nprint(w * 2 + '!')", ["haha!", "ha2!", "ha ha!"], 0],
    ["i = 5\nwhile i > 0:\n    i -= 2\nprint(i)", ["1", "0", "-1"], 2],
    ["d = {'x': 1}\nd['x'] = 4\nprint(len(d), d['x'])", ["1 4", "2 4", "1 1"], 0],
  ],
];
