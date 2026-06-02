const copaKickoff = new Date("2026-06-11T00:00:00-06:00");
const countdownDays = document.getElementById("countdown-days");
const searchInput = document.getElementById("global-search");
const searchForm = document.getElementById("hero-search");
const channelCards = Array.from(document.querySelectorAll(".channel-card"));
const filterButtons = Array.from(document.querySelectorAll(".filter-button"));
const emptyResults = document.getElementById("empty-results");
const newsletterForm = document.getElementById("newsletter");
const suggestionForm = document.getElementById("sugerir");
const languageButtons = Array.from(document.querySelectorAll("[data-lang]"));

let activeFilter = "all";
let currentLanguage = localStorage.getItem("inspirando-language") || "pt";

const translations = {
  pt: {
    lang: "pt-BR",
    title: "Inspirando Futebol | Canais, Copa 2026 e Conteúdo Oficial",
    description:
      "Descubra canais oficiais e criadores de futebol em português e espanhol. Guias para Copa 2026, análises, documentários, resumos e transmissões legais.",
    countdownLive: "ao vivo",
    day: "1 dia",
    days: (value) => `${value} dias`,
    newsletterSuccess: "Pronto. Enviamos um email de boas-vindas para você.",
    newsletterMissingEndpoint: "O envio automático ainda precisa das variáveis de email no servidor.",
    newsletterError: "Não foi possível enviar agora. Tente novamente em alguns instantes.",
    suggestionSuccess: "Sugestão registrada neste protótipo. O próximo passo é ligar isso a um formulário real.",
    text: {
      ".brand small": "conteúdo oficial e cultura da bola",
      '.top-nav a[href="#hoje"]': "Hoje",
      '.top-nav a[href="#canais"]': "Canais",
      '.top-nav a[href="#copa"]': "Copa 2026",
      '.top-nav a[href="#crescer"]': "Crescer",
      ".header-action": "Receber curadoria",
      ".hero .eyebrow": "Guia vivo para fãs de futebol",
      ".hero h1": "Encontre o melhor futebol para assistir hoje.",
      ".hero-text":
        "Canais oficiais, criadores de confiança, resumos, análises, documentários e rotas rápidas para acompanhar a Copa 2026 sem perder tempo procurando.",
      '.hero-search label[for="global-search"]': "Buscar canais e temas",
      ".hero-search button": "Buscar",
      ".hero-actions a:nth-child(1)": "Guia Copa 2026",
      ".hero-actions a:nth-child(2)": "Explorar canais",
      ".hero-actions a:nth-child(3)": "Sugerir canal",
      ".match-card p": "O torneio começa em 11 de junho de 2026, no Mexico City Stadium.",
      ".match-card a": "Ver preparação",
      ".pulse-strip article:nth-child(1) span": "seleções na Copa",
      ".pulse-strip article:nth-child(2) span": "países anfitriões",
      ".pulse-strip article:nth-child(3) span": "foco em fontes legais",
      ".pulse-strip article:nth-child(4) strong": "2 idiomas",
      ".pulse-strip article:nth-child(4) span": "português e espanhol",
      ".section-intro .eyebrow": "Experiência nova",
      ".section-intro h2": "De lista simples para motor de descoberta.",
      ".feature:nth-child(1) h3": "Curadoria por intenção",
      ".feature:nth-child(1) p":
        "O usuário escolhe o que quer assistir: ao vivo, resumo, análise, documentário, humor ou Copa 2026.",
      ".feature:nth-child(2) h3": "Perfis ricos de canais",
      ".feature:nth-child(2) p": "Cada recomendação explica idioma, país, tipo de conteúdo, melhor uso e link oficial.",
      ".feature:nth-child(3) h3": "Rotina editorial",
      ".feature:nth-child(3) p":
        "Blocos de hoje, destaques e newsletter criam motivo para voltar, não apenas clicar uma vez.",
      ".content-band .eyebrow": "Diretório inteligente",
      ".content-band h2": "Canais recomendados",
      '.filter-button[data-filter="all"]': "Todos",
      '.filter-button[data-filter="live"]': "Ao vivo",
      '.filter-button[data-filter="highlights"]': "Resumos",
      '.filter-button[data-filter="analysis"]': "Análise",
      '.filter-button[data-filter="documentaries"]': "Docs",
      '.filter-button[data-filter="humor"]': "Humor",
      ".channel-card:nth-child(1) .channel-copy p": "Brasil · Ao vivo",
      ".channel-card:nth-child(1) .best-for": "Melhor para transmissões, grandes eventos e clima de torcida.",
      ".channel-card:nth-child(2) .channel-copy p": "Espanha · Oficial",
      ".channel-card:nth-child(2) .best-for": "Melhor para gols, bastidores e resumos do futebol espanhol.",
      ".channel-card:nth-child(3) .channel-copy p": "Brasil · Documentários",
      ".channel-card:nth-child(3) .best-for": "Melhor para histórias de clubes, torcidas e cultura de arquibancada.",
      ".channel-card:nth-child(4) .channel-copy p": "Espanha · Análise",
      ".channel-card:nth-child(4) .best-for": "Melhor para repertório internacional, scout e contexto tático.",
      ".channel-card:nth-child(5) .channel-copy p": "Brasil · Entretenimento",
      ".channel-card:nth-child(5) .best-for": "Melhor para humor, desafios, entrevistas e futebol leve.",
      ".channel-card:nth-child(6) .best-for": "Melhor para calendário, bastidores oficiais e conteúdo do torneio.",
      ".channel-copy a": "Abrir canal oficial",
      ".empty-results": "Nenhum canal encontrado. Tente outro termo ou filtro.",
      ".world-cup .eyebrow": "Sprint Copa 2026",
      ".world-cup h2": "Transforme a Copa em pico de crescimento.",
      ".world-cup-copy p:not(.eyebrow)":
        "A abertura acontece em 11 de junho de 2026 e a final em 19 de julho. A página deve virar uma central de preparação diária, com links oficiais, canais por idioma, guias por seleção e conteúdo para social.",
      ".solid-link": "Receber plano semanal",
      ".timeline article:nth-child(1) span": "Agora",
      ".timeline article:nth-child(1) h3": "Guias de intenção",
      ".timeline article:nth-child(1) p":
        "Onde ver resumos, análises, melhores canais em português e espanhol, e cobertura das seleções favoritas.",
      ".timeline article:nth-child(2) h3": "Abertura",
      ".timeline article:nth-child(2) p":
        "Atualizar a home com bloco de hoje na Copa, links oficiais e recomendações por horário.",
      ".timeline article:nth-child(3) p": "Converter tráfego em newsletter, páginas evergreen e recomendações pós-Copa.",
      ".board-column:nth-child(1) h2": "Páginas que capturam busca.",
      ".board-column:nth-child(1) li:nth-child(1)": "Melhores canais de futebol no YouTube",
      ".board-column:nth-child(1) li:nth-child(2)": "Canais para acompanhar a Copa 2026",
      ".board-column:nth-child(1) li:nth-child(3)": "Canais de futebol em português",
      ".board-column:nth-child(1) li:nth-child(4)": "Canais de análise tática em espanhol",
      ".board-column:nth-child(2) .eyebrow": "Retenção",
      ".board-column:nth-child(2) h2": "Motivos para voltar.",
      ".board-column:nth-child(2) li:nth-child(1)": "Curadoria semanal por email",
      ".board-column:nth-child(2) li:nth-child(2)": "Canal do dia",
      ".board-column:nth-child(2) li:nth-child(3)": "Ranking dos mais clicados",
      ".board-column:nth-child(2) li:nth-child(4)": "Formulário para sugerir canais",
      ".board-column:nth-child(3) .eyebrow": "Monetização",
      ".board-column:nth-child(3) h2": "Crescer sem quebrar confiança.",
      ".board-column:nth-child(3) li:nth-child(1)": "Patrocínios sinalizados",
      ".board-column:nth-child(3) li:nth-child(2)": "Newsletter patrocinada",
      ".board-column:nth-child(3) li:nth-child(3)": "Afiliados legais e relevantes",
      ".board-column:nth-child(3) li:nth-child(4)": "Media kit para criadores e marcas",
      "#newsletter h2": "Os 5 melhores conteúdos da semana.",
      "#newsletter p:not(.eyebrow)": "Receba uma curadoria curta com canais, vídeos e guias úteis para assistir melhor futebol.",
      '#newsletter label[for="email"]': "Email",
      "#newsletter button": "Entrar",
      "#newsletter-note": "Sem spam. Apenas curadoria de futebol.",
      "#sugerir .eyebrow": "Comunidade",
      "#sugerir h2": "Sugerir um canal",
      "#sugerir p:not(.eyebrow)": "Use isso como porta de entrada para descobrir novos criadores e aumentar o inventário do site.",
      '#sugerir label[for="channel-suggestion"]': "Canal sugerido",
      "#sugerir button": "Sugerir",
      "#suggestion-note": "A equipe revisa antes de publicar.",
      ".site-footer p": "Curadoria independente de conteúdo futebolístico legal, oficial e útil.",
      ".site-footer a:nth-child(1)": "Termos",
      ".site-footer a:nth-child(2)": "Privacidade",
      ".site-footer a:nth-child(3)": "Contato",
      '.mobile-tabs a[href="#hoje"]': "Hoje",
      '.mobile-tabs a[href="#canais"]': "Canais"
    },
    placeholders: {
      "#global-search": "Buscar por Brasil, LaLiga, documentários, análise...",
      "#email": "seu@email.com",
      "#channel-suggestion": "Nome ou link do canal"
    }
  },
  en: {
    lang: "en",
    title: "Inspirando Futebol | Football Channels, World Cup 2026 and Official Content",
    description:
      "Discover official football channels and trusted creators in Portuguese and Spanish. Guides for World Cup 2026, analysis, documentaries, highlights and legal broadcasts.",
    countdownLive: "live now",
    day: "1 day",
    days: (value) => `${value} days`,
    newsletterSuccess: "Done. We sent you a welcome email.",
    newsletterMissingEndpoint: "Automatic email still needs the server email environment variables.",
    newsletterError: "Could not send this right now. Please try again in a moment.",
    suggestionSuccess: "Suggestion saved in this prototype. The next step is connecting it to a real form.",
    text: {
      ".brand small": "official content and football culture",
      '.top-nav a[href="#hoje"]': "Today",
      '.top-nav a[href="#canais"]': "Channels",
      '.top-nav a[href="#copa"]': "Copa 2026",
      '.top-nav a[href="#crescer"]': "Growth",
      ".header-action": "Get the picks",
      ".hero .eyebrow": "A live guide for football fans",
      ".hero h1": "Find the best football to watch today.",
      ".hero-text":
        "Official channels, trusted creators, highlights, analysis, documentaries and fast routes for following World Cup 2026 without wasting time searching.",
      '.hero-search label[for="global-search"]': "Search channels and topics",
      ".hero-search button": "Search",
      ".hero-actions a:nth-child(1)": "World Cup 2026 guide",
      ".hero-actions a:nth-child(2)": "Explore channels",
      ".hero-actions a:nth-child(3)": "Suggest a channel",
      ".match-card p": "The tournament begins on June 11, 2026, at Mexico City Stadium.",
      ".match-card a": "See the prep plan",
      ".pulse-strip article:nth-child(1) span": "teams in the World Cup",
      ".pulse-strip article:nth-child(2) span": "host countries",
      ".pulse-strip article:nth-child(3) span": "focused on legal sources",
      ".pulse-strip article:nth-child(4) strong": "2 languages",
      ".pulse-strip article:nth-child(4) span": "Portuguese and Spanish",
      ".section-intro .eyebrow": "New experience",
      ".section-intro h2": "From a simple list to a discovery engine.",
      ".feature:nth-child(1) h3": "Intent-led curation",
      ".feature:nth-child(1) p": "Fans choose what they want to watch: live, highlights, analysis, documentaries, humor or World Cup 2026.",
      ".feature:nth-child(2) h3": "Richer channel profiles",
      ".feature:nth-child(2) p": "Each recommendation explains language, country, content type, best use case and the official link.",
      ".feature:nth-child(3) h3": "Editorial rhythm",
      ".feature:nth-child(3) p": "Today blocks, highlights and a newsletter create reasons to return, not just click once.",
      ".content-band .eyebrow": "Smart directory",
      ".content-band h2": "Recommended channels",
      '.filter-button[data-filter="all"]': "All",
      '.filter-button[data-filter="live"]': "Live",
      '.filter-button[data-filter="highlights"]': "Highlights",
      '.filter-button[data-filter="analysis"]': "Analysis",
      '.filter-button[data-filter="documentaries"]': "Docs",
      '.filter-button[data-filter="humor"]': "Humor",
      ".channel-card:nth-child(1) .channel-copy p": "Brazil · Live",
      ".channel-card:nth-child(1) .best-for": "Best for live broadcasts, major events and fan energy.",
      ".channel-card:nth-child(2) .channel-copy p": "Spain · Official",
      ".channel-card:nth-child(2) .best-for": "Best for goals, behind-the-scenes clips and Spanish football highlights.",
      ".channel-card:nth-child(3) .channel-copy p": "Brazil · Documentaries",
      ".channel-card:nth-child(3) .best-for": "Best for club stories, fan culture and the human side of football.",
      ".channel-card:nth-child(4) .channel-copy p": "Spain · Analysis",
      ".channel-card:nth-child(4) .best-for": "Best for global football knowledge, scouting context and tactical depth.",
      ".channel-card:nth-child(5) .channel-copy p": "Brazil · Entertainment",
      ".channel-card:nth-child(5) .best-for": "Best for humor, challenges, interviews and lighter football content.",
      ".channel-card:nth-child(6) .best-for": "Best for official tournament videos, calendar context and global coverage.",
      ".channel-copy a": "Open official channel",
      ".empty-results": "No channels found. Try another search term or filter.",
      ".world-cup .eyebrow": "World Cup 2026 sprint",
      ".world-cup h2": "Turn the World Cup into a growth spike.",
      ".world-cup-copy p:not(.eyebrow)":
        "The opening match is on June 11, 2026 and the final is on July 19. The page should become a daily prep hub with official links, channels by language, team guides and social-ready content ideas.",
      ".solid-link": "Get the weekly plan",
      ".timeline article:nth-child(1) span": "Now",
      ".timeline article:nth-child(1) h3": "Intent guides",
      ".timeline article:nth-child(1) p":
        "Where to find highlights, analysis, the best channels in Portuguese and Spanish, and coverage of favorite teams.",
      ".timeline article:nth-child(2) h3": "Opening match",
      ".timeline article:nth-child(2) p":
        "Update the homepage with a today at the World Cup block, official links and recommendations by time slot.",
      ".timeline article:nth-child(3) p": "Convert traffic into newsletter subscribers, evergreen pages and post-tournament recommendations.",
      ".board-column:nth-child(1) h2": "Pages that capture search demand.",
      ".board-column:nth-child(1) li:nth-child(1)": "Best football channels on YouTube",
      ".board-column:nth-child(1) li:nth-child(2)": "Channels for following World Cup 2026",
      ".board-column:nth-child(1) li:nth-child(3)": "Football channels in Portuguese",
      ".board-column:nth-child(1) li:nth-child(4)": "Tactical analysis channels in Spanish",
      ".board-column:nth-child(2) .eyebrow": "Retention",
      ".board-column:nth-child(2) h2": "Reasons to come back.",
      ".board-column:nth-child(2) li:nth-child(1)": "Weekly email curation",
      ".board-column:nth-child(2) li:nth-child(2)": "Channel of the day",
      ".board-column:nth-child(2) li:nth-child(3)": "Most-clicked channel ranking",
      ".board-column:nth-child(2) li:nth-child(4)": "Form for suggesting channels",
      ".board-column:nth-child(3) .eyebrow": "Monetization",
      ".board-column:nth-child(3) h2": "Grow without breaking trust.",
      ".board-column:nth-child(3) li:nth-child(1)": "Clearly labeled sponsorships",
      ".board-column:nth-child(3) li:nth-child(2)": "Sponsored newsletter slots",
      ".board-column:nth-child(3) li:nth-child(3)": "Legal and relevant affiliate offers",
      ".board-column:nth-child(3) li:nth-child(4)": "Media kit for creators and brands",
      "#newsletter h2": "The 5 best football picks of the week.",
      "#newsletter p:not(.eyebrow)": "Get a short curation of channels, videos and useful guides for watching better football content.",
      '#newsletter label[for="email"]': "Email address",
      "#newsletter button": "Join",
      "#newsletter-note": "No spam. Just football curation.",
      "#sugerir .eyebrow": "Community",
      "#sugerir h2": "Suggest a channel",
      "#sugerir p:not(.eyebrow)": "Use this as an entry point for discovering new creators and growing the site inventory.",
      '#sugerir label[for="channel-suggestion"]': "Suggested channel",
      "#sugerir button": "Suggest",
      "#suggestion-note": "The team reviews suggestions before publishing.",
      ".site-footer p": "Independent curation of legal, official and useful football content.",
      ".site-footer a:nth-child(1)": "Terms",
      ".site-footer a:nth-child(2)": "Privacy",
      ".site-footer a:nth-child(3)": "Contact",
      '.mobile-tabs a[href="#hoje"]': "Today",
      '.mobile-tabs a[href="#canais"]': "Channels"
    },
    placeholders: {
      "#global-search": "Search Brazil, LaLiga, documentaries, analysis...",
      "#email": "you@email.com",
      "#channel-suggestion": "Channel name or link"
    }
  }
};

