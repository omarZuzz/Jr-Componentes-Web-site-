<?php
/**
 * Rescata fotos de producto guardadas como data:<mime>;base64,<...> en pg,
 * las escribe como archivos reales en storage/app/public/products/<uuid>.<ext>
 * y crea la fila product_photos en MySQL con el path real.
 *
 * Uso (dentro del contenedor php):
 *   php scripts/rescue-datauri-photos.php postgresql://postgres:tmppass@jr-pg-tmp:5432/postgres
 */

require __DIR__ . '/../vendor/autoload.php';
$app = require __DIR__ . '/../bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

$pgUrl = $argv[1] ?? null;
if (! $pgUrl) { fwrite(STDERR, "falta DSN pg\n"); exit(1); }

$p = parse_url($pgUrl);
$dsn = "pgsql:host={$p['host']};port=" . ($p['port'] ?? 5432) . ";dbname=" . ltrim($p['path'], '/') . ";sslmode=prefer";
$pg = new PDO($dsn, $p['user'], $p['pass'] ?? '', [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
]);

$rows = $pg->query(
    "SELECT id, product_id, path, alt, is_main, sort_order, created_at, updated_at
     FROM public.product_photos
     WHERE path LIKE 'data:%'"
)->fetchAll();

$publicDir = __DIR__ . '/../storage/app/public/products';
if (! is_dir($publicDir)) mkdir($publicDir, 0755, true);

$rescued = 0;
foreach ($rows as $r) {
    if (! preg_match('#^data:(image/[a-z]+);base64,(.+)$#', $r['path'], $m)) {
        echo "skip  {$r['id']} (no es data:image)\n"; continue;
    }
    $mime = $m[1];
    $bin = base64_decode($m[2], true);
    if ($bin === false) { echo "skip  {$r['id']} (base64 malo)\n"; continue; }

    $ext = match ($mime) {
        'image/webp' => 'webp', 'image/png' => 'png',
        'image/jpeg' => 'jpg',  'image/gif' => 'gif',
        default => 'bin',
    };
    $name = Str::uuid()->toString() . '.' . $ext;
    $relPath = "products/{$name}";
    file_put_contents("{$publicDir}/{$name}", $bin);

    // Preservar timestamps y flags, pero nueva uuid de row para no chocar.
    DB::table('product_photos')->insert([
        'id'         => (string) Str::uuid(),
        'product_id' => $r['product_id'],
        'path'       => $relPath,
        'alt'        => $r['alt'],
        'is_main'    => $r['is_main'] === 't' || $r['is_main'] === true ? 1 : 0,
        'sort_order' => (int) $r['sort_order'],
        'created_at' => (new DateTimeImmutable($r['created_at']))->setTimezone(new DateTimeZone('UTC'))->format('Y-m-d H:i:s'),
        'updated_at' => (new DateTimeImmutable($r['updated_at']))->setTimezone(new DateTimeZone('UTC'))->format('Y-m-d H:i:s'),
    ]);
    echo "ok    {$relPath}  (" . strlen($bin) . " bytes)\n";
    $rescued++;
}

echo "\nRescatadas: {$rescued}\n";
