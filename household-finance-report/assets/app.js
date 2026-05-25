const householdData = {
  monthLabel: "אפריל 2026",
  budgetTarget: 22500,
  summary: {
    income: 28450,
    expenses: 21380,
    fixedExpenses: 11840,
    variableExpenses: 9540,
    savingsTarget: 4500
  },
  categories: [
    { name: "דיור וחשבונות", spent: 7620, budget: 7800, share: "36%" },
    { name: "סופר ומזון", spent: 4380, budget: 3500, share: "20%" },
    { name: "תחבורה ורכב", spent: 2140, budget: 2300, share: "10%" },
    { name: "ילדים וחינוך", spent: 2560, budget: 2800, share: "12%" },
    { name: "פנאי ומסעדות", spent: 2780, budget: 1800, share: "13%" },
    { name: "בריאות וטיפוח", spent: 1040, budget: 1300, share: "5%" },
    { name: "מנויים ותקשורת", spent: 860, budget: 900, share: "4%" }
  ],
  transactions: [
    {
      date: "03.04",
      description: "משכורת",
      account: "בנק הפועלים",
      category: "הכנסה",
      amount: 22500,
      type: "income",
      status: "נקלט"
    },
    {
      date: "04.04",
      description: "קניות שבועיות - שופרסל",
      account: "ויזה",
      category: "סופר ומזון",
      amount: -824,
      type: "expense",
      status: "נבדק"
    },
    {
      date: "05.04",
      description: "גני ילדים",
      account: "הוראת קבע",
      category: "ילדים וחינוך",
      amount: -2100,
      type: "expense",
      status: "קבוע"
    },
    {
      date: "07.04",
      description: "מסעדה משפחתית",
      account: "מאסטרקארד",
      category: "פנאי ומסעדות",
      amount: -465,
      type: "expense",
      status: "חריג"
    },
    {
      date: "09.04",
      description: "חשמל",
      account: "בנק לאומי",
      category: "דיור וחשבונות",
      amount: -690,
      type: "expense",
      status: "קבוע"
    },
    {
      date: "11.04",
      description: "זיכוי החזר מס",
      account: "בנק הפועלים",
      category: "הכנסה נוספת",
      amount: 1850,
      type: "income",
      status: "חדש"
    },
    {
      date: "12.04",
      description: "חיוב לא מזוהה - PAY*7781",
      account: "ויזה",
      category: "לבדיקה",
      amount: -312,
      type: "expense",
      status: "דורש בירור"
    }
  ],
  flags: [
    {
      title: "חיוב לא מזוהה בכרטיס",
      detail: "PAY*7781 בסך 312 ש\"ח. מומלץ לבדוק אם זה מנוי, רכישה כפולה או חיוב זמני.",
      severity: "danger"
    },
    {
      title: "קטגוריית מסעדות חורגת מהתכנון",
      detail: "ההוצאה כרגע גבוהה ב-980 ש\"ח מהיעד החודשי, עוד לפני סוף החודש.",
      severity: "warn"
    },
    {
      title: "סופר עולה מעל הקצב הרצוי",
      detail: "כדאי לבדוק פיצול בין קניות בסיס לבין קניות השלמה יקרות במהלך השבוע.",
      severity: "warn"
    }
  ],
  taxonomy: [
    {
      title: "הכנסות",
      items: "משכורות, החזרים, קצבאות, הכנסות נוספות, בונוסים, מכירות."
    },
    {
      title: "דיור ומשק בית",
      items: "שכירות או משכנתה, חשמל, מים, ארנונה, ועד בית, גז, תיקונים."
    },
    {
      title: "מזון וצריכה שוטפת",
      items: "סופר, ירקן, מאפייה, משלוחים, השלמות, מוצרי ניקיון."
    },
    {
      title: "ילדים וחינוך",
      items: "גן, בית ספר, צהרון, חוגים, ציוד לימודי, בייביסיטר."
    },
    {
      title: "תחבורה",
      items: "דלק, ביטוח, טיפולים, חניה, תחבורה ציבורית, מוניות."
    },
    {
      title: "בריאות ופיננסים",
      items: "קופת חולים, תרופות, ביטוחים, עמלות, הלוואות, מנויים."
    }
  ]
};

