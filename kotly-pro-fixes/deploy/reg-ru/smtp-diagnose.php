<?php
declare(strict_types=1);
if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit(1);
}
$root = $argv[1] ?? '';
if ($root === '' || !is_file($root . '/api/v1/_server/notify.php')) {
    fwrite(STDERR, "Usage: php smtp-diagnose.php /absolute/site/document/root [--send]\n");
    exit(2);
}
require_once $root . '/api/v1/_server/notify.php';
echo 'PHP: ' . PHP_VERSION . PHP_EOL;
foreach (['json', 'openssl'] as $extension) {
    echo $extension . ': ' . (extension_loaded($extension) ? 'OK' : 'MISSING') . PHP_EOL;
    if (!extension_loaded($extension)) exit(1);
}
$config = kotlyMailConfig();
if (!$config) {
    fwrite(STDERR, "Private SMTP config missing or invalid: " . kotlyPrivatePath() . "/mail-config.php\n");
    exit(1);
}
echo 'Private config found outside public root' . PHP_EOL;
echo 'SMTP server: ' . $config['smtp_host'] . ':' . (int) $config['smtp_port'] . ' (' . strtoupper((string) $config['smtp_secure']) . ')' . PHP_EOL;
echo 'Authentication: configured (password is not displayed)' . PHP_EOL;
$host = (($config['smtp_secure'] ?? 'ssl') === 'ssl' ? 'ssl://' : '') . $config['smtp_host'];
try {
    $smtp = fsockopen($host, (int) $config['smtp_port'], $errno, $errstr, 12);
    if (!$smtp) throw new RuntimeException('TCP connection or TLS handshake failed');
    stream_set_timeout($smtp, 12);
    $read = fn () => fgets($smtp, 515);
    $read();
    fwrite($smtp, "EHLO kotly.pro\r\n");
    while (($line = $read()) !== false && (strlen($line) >= 4 && $line[3] === '-')) {
    }
    if (($config['smtp_secure'] ?? 'ssl') === 'tls') {
        fwrite($smtp, "STARTTLS\r\n");
        $resp = $read();
        if (!str_starts_with((string) $resp, '220')) throw new RuntimeException('SMTP STARTTLS negotiation failed');
        if (!stream_socket_enable_crypto($smtp, true, STREAM_CRYPTO_METHOD_TLS_CLIENT)) {
            throw new RuntimeException('SMTP TLS certificate verification failed');
        }
        fwrite($smtp, "EHLO kotly.pro\r\n");
        while (($line = $read()) !== false && (strlen($line) >= 4 && $line[3] === '-')) {
        }
    }
    fwrite($smtp, "QUIT\r\n");
    fclose($smtp);
    echo "SMTP connection and TLS certificate: OK\n";
} catch (Throwable $e) {
    fclose($smtp ?? null);
    fwrite(STDERR, "SMTP TLS connectivity: FAILED. Check host, port, certificate, firewall\n");
    exit(1);
}
if (in_array('--send', $argv, true)) {
    $lead = [
        'lead_id' => 'TEST-' . gmdate('Ymd-His'),
        'created_at' => gmdate('c'),
        'name' => 'kotly.pro SMTP self-test',
        'phone' => 'not applicable',
        'email' => '',
        'organization' => '',
        'city' => '',
        'comment' => 'Mail configuration check after site publication.',
        'series_id' => '',
        'size_id' => '',
        'category_id' => '',
        'page_url' => 'https://kotly.pro',
        'consent_version' => 'smtp-self-test',
    ];
    try {
        kotlySendLead($lead, $config);
        echo "SMTP: message accepted by outgoing server. Verify reception in mailbox.\n";
    } catch (Throwable $e) {
        fwrite(STDERR, "SMTP authentication/delivery: FAILED. Check mailbox credentials and outgoing limits\n");
        exit(1);
    }
}
