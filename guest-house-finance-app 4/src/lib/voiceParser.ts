import { TransactionType, PaymentMethod, VoiceParsedResult } from "@/types";
import { INCOME_CATEGORIES, EXPENSE_CATEGORIES, DEFAULT_ROOMS } from "./constants";

// Dictionary for Russian number words
const NUMBER_WORDS: Record<string, number> = {
  ноль: 0,
  один: 1,
  одна: 1,
  одну: 1,
  два: 2,
  две: 2,
  три: 3,
  четыре: 4,
  пять: 5,
  шесть: 6,
  семь: 7,
  восемь: 8,
  девять: 9,
  десять: 10,
  одиннадцать: 11,
  двенадцать: 12,
  тринадцать: 13,
  четырнадцать: 14,
  пятнадцать: 15,
  шестнадцать: 16,
  семнадцать: 17,
  восемнадцать: 18,
  девятнадцать: 19,
  двадцать: 20,
  тридцать: 30,
  сорок: 40,
  пятьдесят: 50,
  шестьдесят: 60,
  семьдесят: 70,
  восемьдесят: 80,
  девяносто: 90,
  сто: 100,
  двести: 200,
  триста: 300,
  четыреста: 400,
  пятьсот: 500,
  шестьсот: 600,
  семьсот: 700,
  восемьсот: 800,
  девятьсот: 900,
  тысяча: 1000,
  тысячи: 1000,
  тысяч: 1000,
  тыс: 1000,
  полторы: 1500,
  полтора: 1500,
  миллион: 1000000,
  миллиона: 1000000,
  миллионов: 1000000,
  рубль: 0,
  рубля: 0,
  рублей: 0,
  руб: 0,
  р: 0,
};

/**
 * Extracts numeric amount from text, either pure digits or spoken words.
 */
export function extractAmount(text: string): number | null {
  const clean = text.toLowerCase().replace(/[,]/g, ".");

  // Check for direct digits like "15000", "15 000", "2500.50", "4,500"
  const digitRegex = /(\d+[\s\d]*([.]\d+)?)\s*(руб|₽|rur)?/gi;
  let match;
  let bestDirectNum: number | null = null;
  while ((match = digitRegex.exec(clean)) !== null) {
    const rawVal = match[1].replace(/\s+/g, "");
    const val = parseFloat(rawVal);
    if (!isNaN(val) && val > 0) {
      bestDirectNum = val;
    }
  }

  // Parse spoken numbers
  const tokens = clean.split(/[\s,.-]+/).filter(Boolean);
  let totalFromWords = 0;
  let currentGroup = 0;
  let hasNumberWords = false;

  for (let i = 0; i < tokens.length; i++) {
    const word = tokens[i];

    if (word === "полторы" || word === "полтора") {
      // Check if next word is thousand
      const nextWord = tokens[i + 1];
      if (nextWord && (nextWord.startsWith("тыс") || nextWord === "тысячи" || nextWord === "тысяч")) {
        currentGroup += 1500;
        i++; // skip 'тысячи'
      } else {
        currentGroup += 1.5;
      }
      hasNumberWords = true;
      continue;
    }

    if (NUMBER_WORDS[word] !== undefined) {
      hasNumberWords = true;
      const num = NUMBER_WORDS[word];
      if (num === 1000) {
        if (currentGroup === 0) currentGroup = 1;
        totalFromWords += currentGroup * 1000;
        currentGroup = 0;
      } else if (num === 1000000) {
        if (currentGroup === 0) currentGroup = 1;
        totalFromWords += currentGroup * 1000000;
        currentGroup = 0;
      } else if (num > 0) {
        currentGroup += num;
      }
    }
  }
  totalFromWords += currentGroup;

  if (bestDirectNum !== null && bestDirectNum > 0) {
    return bestDirectNum;
  }

  if (hasNumberWords && totalFromWords > 0) {
    return totalFromWords;
  }

  return null;
}

/**
 * Intelligent parser for Russian voice input
 */
