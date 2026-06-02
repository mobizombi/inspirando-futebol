const RESEND_API_URL = "https://api.resend.com/emails";

const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const readJsonBody = async (request) => {
  if (request.body && typeof request.body === "object") {
    return request.body;
  }

  return new Promise((resolve, reject) => {
    let body = "";
    request.on("data", (chunk) => {
      body += chunk;
    });
    request.on("end", () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (error) {
        reject(error);
      }
    });
    request.on("error", reject);
  });
};

const sendJson = (response, statusCode, payload) => {
  response.statusCode = statusCode;
  response.setHeader("Content-Type", "application/json");
  response.end(JSON.stringify(payload));
};

const buildWelcomeEmail = ({ language }) => {
  if (language === "en") {
    return {
      subject: "Welcome to Inspirando Futebol",
      html: `
        <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #111713;">
          <h1 style="margin: 0 0 12px;">Welcome to Inspirando Futebol</h1>
          <p>You are on the list for <strong>The 5 best football picks of the week</strong>.</p>
          <p>We will send short, useful recommendations: official channels, creators, highlights, analysis and World Cup 2026 guides.</p>
          <p style="margin-top: 24px;">See you on the pitch,<br />Inspirando Futebol</p>
        </div>
      `
    };
  }

  return {
    subject: "Bem-vindo ao Inspirando Futebol",
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #111713;">
        <h1 style="margin: 0 0 12px;">Bem-vindo ao Inspirando Futebol</h1>
        <p>Você entrou na lista dos <strong>5 melhores conteúdos de futebol da semana</strong>.</p>
        <p>Vamos enviar recomendações curtas e úteis: canais oficiais, criadores, resumos, análises e guias para a Copa 2026.</p>
        <p style="margin-top: 24px;">Até já,<br />Inspirando Futebol</p>
      </div>
    `
  };
};

const sendResendEmail = async ({ apiKey, from, to, subject, html, replyTo }) => {
  const response = await fetch(RESEND_API_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      from,
      to,
      subject,
      html,
      reply_to: replyTo
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Resend failed: ${response.status} ${errorText}`);
  }

  return response.json();
};

const forwardToFormspree = async ({ endpoint, email, source, language }) => {
  if (!endpoint) {
    return;
  }

  await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json"
    },
    body: JSON.stringify({
      email,
      source,
      language
    })
  });
};

module.exports = async (request, response) => {
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    sendJson(response, 405, { error: "method_not_allowed" });
    return;
  }

  let body;
  try {
    body = await readJsonBody(request);
  } catch (error) {
    sendJson(response, 400, { error: "invalid_json" });
    return;
  }

  const email = String(body.email || "").trim().toLowerCase();
  const source = String(body.source || "Inspirando Futebol weekly picks").trim();
  const language = body.language === "en" ? "en" : "pt";
  const honeypot = String(body.website || "").trim();

  if (honeypot) {
    sendJson(response, 200, { ok: true });
    return;
  }

  if (!isValidEmail(email)) {
    sendJson(response, 400, { error: "invalid_email" });
    return;
  }

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.NEWSLETTER_FROM_EMAIL;
  const ownerEmail = process.env.NEWSLETTER_OWNER_EMAIL;
  const formspreeEndpoint = process.env.FORMSPREE_NEWSLETTER_ENDPOINT;

  if (!apiKey || !from) {
    sendJson(response, 503, { error: "email_not_configured" });
    return;
  }

  const welcomeEmail = buildWelcomeEmail({ language });

  try {
    await forwardToFormspree({
      endpoint: formspreeEndpoint,
      email,
      source,
      language
    });

    await sendResendEmail({
      apiKey,
      from,
      to: email,
      subject: welcomeEmail.subject,
      html: welcomeEmail.html
    });

    if (ownerEmail) {
      await sendResendEmail({
        apiKey,
        from,
        to: ownerEmail,
        replyTo: email,
        subject: "New Inspirando Futebol newsletter signup",
        html: `
          <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #111713;">
            <h1 style="margin: 0 0 12px;">New newsletter signup</h1>
            <p><strong>Email:</strong> ${escapeHtml(email)}</p>
            <p><strong>Language:</strong> ${escapeHtml(language)}</p>
            <p><strong>Source:</strong> ${escapeHtml(source)}</p>
          </div>
        `
      });
    }

    sendJson(response, 200, { ok: true });
  } catch (error) {
    sendJson(response, 500, { error: "email_send_failed" });
  }
};
