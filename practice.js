// Жаттығу сұрақтары: [код, жауап нұсқалары, дұрыс жауап нөмірі]
const practice = [
 [
  [
   "print('Py' + 'thon')",
   [
    "Python",
    "Py thon",
    "Py+thon"
   ],
   0
  ],
  [
   "print('5')",
   [
    "'5'",
    "5",
    "print"
   ],
   1
  ],
  [
   "print(1)\nprint(2)",
   [
    "12",
    "1 → 2",
    "3"
   ],
   1
  ]
 ],
 [
  [
   "a = 4\nb = a\na = 9\nprint(b)",
   [
    "4",
    "9",
    "13"
   ],
   0
  ],
  [
   "x = 10\nx -= 3\nprint(x)",
   [
    "10",
    "13",
    "7"
   ],
   2
  ],
  [
   "n = 2\nn = n + n\nprint(n)",
   [
    "22",
    "4",
    "2"
   ],
   1
  ]
 ],
 [
  [
   "print((2 + 3) * 4)",
   [
    "14",
    "20",
    "24"
   ],
   1
  ],
  [
   "print(7 // 2)",
   [
    "3",
    "3.5",
    "1"
   ],
   0
  ],
  [
   "print(2 ** 3)",
   [
    "6",
    "9",
    "8"
   ],
   2
  ]
 ],
 [
  [
   "x = 1\nif x > 5:\n    print('A')\nelse:\n    print('B')",
   [
    "A",
    "B",
    "1"
   ],
   1
  ],
  [
   "x = 5\nif x >= 5:\n    print('Yes')",
   [
    "Yes",
    "No",
    "5"
   ],
   0
  ],
  [
   "x = 3\nif x > 5:\n    print(1)\nelif x > 2:\n    print(2)\nelse:\n    print(3)",
   [
    "1",
    "2",
    "3"
   ],
   1
  ]
 ],
 [
  [
   "for i in range(1, 4):\n    print(i)",
   [
    "0 → 1 → 2",
    "1 → 2 → 3",
    "1 → 2 → 3 → 4"
   ],
   1
  ],
  [
   "s = 0\nfor i in range(4):\n    s += i\nprint(s)",
   [
    "4",
    "6",
    "10"
   ],
   1
  ],
  [
   "for c in 'ok':\n    print(c)",
   [
    "ok",
    "o → k",
    "k → o"
   ],
   1
  ]
 ],
 [
  [
   "def f():\n    print('Hi')\nf()\nf()",
   [
    "Hi",
    "Hi → Hi",
    "f"
   ],
   1
  ],
  [
   "def s(a, b):\n    return a - b\nprint(s(10, 4))",
   [
    "6",
    "14",
    "-6"
   ],
   0
  ],
  [
   "def d(x=2):\n    return x * 2\nprint(d())",
   [
    "2",
    "0",
    "4"
   ],
   2
  ]
 ],
 [
  [
   "a = [5, 8, 2]\nprint(a[2])",
   [
    "8",
    "2",
    "5"
   ],
   1
  ],
  [
   "a = [1, 2, 3]\nprint(sum(a))",
   [
    "6",
    "3",
    "123"
   ],
   0
  ],
  [
   "a = [3, 1]\na.sort()\nprint(a)",
   [
    "[3, 1]",
    "[1, 3]",
    "13"
   ],
   1
  ]
 ],
 [
  [
   "s = 'python'\nprint(s[0])",
   [
    "p",
    "y",
    "n"
   ],
   0
  ],
  [
   "s = 'abc'\nprint(s.upper())",
   [
    "abc",
    "Abc",
    "ABC"
   ],
   2
  ],
  [
   "print(len('a b'))",
   [
    "2",
    "3",
    "4"
   ],
   1
  ]
 ],
 [
  [
   "i = 0\nwhile i < 3:\n    i += 1\nprint(i)",
   [
    "2",
    "3",
    "4"
   ],
   1
  ],
  [
   "n = 5\nwhile n > 2:\n    n -= 2\nprint(n)",
   [
    "1",
    "3",
    "2"
   ],
   0
  ],
  [
   "k = 0\nwhile True:\n    k += 1\n    if k == 4:\n        break\nprint(k)",
   [
    "3",
    "5",
    "4"
   ],
   2
  ]
 ],
 [
  [
   "print(not 5 > 3)",
   [
    "True",
    "False",
    "5"
   ],
   1
  ],
  [
   "print(4 == 4 and 2 > 1)",
   [
    "True",
    "False",
    "4"
   ],
   0
  ],
  [
   "print(1 > 2 or 3 != 3)",
   [
    "True",
    "False",
    "3"
   ],
   1
  ]
 ],
 [
  [
   "d = {'a': 1, 'b': 2}\nprint(d['b'])",
   [
    "1",
    "b",
    "2"
   ],
   2
  ],
  [
   "d = {'a': 1}\nprint('a' in d)",
   [
    "True",
    "False",
    "1"
   ],
   0
  ],
  [
   "d = {}\nd['k'] = 3\nprint(len(d))",
   [
    "0",
    "1",
    "3"
   ],
   1
  ]
 ],
 [
  [
   "print(int('8') * 2)",
   [
    "88",
    "16",
    "10"
   ],
   1
  ],
  [
   "print(str(4) + str(1))",
   [
    "5",
    "41",
    "14"
   ],
   1
  ],
  [
   "print(float('3'))",
   [
    "3",
    "3.0",
    "'3'"
   ],
   1
  ]
 ]
];