let workingTransactions = [...householdData.transactions];
let uploadedFilesState = [];
let pdfReady = false;
let ocrWorker = null;

const categoryRules = [
  { category: "הכנסה", matchers: ["משכורת", "שכר", "זיכוי", "החזר", "קצבה", "הכנסה", "הפקדה"] },
  { category: "דיור וחשבונות", matchers: ["שכירות", "משכנתא", "משכנתה", "ארנונה", "חשמל", "מים", "גז", "ועד בית", "home", "municipal"] },
  { category: "סופר ומזון", matchers: ["שופרסל", "רמי לוי", "ויקטורי", "יוחננוף", "טיב טעם", "carrefour", "מכולת", "סופר", "מזון", "מאפיה", "ירקן"] },
  { category: "תחבורה ורכב", matchers: ["דלק", "פז", "סונול", "דור אלון", "yellow", "כביש 6", "רכבת", "אוטובוס", "מונית", "חניה", "ביטוח רכב", "טיפול"] },
  { category: "ילדים וחינוך", matchers: ["גן", "צהרון", "בית ספר", "חוג", "בייביסיטר", "ספרים", "אוניברסיטה", "חינוך"] },
  { category: "פנאי ומסעדות", matchers: ["מסעדה", "cafe", "coffee", "מסעדות", "וולט", "wolt", "ten bis", "תן ביס", "קולנוע", "פנאי", "בילוי"] },
  { category: "בריאות וטיפוח", matchers: ["סופר פארם", "בית מרקחת", "רופא", "מרפאה", "קופת חולים", "תרופה", "שיניים", "optica", "אופטיקה"] },
  { category: "מנויים ותקשורת", matchers: ["סלקום", "פלאפון", "פרטנר", "נטפליקס", "spotify", "icloud", "google", "apple.com", "amazon", "מנוי", "תקשורת", "אינטרנט"] }
];

const pdfHeaderMarkers = [
  "תאריך",
  "תיאור",
  "אסמכתא",
  "סכום",
  "יתרה",
  "זכות",
  "חובה",
  "דף",
  "עמוד",
  "מסגרת",
  "מספר חשבון",
  "סך הכל",
  "סה\"כ",
  "credit",
  "debit"
];

const formatCurrency = (value) =>
  new Intl.NumberFormat("he-IL", {
    style: "currency",
    currency: "ILS",
    maximumFractionDigits: 0
  }).format(value);

const formatPercent = (value) => `${value.toFixed(1)}%`;

const summaryGrid = document.getElementById("summary-grid");
const categoryList = document.getElementById("category-list");
const transactionTable = document.getElementById("transaction-table");
const insightList = document.getElementById("insight-list");
const flagList = document.getElementById("flag-list");
const taxonomy = document.getElementById("taxonomy");
const fileInput = document.getElementById("file-input");
const dropzone = document.getElementById("dropzone");
const fileList = document.getElementById("file-list");
const uploadStatus = document.getElementById("upload-status");

const inferType = (amount) => (amount >= 0 ? "income" : "expense");

const isCreditCardSource = (source) => {
  const normalizedSource = String(source || "").toLowerCase();
  return ["כאל", "cal", "דיינרס", "diners", "visa", "mastercard", "max", "ישראכרט"].some((token) =>
    normalizedSource.includes(token)
  );
};

const inferCategoryFromDescription = (description, fallbackType = "expense") => {
  const normalizedDescription = String(description || "").toLowerCase();

  for (const rule of categoryRules) {
    if (rule.matchers.some((matcher) => normalizedDescription.includes(matcher.toLowerCase()))) {
      return rule.category;
    }
  }

  return fallbackType === "income" ? "הכנסה" : "לבדיקה";
};

const normalizeStatus = (value) => {
  const status = String(value || "").trim();

  if (!status) {
    return "מיובא";
  }

  if (["דורש בירור", "חריג"].includes(status)) {
    return status;
  }

  if (["קבוע", "חדש", "נקלט", "נבדק", "מיובא", "יובא מ-PDF"].includes(status)) {
    return status;
  }

  return "מיובא";
};

