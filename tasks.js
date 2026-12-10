/*
  КТ 2 «Полиморфизм и классы». Три задания в одном файле.

  Правила:
  - Код пишите ТОЛЬКО на месте «// ваш код здесь» и внутри пустых шаблонов `...`.
  - Проверка: node tasks.js — все строки должны стать ✅.
  - Служебный блок внизу файла НЕ ТРОГАТЬ.

  Формулировки строк не важны: проверки смотрят на суть (данные на месте,
  ошибка нужного типа), а не на запятые, пробелы и написание слов.
 */
'use strict';

// ===================== ЗАДАНИЕ 1 =====================
// СЕРВИС УВЕДОМЛЕНИЙ. buildMessage(type, data) собирает текст сообщения:
// находит в словаре builders шаблон по типу и вызывает его с data.
// Шаблон — функция, получающая data с полями to (кому) и text (текст)
// и возвращающая строку. Пример:
//   buildMessage('email', { to: 'Аня', text: 'Привет' }) → 'Письмо для Аня: Привет'
//   (текст любой, главное — data.to и data.text внутри)
//
// Написать:
//   1. Шаблон sms в словаре ниже (email дан как пример).
//   2. registerBuilder(type, fn) — положить fn в словарь под ключом type.
//   3. buildMessage(type, data) — вызвать шаблон с data и вернуть текст;
//      если типа нет (проверка Object.hasOwn) — бросить Error.
// if/switch не писать — только словарь.

const builders = {
  email: (data) => `Письмо для ${data.to}: ${data.text}`,   // ← пример с data.to и data.text
  sms: (data) => `SMS для ${data.to}: ${data.text}`,
};

function registerBuilder(type, fn) {
  Object.defineProperty(builders, type, {
    value: fn,
    writable: true,
    enumerable: true,
    configurable: true,
  });
}

function buildMessage(type, data) {
  const builder = Object.hasOwn(builders, type) ? builders[type] : () => {
    throw new Error(`Неизвестный тип сообщения: ${String(type)}`);
  };
  return builder(data);
}


// ===================== ЗАДАНИЕ 2 =====================
// ЧАСТЬ 1. totalAmount(payments) — считает общую сумму платежей.
//   Платёж — любой объект с методом amount(); amount() возвращает
//   сумму этого платежа числом. Класс платежа не проверяем —
//   важен только метод amount().
//     Пример: totalAmount([{ amount: () => 100 }, { amount: () => 250 }]) → 350
//             totalAmount([]) → 0
//   Написать: циклом сложить amount() всех платежей в sum (sum уже создана,
//   в конце вернуть sum).
//
// ЧАСТЬ 2. NotificationService — отправляет уведомления через способ
// доставки, который дают снаружи. Способ доставки (transport) — объект
// с методом send(text): принимает текст и возвращает результат.
//     Пример: new NotificationService({ send: (t) => `отправлено: ${t}` })
//               .notify('Привет') → 'отправлено: Привет'
//   Написать: конструктор — сохранить transport в this.transport;
//   метод notify(text) — вернуть результат this.transport.send(text).

function totalAmount(payments) {
  let sum = 0;
  for (const payment of payments) {
    sum += payment.amount();
  }
  return sum;
}

class NotificationService {
  constructor(transport) {
    this.transport = transport;
  }

  notify(text) {
    return this.transport.send(text);
  }
}


// ===================== ЗАДАНИЕ 3 =====================
// ЧАСТЬ 1. ЧАТ СО СТИКЕРАМИ. Chat умеет send(): он вызывает
//   this.createSticker() и возвращает 'Стикер: 🐱'. Какой стикер
//   создать — решает наследник. Написать createSticker():
//   в CatChat → return new CatSticker(), в DogChat → return new DogSticker().
//
// ЧАСТЬ 2. ЖУРНАЛ ЛОГОВ. Logger пишет все сообщения в один список
// и существует в одном экземпляре. Написать методы:
//   - getInstance() — создать new Logger() в первый раз, дальше возвращать тот же;
//   - log(message) — дописать message в #logs;
//   - getLogs() — вернуть копию массива #logs ([...this.#logs]).
//
// ЧАСТЬ 3. СВОИ ОШИБКИ. parseScore(value) проверяет оценку: число от
// 0 до 100 → вернуть его, иначе бросить new ValidationError('score', <любой текст>).
//   Классы: AppError extends Error (в конструкторе super(message), this.name = 'AppError');
//   ValidationError extends AppError (то же + this.field = field, name = 'ValidationError').
//   runSafely(fn): try → вернуть { ok: true, value: fn() }; если поймали
//   ValidationError → вернуть { ok: false, field: e.field, message: e.message };
//   другие ошибки не ловим (throw e). Тип проверять через instanceof.

