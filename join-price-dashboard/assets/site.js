const STORAGE_KEY = "join-price-dashboard-standalone-v1";

const seedSites = [
  {
    id: "nookies",
    name: "Nookies",
    url: "https://www.nookies.com",
    status: "verified",
    lastChecked: "2026-04-06",
    pricing: [
      { label: "Monthly", price: "$29.95", billing: "every 30 days", renewal: "Recurring membership" },
      { label: "6 months", price: "$69.95", billing: "every 180 days", renewal: "Discounted multi-month option" },
      { label: "12 months", price: "$94.95", billing: "every 365 days", renewal: "Annual offer" }
    ],
    paymentMethods: ["Credit card / standard card processor"],
    options: [
      "Support page lists monthly, 6-month, and 12-month options",
      "Good candidate to re-check directly at live checkout"
    ],
    sources: [{ label: "Support pricing page", url: "https://appnookies.com/support" }],
    note: "Seeded from a public pricing or support page surfaced in current search."
  },
  {
    id: "breedme",
    name: "BreedMe",
    url: "https://www.breedme.com",
    status: "inferred",
    lastChecked: "2026-04-06",
    pricing: [
      {
        label: "Pricing",
        price: "Not clearly published",
        billing: "Needs manual checkout verification",
        renewal: "Exact plan pricing not confirmed from a reliable public page"
      }
    ],
    paymentMethods: ["RocketGate", "SegPay", "Epoch", "CCBill"],
    options: ["Source mentions 17+ affiliated sites", "Cancel-anytime language appears in FAQ-style text"],
    sources: [{ label: "App / FAQ page", url: "https://appbreedme.com/" }],
    note: "Feature and payment info were visible, but price was not cleanly verifiable."
  },
  {
    id: "shadyspa",
    name: "ShadySpa",
    url: "https://www.shadyspa.com",
    status: "verified",
    lastChecked: "2026-04-06",
    pricing: [
      { label: "Monthly", price: "$24.90", billing: "every 30 days", renewal: "Recurring monthly plan" },
      { label: "6 months", price: "$74.70", billing: "every 180 days", renewal: "Lower effective monthly cost" },
      { label: "12 months", price: "$96.00", billing: "every 365 days", renewal: "Annual offer shown on pricing page" }
    ],
    paymentMethods: ["Credit card / standard card processor"],
    options: ["Pricing page advertises discounts", "Re-check live checkout before relying on final numbers"],
    sources: [
      { label: "Pricing page", url: "https://app.shadyspa.com/pricing" },
      { label: "Domain review page", url: "https://www.scam-detector.com/validator/shadyspa-com-review/" }
    ],
    note: "Exact seeded prices came from a public pricing page returned in search."
  },
  {
    id: "gilfaf",
    name: "GilfAF",
    url: "https://www.gilfaf.com",
    status: "unverified",
    lastChecked: "2026-04-06",
    pricing: [
      { label: "Pricing", price: "Unknown", billing: "Public fee page is generic", renewal: "Needs live checkout review" }
    ],
    paymentMethods: ["Credit/debit likely", "Other methods not verified"],
    options: ["Fee page describes common monthly, quarterly, and annual structures without exact price"],
    sources: [{ label: "Fee page", url: "https://gilfafapp.com/fee.html" }],
    note: "Included as requested, but exact public pricing was not verifiable."
  },
  {
    id: "milfaf",
    name: "MilfAf",
    url: "https://www.milfaf.com",
    status: "unverified",
    lastChecked: "2026-04-06",
    pricing: [
      { label: "Pricing", price: "Unknown", billing: "Needs manual verification", renewal: "Only recurring-membership language found" }
    ],
    paymentMethods: ["Not verified"],
    options: ["Public sources suggested recurring subscription behavior", "Exact live price not verified"],
    sources: [{ label: "Related public terms page", url: "https://www.milfplay.com/members/info/terms" }],
    note: "Added to the dashboard, but price still needs manual confirmation."
  },
  {
    id: "familylust",
    name: "FamilyLust",
    url: "https://www.familylust.com",
    status: "unverified",
    lastChecked: "2026-04-06",
    pricing: [
      { label: "Pricing", price: "Unknown", billing: "No public pricing found", renewal: "Needs manual review" }
    ],
    paymentMethods: ["Not verified"],
    options: [
      "Requested as Familaylust.com",
      "Normalized to familylust.com because that was the public domain I could confirm"
    ],
    sources: [{ label: "Public domain profile", url: "https://www.ipaddress.com/website/www.familylust.com/" }],
    note: "Only high-level site information was publicly verifiable."
  }
];