const applyLanguage = (language) => {
  const nextLanguage = translations[language] ? language : "pt";
  const dictionary = translations[nextLanguage];
  currentLanguage = nextLanguage;
  localStorage.setItem("inspirando-language", nextLanguage);

  document.documentElement.lang = dictionary.lang;
  document.title = dictionary.title;
  document.querySelector('meta[name="description"]')?.setAttribute("content", dictionary.description);

  Object.entries(dictionary.text).forEach(([selector, text]) => {
    document.querySelectorAll(selector).forEach((element) => {
      element.textContent = text;
    });
  });

  Object.entries(dictionary.placeholders).forEach(([selector, text]) => {
    document.querySelector(selector)?.setAttribute("placeholder", text);
  });

  languageButtons.forEach((button) => {
    const isActive = button.dataset.lang === nextLanguage;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });

  updateCountdown();
  renderChannels();
};

const updateCountdown = () => {
  if (!countdownDays) {
    return;
  }

  const now = new Date();
  const diff = copaKickoff.getTime() - now.getTime();

  if (diff <= 0) {
    countdownDays.textContent = translations[currentLanguage].countdownLive;
    return;
  }

  const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
  countdownDays.textContent = days === 1 ? translations[currentLanguage].day : translations[currentLanguage].days(days);
};