export function parseVoiceInput(spokenText: string): VoiceParsedResult {
  const text = spokenText.toLowerCase().trim();
  const today = new Date().toISOString().split("T")[0];

  // 1. Determine Type (income or expense)
  let type: TransactionType = "income"; // default
  let confidence = 0.5;

  const expenseKeywords = [
    "расход",
    "потратили",
    "потратил",
    "потрачено",
    "купили",
    "купил",
    "купила",
    "затраты",
    "заплатили за",
    "оплатил за",
    "коммуналка",
    "зарплата",
    "аванс",
    "списание",
    "ремонт",
    "бытовая химия",
    "налоги",
    "уборка",
    "чек",
  ];

  const incomeKeywords = [
    "доход",
    "выручка",
    "получили",
    "получил",
    "заработали",
    "оплата за номер",
    "оплата проживания",
    "оплатили",
    "заплатили",
    "внес",
    "внесли",
    "предоплата",
    "бронь",
    "заселение",
    "сдали",
    "баня",
    "сауна",
    "клиент",
    "гости",
  ];

  let expenseScore = 0;
  for (const kw of expenseKeywords) {
    if (text.includes(kw)) expenseScore += 2;
  }

  let incomeScore = 0;
  for (const kw of incomeKeywords) {
    if (text.includes(kw)) incomeScore += 2;
  }

  if (expenseScore > incomeScore) {
    type = "expense";
    confidence += 0.2;
  } else if (incomeScore > expenseScore) {
    type = "income";
    confidence += 0.2;
  }

  // 2. Amount
  const amount = extractAmount(text);
  if (amount) confidence += 0.2;

  // 3. Category Detection
  let detectedCategory = type === "income" ? "Проживание (аренда)" : "Прочие расходы";

  if (type === "income") {
    if (text.includes("бан") || text.includes("саун") || text.includes("веник") || text.includes("парилк")) {
      detectedCategory = "Баня и сауна";
    } else if (text.includes("завтрак") || text.includes("обед") || text.includes("ужин") || text.includes("питан") || text.includes("кофе") || text.includes("еда")) {
      detectedCategory = "Питание и завтраки";
    } else if (text.includes("трансфер") || text.includes("такси") || text.includes("аэропорт") || text.includes("вокзал") || text.includes("встреч")) {
      detectedCategory = "Трансфер";
    } else if (text.includes("мангал") || text.includes("инвентар") || text.includes("сап") || text.includes("sup") || text.includes("аренд")) {
      detectedCategory = "Аренда мангала / инвентаря";
    } else if (text.includes("экскурси") || text.includes("джип") || text.includes("тур") || text.includes("гид")) {
      detectedCategory = "Экскурсии и досуг";
    } else if (text.includes("прачечн") || text.includes("стирк")) {
      detectedCategory = "Прачечная";
    } else {
      detectedCategory = "Проживание (аренда)";
    }
  } else {
    // Expense
    if (
      text.includes("коммуналк") ||
      text.includes("свет") ||
      text.includes("электричеств") ||
      text.includes("вод") ||
      text.includes("газ") ||
      text.includes("отоплен") ||
      text.includes("мусор") ||
      text.includes("септик")
    ) {
      detectedCategory = "Коммунальные услуги (свет, вода, газ)";
    } else if (text.includes("зарплат") || text.includes("аванс") || text.includes("персонал") || text.includes("горничн") || text.includes("администратор") || text.includes("мастер")) {
      detectedCategory = "Персонал и зарплаты";
    } else if (text.includes("порошок") || text.includes("клининг") || text.includes("хим") || text.includes("моюще") || text.includes("мыл") || text.includes("уборк")) {
      detectedCategory = "Клининг и бытовая химия";
    } else if (text.includes("продукт") || text.includes("завтрак") || text.includes("магазин") || text.includes("молок") || text.includes("яйц") || text.includes("хлеб") || text.includes("кофе")) {
      detectedCategory = "Закупка продуктов и завтраки";
    } else if (text.includes("бель") || text.includes("полотенц") || text.includes("простын") || text.includes("подушк") || text.includes("текстил")) {
      detectedCategory = "Постельное белье и текстиль";
    } else if (text.includes("ремонт") || text.includes("сантехник") || text.includes("кран") || text.includes("замок") || text.includes("починк") || text.includes("ламп") || text.includes("мебел")) {
      detectedCategory = "Ремонт и обслуживание сантехники/мебели";
    } else if (text.includes("авито") || text.includes("островок") || text.includes("суточно") || text.includes("яндекс") || text.includes("реклам") || text.includes("комисси")) {
      detectedCategory = "Реклама и комиссии (Авито, Островок)";
    } else if (text.includes("налог") || text.includes("эквайринг") || text.includes("терминал") || text.includes("усн")) {
      detectedCategory = "Налоги и банковский эквайринг";
    } else if (text.includes("интернет") || text.includes("связь") || text.includes("вайфай") || text.includes("wifi")) {
      detectedCategory = "Интернет и связь";
    } else if (text.includes("участок") || text.includes("хозтовар") || text.includes("дров") || text.includes("дрова") || text.includes("трава") || text.includes("газон")) {
      detectedCategory = "Хозтовары и участок";
    }
  }

  // 4. Room Detection
  let detectedRoom = "Общий / Вне номеров";
  if (text.includes("люкс") || text.includes("номер 4") || text.includes("четверт")) {
    detectedRoom = "Номер 4 (Люкс с террасой)";
  } else if (text.includes("семейн") || text.includes("номер 3") || text.includes("трети")) {
    detectedRoom = "Номер 3 (Семейный 4-местный)";
  } else if (text.includes("номер 2") || text.includes("второ")) {
    detectedRoom = "Номер 2 (Стандарт 2-местный)";
  } else if (text.includes("номер 1") || text.includes("первы")) {
    detectedRoom = "Номер 1 (Стандарт)";
  } else if (text.includes("шале") || text.includes("домик") || text.includes("коттедж")) {
    detectedRoom = "Домик-шале у леса";
  } else if (text.includes("бан") || text.includes("саун")) {
    detectedRoom = "Гостевая Баня";
  }

  // 5. Payment Method Detection
  let paymentMethod: PaymentMethod = "cash";
  if (text.includes("перевод") || text.includes("сбп") || text.includes("тинькофф") || text.includes("сбер") || text.includes("на карту")) {
    paymentMethod = "transfer";
  } else if (text.includes("карт") || text.includes("терминал") || text.includes("эквайринг") || text.includes("по карте")) {
    paymentMethod = "card";
  } else if (text.includes("безнал") || text.includes("счет") || text.includes("юрлицо") || text.includes("расчетн")) {
    paymentMethod = "account";
  } else if (text.includes("нал") || text.includes("наличк") || text.includes("наличными")) {
    paymentMethod = "cash";
  }

  // 6. Note cleaning
  const note = spokenText.charAt(0).toUpperCase() + spokenText.slice(1);

  return {
    rawText: spokenText,
    type,
    amount: amount || null,
    category: detectedCategory,
    room: detectedRoom,
    paymentMethod,
    date: today,
    note,
    confidence: Math.min(confidence, 1),
  };
}