const parseAmount = (value) => {
  if (typeof value === "number") {
    return value;
  }

  const cleaned = String(value || "")
    .replace(/[₪,\s]/g, "")
    .replace(/\((.*)\)/, "-$1");
  const numericValue = Number(cleaned);
  return Number.isFinite(numericValue) ? numericValue : 0;
};

const parseDateCell = (value) => {
  if (typeof value === "number" && window.XLSX) {
    const parsed = XLSX.SSF.format("dd.mm", value);
    return parsed;
  }

  return String(value || "").trim() || "ללא תאריך";
};

const normalizeRow = (row) => {
  const normalized = Object.fromEntries(
    Object.entries(row).map(([key, value]) => [String(key).trim().toLowerCase(), value])
  );
  const account =
    normalized.account ?? normalized.card ?? normalized.bank ?? normalized["חשבון"] ?? "מקור לא צוין";
  const amount = parseAmount(
    normalized.amount ??
      normalized.sum ??
      normalized.total ??
      normalized["סכום"] ??
      normalized["amount"] ??
      normalized["חיוב"]
  );

  const description =
    normalized.description ??
    normalized.details ??
    normalized.memo ??
    normalized["תיאור"] ??
    normalized["עסקה"] ??
    "ללא תיאור";

  const category =
    normalized.category ??
    normalized["קטגוריה"] ??
    inferCategoryFromDescription(description, inferType(amount));

  const normalizedAccount = String(account).trim();
  const explicitStatus = normalizeStatus(normalized.status ?? normalized["סטטוס"] ?? "מיובא");
  let normalizedAmount = amount;

  if (isCreditCardSource(normalizedAccount) && explicitStatus !== "החזר" && amount > 0) {
    normalizedAmount = -Math.abs(amount);
  }

  return {
    date: parseDateCell(normalized.date ?? normalized["תאריך"]),
    description: String(description).trim(),
    account: normalizedAccount,
    category: String(category).trim(),
    amount: normalizedAmount,
    type: inferType(normalizedAmount),
    status: explicitStatus
  };
};

const calculateCategorySummary = () => {
  const expenseTransactions = workingTransactions.filter((item) => item.type === "expense");
  const spentByCategory = expenseTransactions.reduce((accumulator, item) => {
    const key = item.category || "לבדיקה";
    accumulator[key] = (accumulator[key] || 0) + Math.abs(item.amount);
    return accumulator;
  }, {});

  const baseCategories = householdData.categories.map((category) => ({
    ...category,
    spent: spentByCategory[category.name] ?? category.spent
  }));

  Object.entries(spentByCategory).forEach(([name, spent]) => {
    if (!baseCategories.some((item) => item.name === name) && name !== "לבדיקה") {
      baseCategories.push({ name, spent, budget: spent, share: "חדש" });
    }
  });

  const totalSpent = expenseTransactions.reduce((sum, item) => sum + Math.abs(item.amount), 0);

  return baseCategories.map((category) => ({
    ...category,
    share: totalSpent > 0 ? formatPercent((category.spent / totalSpent) * 100) : "0.0%"
  }));
};