const normalize = (value) =>
  value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

const cardMatches = (card, query) => {
  const haystack = normalize(`${card.textContent} ${card.dataset.tags || ""}`);
  const normalizedQuery = normalize(query);
  const matchesSearch = !normalizedQuery || haystack.includes(normalizedQuery);
  const matchesFilter = activeFilter === "all" || haystack.includes(normalize(activeFilter));
  return matchesSearch && matchesFilter;
};

const renderChannels = () => {
  const query = searchInput ? searchInput.value.trim() : "";
  let visibleCount = 0;

  channelCards.forEach((card) => {
    const isVisible = cardMatches(card, query);
    card.hidden = !isVisible;
    if (isVisible) {
      visibleCount += 1;
    }
  });

  if (emptyResults) {
    emptyResults.hidden = visibleCount > 0;
  }
};

const setActiveFilter = (button) => {
  activeFilter = button.dataset.filter || "all";
  filterButtons.forEach((item) => item.classList.toggle("is-active", item === button));
  renderChannels();
};

filterButtons.forEach((button) => {
  button.addEventListener("click", () => setActiveFilter(button));
});

languageButtons.forEach((button) => {
  button.addEventListener("click", () => applyLanguage(button.dataset.lang));
});

if (searchInput) {
  const params = new URLSearchParams(window.location.search);
  const queryParam = params.get("q");
  if (queryParam) {
    searchInput.value = queryParam;
  }

  searchInput.addEventListener("input", renderChannels);
}