const tableBody = document.getElementById("table-body");
const siteCards = document.getElementById("site-cards");
const emptyState = document.getElementById("empty-state");
const searchInput = document.getElementById("search-input");
const siteForm = document.getElementById("site-form");
const resetFormButton = document.getElementById("reset-form");
const exportButton = document.getElementById("export-json");
const importInput = document.getElementById("import-json");
const resetSeedButton = document.getElementById("reset-seed");
const cardTemplate = document.getElementById("card-template");

const summarySiteCount = document.getElementById("summary-site-count");
const summaryVerifiedCount = document.getElementById("summary-verified-count");
const summaryReviewCount = document.getElementById("summary-review-count");

const formFields = {
  id: document.getElementById("site-id"),
  name: document.getElementById("site-name"),
  url: document.getElementById("site-url"),
  status: document.getElementById("site-status"),
  lastChecked: document.getElementById("site-last-checked"),
  pricing: document.getElementById("site-pricing"),
  payments: document.getElementById("site-payments"),
  options: document.getElementById("site-options"),
  sources: document.getElementById("site-sources"),
  note: document.getElementById("site-note")
};

const cloneSeedSites = () => JSON.parse(JSON.stringify(seedSites));

const normalizeStatus = (value) => {
  if (value === "verified" || value === "inferred" || value === "unverified") {
    return value;
  }

  return "unverified";
};

const parseMultilineList = (value) =>
  value
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);

const parsePricing = (value) =>
  parseMultilineList(value).map((line) => {
    const [label = "", price = "", billing = "", renewal = ""] = line.split("|").map((item) => item.trim());
    return { label: label || "Plan", price: price || "Unknown", billing, renewal };
  });

const parseSources = (value) =>
  parseMultilineList(value).map((line) => {
    const [label = "", url = ""] = line.split("|").map((item) => item.trim());
    return { label: label || "Source", url };
  });

const stringifyPricing = (pricing) =>
  pricing.map((plan) => [plan.label, plan.price, plan.billing, plan.renewal].join(" | ")).join("\n");

const stringifySources = (sources) => sources.map((source) => `${source.label} | ${source.url}`).join("\n");

const formatDate = (value) => {
  if (!value) {
    return "Not set";
  }

  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en", { year: "numeric", month: "short", day: "numeric" }).format(date);
};

const getPrimaryPrice = (site) => {
  const firstPlan = site.pricing[0];
  return firstPlan ? firstPlan.price : "Unknown";
};

const siteSearchText = (site) => {
  const pricingText = site.pricing.map((plan) => `${plan.label} ${plan.price} ${plan.billing} ${plan.renewal}`).join(" ");
  return [site.name, site.url, site.status, site.note, pricingText, site.paymentMethods.join(" "), site.options.join(" ")]
    .join(" ")
    .toLowerCase();
};

const loadSites = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      return cloneSeedSites();
    }

    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) {
      return cloneSeedSites();
    }

    return parsed.map((site) => ({
      ...site,
      status: normalizeStatus(site.status),
      pricing: Array.isArray(site.pricing) ? site.pricing : [],
      paymentMethods: Array.isArray(site.paymentMethods) ? site.paymentMethods : [],
      options: Array.isArray(site.options) ? site.options : [],
      sources: Array.isArray(site.sources) ? site.sources : []
    }));
  } catch (error) {
    return cloneSeedSites();
  }
};

let sites = loadSites();

const saveSites = () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(sites));
};

