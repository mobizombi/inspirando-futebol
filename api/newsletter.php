<?php
declare(strict_types=1);

header('Content-Type: application/json');

function send_json(int $status_code, array $payload): void
{
    http_response_code($status_code);
    echo json_encode($payload);
    exit;
}

function read_json_body(): array
{
    $raw_body = file_get_contents('php://input');
    if ($raw_body === false || trim($raw_body) === '') {
        return [];
    }

    $decoded = json_decode($raw_body, true);
    if (!is_array($decoded)) {
        send_json(400, ['error' => 'invalid_json']);
    }

    return $decoded;
}

function build_welcome_email(string $language): array
{
    if ($language === 'en') {
        return [
            'subject' => 'Welcome to Inspirando Futebol',
            'html' => '
                <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #111713;">
                    <h1 style="margin: 0 0 12px;">Welcome to Inspirando Futebol</h1>
                    <p>You are on the list for <strong>The 5 best football picks of the week</strong>.</p>
                    <p>We will send short, useful recommendations: official channels, creators, highlights, analysis and World Cup 2026 guides.</p>
                    <p style="margin-top: 24px;">See you on the pitch,<br />Inspirando Futebol</p>
                </div>
            ',
        ];
    }

    return [
        'subject' => 'Bem-vindo ao Inspirando Futebol',
        'html' => '
            <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #111713;">
                <h1 style="margin: 0 0 12px;">Bem-vindo ao Inspirando Futebol</h1>
                <p>Você entrou na lista dos <strong>5 melhores conteúdos de futebol da semana</strong>.</p>
                <p>Vamos enviar recomendações curtas e úteis: canais oficiais, criadores, resumos, análises e guias para a Copa 2026.</p>
                <p style="margin-top: 24px;">Até já,<br />Inspirando Futebol</p>
            </div>
        ',
    ];
}

function post_json(string $url, array $payload, array $headers = []): array
{
    $curl = curl_init($url);
    curl_setopt_array($curl, [
        CURLOPT_POST => true,
        CURLOPT_HTTPHEADER => array_merge(['Content-Type: application/json', 'Accept: application/json'], $headers),
        CURLOPT_POSTFIELDS => json_encode($payload),
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 12,
    ]);

    $body = curl_exec($curl);
    $status = curl_getinfo($curl, CURLINFO_HTTP_CODE);
    $error = curl_error($curl);
    curl_close($curl);

    return [
        'body' => $body,
        'status' => $status,
        'error' => $error,
    ];
}

function send_resend_email(string $api_key, string $from, string $to, string $subject, string $html, ?string $reply_to = null): void
{
    $payload = [
        'from' => $from,
        'to' => $to,
        'subject' => $subject,
        'html' => $html,
    ];

    if ($reply_to !== null && $reply_to !== '') {
        $payload['reply_to'] = $reply_to;
    }

    $result = post_json('https://api.resend.com/emails', $payload, [
        'Authorization: Bearer ' . $api_key,
    ]);

    if ($result['error'] !== '' || $result['status'] < 200 || $result['status'] >= 300) {
        throw new RuntimeException('Resend email failed.');
    }
}

function forward_to_formspree(?string $endpoint, string $email, string $source, string $language): void
{
    if ($endpoint === null || $endpoint === '') {
        return;
    }

    post_json($endpoint, [
        'email' => $email,
        'source' => $source,
        'language' => $language,
    ]);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: POST');
    send_json(405, ['error' => 'method_not_allowed']);
}

$body = read_json_body();
$email = strtolower(trim((string)($body['email'] ?? '')));
$source = trim((string)($body['source'] ?? 'Inspirando Futebol weekly picks'));
$language = ($body['language'] ?? 'pt') === 'en' ? 'en' : 'pt';
$honeypot = trim((string)($body['website'] ?? ''));

if ($honeypot !== '') {
    send_json(200, ['ok' => true]);
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    send_json(400, ['error' => 'invalid_email']);
}

$resend_api_key = getenv('RESEND_API_KEY') ?: '';
$from_email = getenv('NEWSLETTER_FROM_EMAIL') ?: '';
$owner_email = getenv('NEWSLETTER_OWNER_EMAIL') ?: '';
$formspree_endpoint = getenv('FORMSPREE_NEWSLETTER_ENDPOINT') ?: '';

if ($resend_api_key === '' || $from_email === '') {
    send_json(503, ['error' => 'email_not_configured']);
}

$welcome_email = build_welcome_email($language);

try {
    forward_to_formspree($formspree_endpoint, $email, $source, $language);

    send_resend_email(
        $resend_api_key,
        $from_email,
        $email,
        $welcome_email['subject'],
        $welcome_email['html']
    );

    if ($owner_email !== '') {
        send_resend_email(
            $resend_api_key,
            $from_email,
            $owner_email,
            'New Inspirando Futebol newsletter signup',
            '
                <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #111713;">
                    <h1 style="margin: 0 0 12px;">New newsletter signup</h1>
                    <p><strong>Email:</strong> ' . htmlspecialchars($email, ENT_QUOTES, 'UTF-8') . '</p>
                    <p><strong>Language:</strong> ' . htmlspecialchars($language, ENT_QUOTES, 'UTF-8') . '</p>
                    <p><strong>Source:</strong> ' . htmlspecialchars($source, ENT_QUOTES, 'UTF-8') . '</p>
                </div>
            ',
            $email
        );
    }

    send_json(200, ['ok' => true]);
} catch (Throwable $error) {
    send_json(500, ['error' => 'email_send_failed']);
}