class CatSticker {
  // ДАНО. Не менять.
  draw() {
    return '🐱';
  }
}

class DogSticker {
  // ДАНО. Не менять.
  draw() {
    return '🐶';
  }
}

class Chat {
  // ДАНО. Не менять.
  send() {
    const sticker = this.createSticker();
    return `Стикер: ${sticker.draw()}`;
  }
}

class CatChat extends Chat {
  createSticker() {
    return new CatSticker();
  }
}

class DogChat extends Chat {
  createSticker() {
    return new DogSticker();
  }
}

class Logger {
  static #instance = null;
  #logs = [];

  static getInstance() {
    return Logger.#instance ??= new Logger();
  }

  log(message) {
    this.#logs.push(message);
  }

  getLogs() {
    return [...this.#logs];
  }
}

class AppError extends Error {
  constructor(message) {
    super(message);
    this.name = 'AppError';
  }
}

class ValidationError extends AppError {
  constructor(field, message) {
    super(message);
    this.name = 'ValidationError';
    this.field = field;
  }
}

function parseScore(value) {
  if (!Number.isFinite(value) || value < 0 || value > 100) {
    throw new ValidationError('score', 'Оценка должна быть числом от 0 до 100');
  }
  return value;
}

function runSafely(fn) {
  try {
    return { ok: true, value: fn() };
  } catch (error) {
    if (error instanceof ValidationError) {
      return { ok: false, field: error.field, message: error.message };
    }
    throw error;
  }
}


// ======================================================================
// ===== Служебный блок: нормализация, проверки и итог. НЕ МЕНЯТЬ. =====
// ======================================================================

const norm = (s) => String(s).toLowerCase().replace(/[.,!?;:«»"'()]/g, ' ').replace(/\s+/g, ' ').trim();
const has = (text, part) => norm(text).includes(norm(part));
const show = (v) => JSON.stringify(v, (k, x) => (x === undefined ? 'undefined' : x));

let failed = 0;

function check(title, fn, expected) {
  let actual;
  try {
    actual = fn();
  } catch (e) {
    actual = `ошибка: ${e.message}`;
  }
  if (show(actual) === show(expected)) {
    console.log(`✅ ${title}`);
  } else {
    failed += 1;
    console.log(`❌ ${title}`);
    console.log(`     ждали:    ${show(expected)}`);
    console.log(`     получили: ${show(actual)}`);
  }
}

// ---------- Проверки задания 1 ----------

check(
  '1. email: в ответе есть и адресат, и текст (формулировка любая)',
  () => {
    const text = buildMessage('email', { to: 'Аня', text: 'Привет' });
    return [typeof text === 'string', has(text, 'Аня'), has(text, 'Привет'), !has(text, 'undefined')];
  },
  [true, true, true, true],
);

check(
  '1. sms: в ответе есть и адресат, и текст',
  () => {
    const text = buildMessage('sms', { to: 'Борис', text: 'Ок' });
    return [typeof text === 'string', has(text, 'Борис'), has(text, 'Ок')];
  },
  [true, true, true],
);

check(
  '1. неизвестный тип бросает ошибку (текст ошибки любой)',
  () => {
    try {
      buildMessage('fax', { to: 'Аня', text: 'Привет' });
      return 'не бросила ошибку';
    } catch (e) {
      return e instanceof Error;
    }
  },
  true,
);

check(
  '1. новый тип добавляется через registerBuilder',
  () => {
    registerBuilder('push', (data) => `Push: ${data.text}`);
    return has(buildMessage('push', { text: 'Новость' }), 'Новость');
  },
  true,
);

check(
  '1. buildMessage возвращает именно то, что вернула функция словаря',
  () => {
    registerBuilder('marker-x', () => 'marker-42');
    return buildMessage('marker-x');
  },
  'marker-42',
);

// ---------- Проверки задания 2 ----------

check(
  '2. totalAmount складывает любые объекты с amount()',
  () => totalAmount([{ amount: () => 100 }, { amount: () => 250 }]),
  350,
);

check(
  '2. totalAmount принимает и классы, и объекты',
  () => {
    class Card {
      constructor(value) {
        this.value = value;
      }

      amount() {
        return this.value;
      }
    }

    return totalAmount([new Card(60), { amount: () => 40 }]);
  },
  100,
);

check(
  '2. totalAmount пустого списка — 0',
  () => totalAmount([]),
  0,
);

check(
  '2. notify возвращает то, что вернул send',
  () => {
    const service = new NotificationService({ send: (text) => `SMS: ${text}` });
    return service.notify('Код 1234');
  },
  'SMS: Код 1234',
);

check(
  '2. transport можно заменить, класс сервиса не меняется',
  () => {
    const service = new NotificationService({ send: (text) => `Email: ${text}` });
    return service.notify('Отчёт');
  },
  'Email: Отчёт',
);

check(
  '2. transport пришёл снаружи и сохранён',
  () => {
    const sender = { send: (text) => text };
    const service = new NotificationService(sender);
    return service.transport === sender;
  },
  true,
);

// ---------- Проверки задания 3 ----------

check(
  '3. CatChat отправляет кошачий стикер',
  () => new CatChat().send(),
  'Стикер: 🐱',
);

check(
  '3. DogChat отправляет собачий стикер',
  () => new DogChat().send(),
  'Стикер: 🐶',
);

check(
  '3. send написан только в Chat, наследники его не трогают',
  () => Object.hasOwn(DogChat.prototype, 'send'),
  false,
);

check(
  '3. Logger — один и тот же объект',
  () => {
    const a = Logger.getInstance();
    return a !== null && a !== undefined && a === Logger.getInstance();
  },
  true,
);

check(
  '3. getLogs возвращает копию, а не сам массив',
  () => {
    const live = Logger.getInstance();
    const copy = live.getLogs();
    copy.push('чужая запись');
    return live.getLogs().includes('чужая запись');
  },
  false,
);

check(
  '3. log дописывает в общий журнал',
  () => {
    const live = Logger.getInstance();
    const before = live.getLogs().length;
    live.log('Проверка-лога');
    return live.getLogs().slice(before);
  },
  ['Проверка-лога'],
);

check(
  '3. ValidationError — это и ValidationError, и AppError, и Error',
  () => {
    const e = new ValidationError('score', 'тест');
    return [e instanceof ValidationError, e instanceof AppError, e instanceof Error];
  },
  [true, true, true],
);

check(
  '3. у ValidationError заполнены field и name',
  () => {
    const e = new ValidationError('score', 'тест');
    return [e.field, e.name];
  },
  ['score', 'ValidationError'],
);

check(
  '3. parseScore возвращает число',
  () => [parseScore(75), parseScore(0), parseScore(100)],
  [75, 0, 100],
);

check(
  '3. parseScore(150) бросает ValidationError с полем score',
  () => {
    try {
      parseScore(150);
      return 'не бросила ошибку';
    } catch (e) {
      return [e instanceof ValidationError, e.field, typeof e.message === 'string' && e.message.length > 0];
    }
  },
  [true, 'score', true],
);

check(
  '3. parseScore не принимает строку',
  () => {
    try {
      parseScore('75');
      return 'не бросила ошибку';
    } catch (e) {
      return e instanceof ValidationError;
    }
  },
  true,
);

check(
  '3. runSafely: успех',
  () => runSafely(() => 42),
  { ok: true, value: 42 },
);

check(
  '3. runSafely: ValidationError → { ok: false, field, message }',
  () => {
    const r = runSafely(() => parseScore(200));
    return [r.ok, r.field, typeof r.message === 'string' && r.message.length > 0];
  },
  [false, 'score', true],
);

check(
  '3. runSafely не глотает чужие ошибки',
  () => {
    try {
      runSafely(() => {
        throw new TypeError('boom');
      });
      return 'не бросила дальше';
    } catch (e) {
      return e instanceof TypeError;
    }
  },
  true,
);

// ===== Итог — не меняйте =====
if (failed > 0) {
  console.log(`\nЕсть нерешённые проверки ❌ (${failed})`);
  process.exit(1);
}
console.log('\nВсе задания решены ✅');