const createStatusPill = (status) => {
  const pill = document.createElement("span");
  pill.className = `status-pill status-${status}`;
  pill.textContent = status;
  return pill;
};

const renderSummary = (filteredSites) => {
  summarySiteCount.textContent = String(sites.length);
  summaryVerifiedCount.textContent = String(sites.filter((site) => site.status === "verified").length);
  summaryReviewCount.textContent = String(filteredSites.filter((site) => site.status !== "verified").length);
};

const renderTable = (filteredSites) => {
  tableBody.innerHTML = "";

  filteredSites.forEach((site) => {
    const row = document.createElement("tr");

    const siteCell = document.createElement("td");
    const siteBox = document.createElement("div");
    siteBox.className = "table-site";
    const link = document.createElement("a");
    link.href = site.url;
    link.target = "_blank";
    link.rel = "noreferrer";
    link.textContent = site.name;
    const domain = document.createElement("span");
    domain.textContent = site.url;
    siteBox.append(link, domain);
    siteCell.append(siteBox);

    const statusCell = document.createElement("td");
    statusCell.append(createStatusPill(site.status));

    const priceCell = document.createElement("td");
    priceCell.textContent = getPrimaryPrice(site);

    const billingCell = document.createElement("td");
    billingCell.textContent = site.pricing.map((plan) => plan.label).join(", ") || "None listed";

    const paymentsCell = document.createElement("td");
    paymentsCell.textContent = site.paymentMethods.join(", ") || "None listed";

    const checkedCell = document.createElement("td");
    checkedCell.textContent = formatDate(site.lastChecked);

    const adminCell = document.createElement("td");
    const actions = document.createElement("div");
    actions.className = "table-actions";
    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "text-link";
    editButton.textContent = "Edit";
    editButton.addEventListener("click", () => populateForm(site));
    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "text-link danger";
    deleteButton.textContent = "Delete";
    deleteButton.addEventListener("click", () => removeSite(site.id));
    actions.append(editButton, deleteButton);
    adminCell.append(actions);

    row.append(siteCell, statusCell, priceCell, billingCell, paymentsCell, checkedCell, adminCell);
    tableBody.append(row);
  });
};

const renderCards = (filteredSites) => {
  siteCards.innerHTML = "";

  filteredSites.forEach((site) => {
    const fragment = cardTemplate.content.cloneNode(true);
    fragment.querySelector(".site-domain").textContent = site.url;
    fragment.querySelector(".site-name").textContent = site.name;
    fragment.querySelector(".status-pill").replaceWith(createStatusPill(site.status));
    fragment.querySelector(".primary-price").textContent = getPrimaryPrice(site);
    fragment.querySelector(".last-checked").textContent = formatDate(site.lastChecked);

    const pricingList = fragment.querySelector(".pricing-list");
    const paymentList = fragment.querySelector(".payment-list");
    const optionList = fragment.querySelector(".option-list");
    const sourceList = fragment.querySelector(".source-list");

    site.pricing.forEach((plan) => {
      const item = document.createElement("li");
      item.textContent = `${plan.label}: ${plan.price}${plan.billing ? `, ${plan.billing}` : ""}${plan.renewal ? `, ${plan.renewal}` : ""}`;
      pricingList.append(item);
    });

    site.paymentMethods.forEach((method) => {
      const item = document.createElement("li");
      item.textContent = method;
      paymentList.append(item);
    });

    site.options.forEach((option) => {
      const item = document.createElement("li");
      item.textContent = option;
      optionList.append(item);
    });

    site.sources.forEach((source) => {
      const item = document.createElement("li");
      if (source.url) {
        const link = document.createElement("a");
        link.href = source.url;
        link.target = "_blank";
        link.rel = "noreferrer";
        link.textContent = source.label || source.url;
        item.append(link);
      } else {
        item.textContent = source.label;
      }
      sourceList.append(item);
    });

    fragment.querySelector(".note-box").textContent = site.note || "No admin note saved.";
    siteCards.append(fragment);
  });
};