const renderSummary = () => {
  const income = workingTransactions
    .filter((item) => item.type === "income")
    .reduce((sum, item) => sum + item.amount, 0);
  const expenses = workingTransactions
    .filter((item) => item.type === "expense")
    .reduce((sum, item) => sum + Math.abs(item.amount), 0);
  const netBalance = income - expenses;
  const savingsRate = income > 0 ? (netBalance / income) * 100 : 0;
  const budgetUsage = householdData.budgetTarget > 0 ? (expenses / householdData.budgetTarget) * 100 : 0;
  const uncategorizedTotal = workingTransactions
    .filter((item) => item.category === "לבדיקה")
    .reduce((sum, item) => sum + Math.abs(item.amount), 0);
  const fixedRatio = expenses > 0 ? (householdData.summary.fixedExpenses / expenses) * 100 : 0;

  document.getElementById("month-label").textContent = householdData.monthLabel;
  document.getElementById("net-balance").textContent = formatCurrency(netBalance);
  document.getElementById("savings-rate").textContent = formatPercent(savingsRate);
  document.getElementById("budget-progress-bar").style.width = `${Math.min(budgetUsage, 100)}%`;
  document.getElementById("budget-footnote").textContent = `נוצלו ${formatPercent(
    budgetUsage
  )} מהתקציב החודשי המתוכנן.`;

  const summaryCards = [
    {
      label: "סה\"כ הכנסות",
      value: income,
      note: "כולל משכורות והכנסות חד פעמיות",
      tone: "trend-up"
    },
    {
      label: "סה\"כ הוצאות",
      value: expenses,
      note: `${formatPercent(fixedRatio)} מההוצאות הן קבועות`,
      tone: "trend-warn"
    },
    {
      label: "יתרה פנויה",
      value: netBalance,
      note:
        netBalance >= householdData.summary.savingsTarget ? "עומדים ביעד החיסכון" : "מתחת ליעד החיסכון",
      tone: netBalance >= householdData.summary.savingsTarget ? "trend-up" : "trend-danger"
    },
    {
      label: "הוצאות לבדיקה",
      value: uncategorizedTotal,
      note: "סכומים שדורשים אימות או שיוך",
      tone: uncategorizedTotal > 0 ? "trend-danger" : "trend-up"
    }
  ];

  summaryGrid.innerHTML = summaryCards
    .map(
      (card) => `
        <article class="summary-card">
          <p>${card.label}</p>
          <strong class="${card.tone}">${formatCurrency(card.value)}</strong>
          <small>${card.note}</small>
        </article>
      `
    )
    .join("");
};

const renderCategories = () => {
  const calculatedCategories = calculateCategorySummary();

  categoryList.innerHTML = calculatedCategories
  .map((category) => {
    const ratio = category.budget > 0 ? (category.spent / category.budget) * 100 : 0;
    const overBudget = category.spent > category.budget;

    return `
      <article class="category-row">
        <div class="row-top">
          <div>
            <div class="row-title">${category.name}</div>
            <p class="row-subtext">נתח מההוצאה: ${category.share}</p>
          </div>
          <div class="row-value">${formatCurrency(category.spent)}</div>
        </div>
        <div class="category-progress">
          <span class="${overBudget ? "over-budget" : ""}" style="width: ${Math.min(ratio, 100)}%"></span>
        </div>
        <p class="category-meta">תקציב: ${formatCurrency(category.budget)} | ביצוע: ${formatPercent(ratio)}</p>
      </article>
    `;
  })
  .join("");

  const biggestCategory = [...calculatedCategories].sort((a, b) => b.spent - a.spent)[0];
  const overspentCategories = calculatedCategories.filter((item) => item.budget > 0 && item.spent > item.budget);
  const income = workingTransactions
    .filter((item) => item.type === "income")
    .reduce((sum, item) => sum + item.amount, 0);
  const expenses = workingTransactions
    .filter((item) => item.type === "expense")
    .reduce((sum, item) => sum + Math.abs(item.amount), 0);
  const netBalance = income - expenses;
  const uncategorizedTotal = workingTransactions
    .filter((item) => item.category === "לבדיקה")
    .reduce((sum, item) => sum + Math.abs(item.amount), 0);

  const insights = [
    `הקטגוריה הכבדה ביותר כרגע היא ${biggestCategory.name} עם ${formatCurrency(biggestCategory.spent)}.`,
    overspentCategories.length
      ? `${overspentCategories.length} קטגוריות כבר עברו את היעד החודשי: ${overspentCategories
          .map((item) => item.name)
          .join(", ")}.`
      : "כרגע אין קטגוריות שחצו את התקציב שהוגדר.",
    uncategorizedTotal > 0
      ? `יש ${formatCurrency(uncategorizedTotal)} בהוצאות לא ברורות שכדאי לאשר לפני קבלת החלטות.`
      : "כל ההוצאות סווגו, ואין כרגע תנועות לא מזוהות.",
    netBalance < householdData.summary.savingsTarget
      ? "כדי לעמוד ביעד החיסכון, כדאי לצמצם קודם הוצאות גמישות כמו מסעדות, משלוחים וקניות השלמה."
      : "אם הקצב הנוכחי יישמר, נראה שיש מקום להעביר עודף לחיסכון ייעודי."
  ];

  insightList.innerHTML = insights
    .map(
      (text) => `
        <article class="insight-row">
          <div class="row-title">${text}</div>
        </article>
      `
    )
    .join("");
};