if (searchForm) {
  searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    document.getElementById("canais")?.scrollIntoView({ behavior: "smooth", block: "start" });
    renderChannels();
  });
}

const showFormSuccess = (form, message) => {
  const note = form.querySelector(".form-note");
  if (note) {
    note.textContent = message;
  }
  form.reset();
};

if (newsletterForm) {
  newsletterForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const endpoint = newsletterForm.getAttribute("action") || "";

    if (!endpoint) {
      showFormSuccess(newsletterForm, translations[currentLanguage].newsletterMissingEndpoint);
      return;
    }

    const submitButton = newsletterForm.querySelector('button[type="submit"]');
    if (submitButton) {
      submitButton.disabled = true;
    }

    try {
      const payload = Object.fromEntries(new FormData(newsletterForm).entries());
      payload.language = currentLanguage;

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json().catch(() => ({}));

      if (response.status === 503 && data.error === "email_not_configured") {
        showFormSuccess(newsletterForm, translations[currentLanguage].newsletterMissingEndpoint);
        return;
      }

      if (!response.ok) {
        throw new Error("Newsletter submission failed.");
      }

      showFormSuccess(newsletterForm, translations[currentLanguage].newsletterSuccess);
    } catch (error) {
      const note = newsletterForm.querySelector(".form-note");
      if (note) {
        note.textContent = translations[currentLanguage].newsletterError;
      }
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
      }
    }
  });
}

if (suggestionForm) {
  suggestionForm.addEventListener("submit", (event) => {
    event.preventDefault();
    showFormSuccess(suggestionForm, translations[currentLanguage].suggestionSuccess);
  });
}

applyLanguage(currentLanguage);
window.setInterval(updateCountdown, 60000);