const render = () => {
  const query = searchInput.value.trim().toLowerCase();
  const filteredSites = sites
    .slice()
    .sort((a, b) => a.name.localeCompare(b.name))
    .filter((site) => siteSearchText(site).includes(query));

  renderSummary(filteredSites);
  renderTable(filteredSites);
  renderCards(filteredSites);
  emptyState.hidden = filteredSites.length > 0;
};

const resetForm = () => {
  siteForm.reset();
  formFields.id.value = "";
  formFields.status.value = "verified";
};

const populateForm = (site) => {
  formFields.id.value = site.id;
  formFields.name.value = site.name;
  formFields.url.value = site.url;
  formFields.status.value = site.status;
  formFields.lastChecked.value = site.lastChecked || "";
  formFields.pricing.value = stringifyPricing(site.pricing);
  formFields.payments.value = site.paymentMethods.join("\n");
  formFields.options.value = site.options.join("\n");
  formFields.sources.value = stringifySources(site.sources);
  formFields.note.value = site.note || "";
  document.getElementById("admin").scrollIntoView({ behavior: "smooth", block: "start" });
};

const removeSite = (siteId) => {
  const target = sites.find((site) => site.id === siteId);
  if (!target) {
    return;
  }

  if (!window.confirm(`Delete ${target.name} from this dashboard?`)) {
    return;
  }

  sites = sites.filter((site) => site.id !== siteId);
  saveSites();
  render();

  if (formFields.id.value === siteId) {
    resetForm();
  }
};

const upsertSite = (event) => {
  event.preventDefault();

  const site = {
    id:
      formFields.id.value ||
      formFields.name.value
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, ""),
    name: formFields.name.value.trim(),
    url: formFields.url.value.trim(),
    status: normalizeStatus(formFields.status.value),
    lastChecked: formFields.lastChecked.value,
    pricing: parsePricing(formFields.pricing.value),
    paymentMethods: parseMultilineList(formFields.payments.value),
    options: parseMultilineList(formFields.options.value),
    sources: parseSources(formFields.sources.value),
    note: formFields.note.value.trim()
  };

  const existingIndex = sites.findIndex((entry) => entry.id === site.id);
  if (existingIndex >= 0) {
    sites.splice(existingIndex, 1, site);
  } else {
    sites.push(site);
  }

  saveSites();
  render();
  resetForm();
};

const exportJson = () => {
  const blob = new Blob([JSON.stringify(sites, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "join-price-dashboard.json";
  link.click();
  URL.revokeObjectURL(url);
};

const importJson = async (event) => {
  const [file] = event.target.files || [];
  if (!file) {
    return;
  }

  try {
    const text = await file.text();
    const parsed = JSON.parse(text);
    if (!Array.isArray(parsed)) {
      throw new Error("Invalid format");
    }

    sites = parsed.map((site) => ({
      id: site.id || `site-${Date.now()}`,
      name: site.name || "Untitled",
      url: site.url || "",
      status: normalizeStatus(site.status),
      lastChecked: site.lastChecked || "",
      pricing: Array.isArray(site.pricing) ? site.pricing : [],
      paymentMethods: Array.isArray(site.paymentMethods) ? site.paymentMethods : [],
      options: Array.isArray(site.options) ? site.options : [],
      sources: Array.isArray(site.sources) ? site.sources : [],
      note: site.note || ""
    }));

    saveSites();
    render();
    resetForm();
  } catch (error) {
    window.alert("Could not import that JSON file.");
  } finally {
    event.target.value = "";
  }
};

const resetSeed = () => {
  if (!window.confirm("Replace current data with the original seeded list?")) {
    return;
  }

  sites = cloneSeedSites();
  saveSites();
  render();
  resetForm();
};

siteForm.addEventListener("submit", upsertSite);
resetFormButton.addEventListener("click", resetForm);
searchInput.addEventListener("input", render);
exportButton.addEventListener("click", exportJson);
importInput.addEventListener("change", importJson);
resetSeedButton.addEventListener("click", resetSeed);

render();