const renderTransactions = () => {
  transactionTable.innerHTML = workingTransactions
    .slice()
    .reverse()
    .map((item) => {
    const amountClass = item.type === "income" ? "amount-income" : "amount-expense";
    const statusClass =
      item.status === "דורש בירור" ? "danger" : item.status === "חריג" ? "warn" : "ok";

    return `
      <tr>
        <td>${item.date}</td>
        <td>${item.description}</td>
        <td>${item.account}</td>
        <td>${item.category}</td>
        <td class="${amountClass}">${formatCurrency(item.amount)}</td>
        <td><span class="status-chip ${statusClass}">${item.status}</span></td>
      </tr>
    `;
    })
    .join("");
};

const renderFlags = () => {
  const uploadedWarnings = uploadedFilesState
    .filter((file) => file.kind === "needs-review")
    .map((file) => ({
      title: `הקובץ ${file.name} ממתין לעיבוד`,
      detail: "זהו קובץ PDF או תמונה. נדרש שלב מיון והמרה כדי לשלב אותו בטבלה האוטומטית.",
      severity: "warn"
    }));

  const flags = [...uploadedWarnings, ...householdData.flags];

  flagList.innerHTML = flags
    .map(
      (flag) => `
        <article class="flag-row">
          <div class="row-top">
            <div class="row-title">${flag.title}</div>
            <span class="status-chip ${flag.severity}">${flag.severity === "danger" ? "דחוף" : "למעקב"}</span>
          </div>
          <p class="flag-meta">${flag.detail}</p>
        </article>
      `
    )
    .join("");
};

taxonomy.innerHTML = householdData.taxonomy
  .map(
    (group) => `
      <article>
        <h4>${group.title}</h4>
        <p>${group.items}</p>
      </article>
    `
  )
  .join("");

const renderFiles = () => {
  if (!uploadedFilesState.length) {
    fileList.innerHTML = "";
    return;
  }

  fileList.innerHTML = uploadedFilesState
    .map(
      (file) => `
        <article class="file-item">
          <div class="file-item-top">
            <div class="file-item-name">${file.name}</div>
            <span class="status-chip ${file.severity}">${file.label}</span>
          </div>
          <p class="file-item-meta">${file.meta}</p>
          <p class="file-item-note">${file.note}</p>
        </article>
      `
    )
    .join("");
};

const renderAll = () => {
  renderSummary();
  renderCategories();
  renderTransactions();
  renderFlags();
  renderFiles();
};

const registerFileState = (fileState) => {
  uploadedFilesState = [fileState, ...uploadedFilesState];
  renderAll();
};

const readTextFile = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(reader.error);
    reader.readAsText(file);
  });

const readArrayBuffer = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsArrayBuffer(file);
  });

const ensurePdfParser = async () => {
  if (pdfReady) {
    return true;
  }

  if (window.pdfjsLib) {
    pdfReady = true;
    return true;
  }

  return false;
};

const ensureOcrWorker = async () => {
  if (ocrWorker) {
    return ocrWorker;
  }

  if (!window.Tesseract) {
    throw new Error("OCR unavailable");
  }

  uploadStatus.textContent = "מכין מנוע OCR בעברית ואנגלית...";
  ocrWorker = await window.Tesseract.createWorker("heb+eng", 1, {
    logger: (message) => {
      if (message.status) {
        const percent = typeof message.progress === "number" ? ` ${Math.round(message.progress * 100)}%` : "";
        uploadStatus.textContent = `OCR: ${message.status}${percent}`;
      }
    }
  });
  return ocrWorker;
};

const parseCsv = (text) => {
  const rows = text
    .split(/\r?\n/)
    .map((row) => row.trim())
    .filter(Boolean);

  if (rows.length < 2) {
    return [];
  }

  const delimiter = rows[0].includes(";") ? ";" : ",";
  const headers = rows[0].split(delimiter).map((header) => header.trim());

  return rows.slice(1).map((row) => {
    const values = row.split(delimiter);
    return headers.reduce((accumulator, header, index) => {
      accumulator[header] = values[index] ?? "";
      return accumulator;
    }, {});
  });
};

