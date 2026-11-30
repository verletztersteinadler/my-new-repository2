<?php
declare(strict_types=1);
if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit(1);
}
require_once __DIR__ . '/notify.php';

$config = kotlyMailConfig();
if (!$config) {
    fwrite(STDERR, "Private SMTP config missing or invalid: " . kotlyPrivatePath() . "/mail-config.php\n");
    exit(1);
}
$folder = kotlyPrivatePath() . '/leads';
if (!is_dir($folder)) exit(0);
$sent = 0;
foreach (glob($folder . '/*.json') ?: [] as $file) {
    $lead = json_decode((string) file_get_contents($file), true);
    if (!is_array($lead) || ($lead['delivery'] ?? '') === 'sent') continue;
    try {
        kotlySendLead($lead, $config);
        $lead['delivery'] = 'sent';
        $lead['sent_at'] = gmdate('c');
        kotlyWriteLead($file, $lead);
        $sent++;
    } catch (Throwable $error) {
        fwrite(STDERR, 'retry failed for ' . ($lead['lead_id'] ?? basename($file)) . ': ' . $error->getMessage() . "\n");
    }
}
echo "retry: sent=$sent\n";