const normalizePdfAmount = (rawValue) => {
  const cleaned = String(rawValue || "")
    .replace(/[₪,\s]/g, "")
    .replace(/[^\d().-]/g, "");
  const numericValue = parseAmount(cleaned);
  return numericValue;
};

const identifyFinancialSource = (text, fileName) => {
  const haystack = `${fileName} ${text}`.toLowerCase();

  if (haystack.includes("ישראכרט")) {
    return "ישראכרט";
  }
  if (haystack.includes("max")) {
    return "MAX";
  }
  if (haystack.includes("ויזה כאל") || haystack.includes("כאל") || haystack.includes("cal")) {
    return "כאל";
  }
  if (haystack.includes("בנק הפועלים")) {
    return "בנק הפועלים";
  }
  if (haystack.includes("בנק לאומי")) {
    return "בנק לאומי";
  }
  if (haystack.includes("מזרחי")) {
    return "מזרחי טפחות";
  }
  if (haystack.includes("דיסקונט")) {
    return "בנק דיסקונט";
  }

  return `PDF: ${fileName}`;
};

const isLikelyHeaderLine = (line) => {
  const normalizedLine = String(line || "").toLowerCase();
  return pdfHeaderMarkers.some((marker) => normalizedLine.includes(marker.toLowerCase()));
};

const inferAmountDirection = (line, fallbackAmount) => {
  const normalizedLine = String(line || "").toLowerCase();

  const incomeSignals = ["זיכוי", "הפקדה", "משכורת", "העברה נכנסת", "credit", "זכות", "החזר"];
  const expenseSignals = [
    "חיוב",
    "עסקה",
    "תשלום",
    "הוראת קבע",
    "משיכה",
    "עמלה",
    "חיובים",
    "debit",
    "חובה"
  ];

  if (incomeSignals.some((signal) => normalizedLine.includes(signal))) {
    return Math.abs(fallbackAmount);
  }

  if (expenseSignals.some((signal) => normalizedLine.includes(signal))) {
    return -Math.abs(fallbackAmount);
  }

  return fallbackAmount;
};

const inferStatementTransactionType = (source, line, amount) => {
  const normalizedLine = String(line || "").toLowerCase();
  const isCardStatement = isCreditCardSource(source);

  if (isCardStatement) {
    const refundSignals = ["זיכוי", "refund", "credit", "החזר", "ביטול"];
    if (refundSignals.some((signal) => normalizedLine.includes(signal))) {
      return Math.abs(amount);
    }
    return -Math.abs(amount);
  }

  return inferAmountDirection(line, amount);
};

const cleanPdfDescription = (line, dateToken, amountToken) =>
  String(line || "")
    .replace(dateToken, " ")
    .replace(amountToken, " ")
    .replace(/\b(?:חיוב|זיכוי|עסקה|תשלום|חובה|זכות|debit|credit)\b/gi, " ")
    .replace(/\s{2,}/g, " ")
    .trim();

const buildPdfLinesFromPage = async (page) => {
  const content = await page.getTextContent();
  const rowsByY = new Map();

  content.items.forEach((item) => {
    const y = Math.round(item.transform[5]);
    const rowKey = String(y);
    const row = rowsByY.get(rowKey) || [];
    row.push({
      x: item.transform[4],
      text: String(item.str || "").trim()
    });
    rowsByY.set(rowKey, row);
  });

  return Array.from(rowsByY.entries())
    .sort((a, b) => Number(b[0]) - Number(a[0]))
    .map(([, row]) =>
      row
        .sort((a, b) => a.x - b.x)
        .map((item) => item.text)
        .filter(Boolean)
        .join(" ")
        .replace(/\s+/g, " ")
        .trim()
    )
    .filter(Boolean);
};

const extractTransactionsFromPdfLines = (lines, fileName) => {
  const source = identifyFinancialSource(lines.join(" "), fileName);
  const results = [];

  lines.forEach((line) => {
    const normalizedLine = line.replace(/\s+/g, " ").trim();
    const dateMatch = normalizedLine.match(/\b(\d{1,2}[./-]\d{1,2}(?:[./-]\d{2,4})?)\b/);

    if (!dateMatch || isLikelyHeaderLine(normalizedLine)) {
      return;
    }

    const amountMatches = [
      ...normalizedLine.matchAll(/-?\d{1,3}(?:[,.]\d{3})*(?:[,.]\d{1,2})?(?![./-]\d)/g)
    ];

    if (!dateMatch || !amountMatches.length) {
      return;
    }

    const amountToken = amountMatches[amountMatches.length - 1][0];
    let amount = normalizePdfAmount(amountToken);

    if (!amount) {
      return;
    }

    amount = inferStatementTransactionType(source, normalizedLine, amount);

    const date = dateMatch[1].replace(/\//g, ".").replace(/-/g, ".");
    const description = cleanPdfDescription(normalizedLine, dateMatch[0], amountToken);

    if (description.length < 2) {
      return;
    }

    const type = inferType(amount);
    const category =
      type === "income" ? "הכנסה" : inferCategoryFromDescription(description, type);

    results.push({
      date,
      description,
      account: source,
      category,
      amount,
      type,
      status: "יובא מ-PDF"
    });
  });

  const uniqueRows = [];
  const seen = new Set();

  results.forEach((row) => {
    const key = `${row.date}|${row.description}|${row.amount}`;
    if (!seen.has(key)) {
      seen.add(key);
      uniqueRows.push(row);
    }
  });

  return uniqueRows;
};

const renderPdfPageToCanvas = async (page, scale = 2) => {
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d", { alpha: false });

  canvas.width = Math.ceil(viewport.width);
  canvas.height = Math.ceil(viewport.height);

  await page.render({ canvasContext: context, viewport }).promise;
  return canvas;
};

const extractTransactionsWithOcr = async (pdf, fileName) => {
  const worker = await ensureOcrWorker();
  const lines = [];

  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    uploadStatus.textContent = `מבצע OCR על עמוד ${pageNumber} מתוך ${pdf.numPages} בקובץ ${fileName}...`;
    const page = await pdf.getPage(pageNumber);
    const canvas = await renderPdfPageToCanvas(page, 2);
    const result = await worker.recognize(canvas, {}, { blocks: true });
    const text = String(result.data.text || "");

    text
      .split(/\r?\n/)
      .map((line) => line.replace(/\s+/g, " ").trim())
      .filter(Boolean)
      .forEach((line) => lines.push(line));
  }

  return extractTransactionsFromPdfLines(lines, fileName);
};

const parsePdfFile = async (file) => {
  const parserReady = await ensurePdfParser();

  if (!parserReady || !window.pdfjsLib) {
    throw new Error("PDF parser unavailable");
  }

  const buffer = await readArrayBuffer(file);
  uploadStatus.textContent = `קורא את קובץ ה-PDF ${file.name}...`;
  const pdf = await window.pdfjsLib.getDocument({ data: buffer, disableWorker: true }).promise;
  const pageLines = [];

  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    uploadStatus.textContent = `מנתח טקסט בעמוד ${pageNumber} מתוך ${pdf.numPages}...`;
    const page = await pdf.getPage(pageNumber);
    const lines = await buildPdfLinesFromPage(page);
    pageLines.push(...lines);
  }

  const directExtractionRows = extractTransactionsFromPdfLines(pageLines, file.name);

  if (directExtractionRows.length >= 3) {
    return directExtractionRows;
  }

  uploadStatus.textContent = `לא נמצא מספיק טקסט מובנה ב-${file.name}, עובר ל-OCR...`;
  return extractTransactionsWithOcr(pdf, file.name);
};

const importRows = (rows, fileName) => {
  const normalizedRows = rows
    .map(normalizeRow)
    .filter((row) => row.description && Number.isFinite(row.amount) && row.amount !== 0);

  if (!normalizedRows.length) {
    registerFileState({
      name: fileName,
      label: "לא זוהה",
      severity: "warn",
      meta: "לא נמצאו שורות מתאימות לייבוא",
      note: "בדוק שהעמודות כוללות תאריך, תיאור וסכום."
    });
    uploadStatus.textContent = "הקובץ נקלט, אבל לא זוהו ממנו תנועות לייבוא.";
    return;
  }

  workingTransactions = [...workingTransactions, ...normalizedRows];
  registerFileState({
    name: fileName,
    label: "יובא",
    severity: "ok",
    meta: `${normalizedRows.length} תנועות נוספו לדוח`,
    note: "הטבלה, הסיכומים והתובנות עודכנו לפי הנתונים שנקלטו."
  });
  uploadStatus.textContent = `נוספו ${normalizedRows.length} תנועות מהקובץ ${fileName}.`;
};

const processFile = async (file) => {
  const lowerName = file.name.toLowerCase();

  try {
    if (lowerName.endsWith(".csv")) {
      const text = await readTextFile(file);
      importRows(parseCsv(text), file.name);
      return;
    }

    if (lowerName.endsWith(".xlsx") || lowerName.endsWith(".xls")) {
      const buffer = await readArrayBuffer(file);
      const workbook = XLSX.read(buffer, { type: "array" });
      const firstSheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[firstSheetName];
      const rows = XLSX.utils.sheet_to_json(sheet, { defval: "" });
      importRows(rows, file.name);
      return;
    }

    if (lowerName.endsWith(".pdf") || (file.type && file.type.startsWith("image/"))) {
      if (lowerName.endsWith(".pdf")) {
        const pdfRows = await parsePdfFile(file);

        if (pdfRows.length) {
          importRows(pdfRows, file.name);
          uploadStatus.textContent = `ה־PDF ${file.name} פוענח ונוספו ממנו ${pdfRows.length} תנועות.`;
        } else {
          registerFileState({
            name: file.name,
            label: "נקלט חלקית",
            severity: "warn",
            meta: "ה-PDF נקרא, כולל ניסיון OCR, אבל לא זוהו ממנו תנועות לייבוא",
            note: "ייתכן שהמסמך סרוק באיכות נמוכה או שהתבנית דורשת התאמה ייעודית נוספת."
          });
          uploadStatus.textContent = `הקובץ ${file.name} נקרא, אבל לא זוהו תנועות.`;
        }
        return;
      }

      registerFileState({
        name: file.name,
        label: "ממתין לעיבוד",
        severity: "warn",
        meta: "תמונה זוהתה בהצלחה",
        note: "קבצי תמונה עדיין מסומנים לעיבוד מתקדם. השלב הבא יהיה OCR וקיטלוג אוטומטי."
      });
      uploadStatus.textContent = `התמונה ${file.name} הועלתה וממתינה לעיבוד מתקדם.`;
      renderFlags();
      return;
    }

    registerFileState({
      name: file.name,
      label: "לא נתמך",
      severity: "danger",
      meta: "סוג הקובץ הזה עדיין לא נתמך",
      note: "השתמש ב-CSV, Excel, PDF או תמונה."
    });
    uploadStatus.textContent = `הקובץ ${file.name} אינו בפורמט נתמך.`;
  } catch (error) {
    registerFileState({
      name: file.name,
      label: "שגיאה",
      severity: "danger",
      meta: "הייתה בעיה בקריאת הקובץ",
      note: `פירוט: ${error instanceof Error ? error.message : "שגיאה לא מזוהה"}`
    });
    uploadStatus.textContent = `לא הצלחתי לקרוא את הקובץ ${file.name}.`;
    console.error(error);
  }
};

const processFiles = async (files) => {
  const fileArray = Array.from(files || []);

  if (!fileArray.length) {
    return;
  }

  uploadStatus.textContent = `מעבד ${fileArray.length} קבצים...`;

  for (const file of fileArray) {
    await processFile(file);
  }
};

fileInput.addEventListener("change", (event) => {
  processFiles(event.target.files);
  fileInput.value = "";
});

["dragenter", "dragover"].forEach((eventName) => {
  dropzone.addEventListener(eventName, (event) => {
    event.preventDefault();
    dropzone.classList.add("is-dragover");
  });
});

["dragleave", "drop"].forEach((eventName) => {
  dropzone.addEventListener(eventName, (event) => {
    event.preventDefault();
    dropzone.classList.remove("is-dragover");
  });
});

dropzone.addEventListener("drop", (event) => {
  processFiles(event.dataTransfer.files);
});

renderAll();

lucide.createIcons();
