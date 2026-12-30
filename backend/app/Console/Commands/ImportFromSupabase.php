<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use PDO;
use Throwable;

/**
 * Copia la data de un proyecto Supabase (PostgreSQL) a la BD MySQL
 * configurada por defecto, preservando UUIDs y orden de FKs.
 *
 * Uso:
 *   php artisan supabase:import \
 *     --pg-url="postgresql://postgres:PASSWORD@db.<ref>.supabase.co:5432/postgres" \
 *     [--truncate]          # vacia las tablas MySQL antes de insertar
 *     [--only=products,brands]  # sublista separada por comas
 *     [--skip-quotes]       # ignora quote_requests y items
 *
 * Qué NO hace:
 *   - No crea admins (sus password_hash de Supabase/GoTrue no son compatibles).
 *   - No descarga archivos del Storage (usar scripts/download-supabase-storage.sh).
 */
class ImportFromSupabase extends Command
{
    protected $signature = 'supabase:import
        {--pg-url= : DSN de PostgreSQL de Supabase (ver Project Settings -> Database -> Connection string)}
        {--truncate : vacia las tablas MySQL antes de copiar}
        {--only= : lista separada por comas con los nombres de tabla a importar}
        {--skip-quotes : omite quote_requests y quote_request_items}
        {--no-ssl : desactiva SSL (uso local con postgres temporal)}
        {--chunk=500 : filas por lote al insertar}';

    protected $description = 'Importa productos, fotos, aliados, cases, etc. desde un proyecto Supabase a MySQL.';

    /**
     * Orden FK estricto. No cambiar sin revisar las foreign keys.
     * Cada entry: tabla => [columnas a copiar] (sin created_at/updated_at para
     * dejar que MySQL ponga timestamps actuales al importar).
     */
    private const TABLES = [
        'product_categories' => ['id','name','slug','sort_order','published','created_at','updated_at'],
        'brands'             => ['id','name','slug','logo_path','sort_order','published','created_at','updated_at'],
        'products'           => [
            'id','name','model','slug','category_id','brand_id',
            'short_description','long_description','modes','technology','product_group',
            'capacity_tons','has_torque_units','key_specs','chips','featured_banner',
            'torque_min_nm','torque_max_nm','drive_size','rpm','precision','weight_kg',
            'actuation','safety_cert','calibration','dimensions','air_consumption',
            'extra_specs','applications','includes','datasheet_path','calibration_cert_path',
            'in_stock','featured','sort_order','published','created_at','updated_at',
        ],
        'product_photos'     => ['id','product_id','path','alt','sort_order','is_main','created_at','updated_at'],
        'case_categories'    => ['id','name','slug','sort_order','published','created_at','updated_at'],
        'cases'              => ['id','client_name','sector','category_id','description','logo_path','sort_order','published','created_at','updated_at'],
        'allies'             => ['id','name','logo_path','title','description','cta_label','cta_url','sort_order','published','created_at','updated_at'],
        'videos'             => ['id','title','poster_path','video_path','video_url','sort_order','published','created_at','updated_at'],
        'locations'          => ['id','city','address','note','email','phone','maps_url','sort_order','published','created_at','updated_at'],
        'hero_slides'        => ['id','image_path','title','tagline','cta_label','sort_order','published','created_at','updated_at'],
        'site_settings'      => ['id','whatsapp','phone','sales_email','requests_email','instagram_url','facebook_url','linkedin_url','hero_tagline','hero_cta','finder_title','finder_subtitle','allies_title','footer_tagline','updated_at'],
        'quote_requests'     => ['id','source','modality','location_id','branch_name_snapshot','rut','name_role','phone','email','company','region','city','subject','details','status','admin_notes','status_changed_at','first_response_at','created_at'],
        'quote_request_items'=> ['id','request_id','product_id','product_name_snapshot','sort_order','created_at'],
    ];

    /** Columnas JSON (psql ya las entrega como texto JSON válido). */
    private const JSON_COLUMNS = [
        'modes','key_specs','chips','extra_specs','applications','includes',
    ];

    /** Columnas booleanas (pg devuelve bool nativo; forzamos 0/1). */
    private const BOOL_COLUMNS = [
        'published','featured','featured_banner','in_stock','has_torque_units','is_main',
    ];

    /**
     * Columnas NOT NULL por tabla: si tras normalizar quedan null,
     * la fila se descarta con un warning (ej: foto con path en data URL).
     */
    private const REQUIRED_NOT_NULL = [
        'product_photos' => ['path','product_id'],
        'hero_slides'    => ['image_path'],
    ];

    /**
     * Defaults a aplicar en MySQL cuando la columna NO existe en el origen
     * (por ejemplo, columnas que agregamos despues en el schema Laravel).
     */
    private const DEFAULTS_WHEN_MISSING = [
        'key_specs'       => '[]',
        'chips'           => '[]',
        'extra_specs'     => '[]',
        'applications'    => '[]',
        'includes'        => '[]',
        'has_torque_units'=> 1,
        'featured_banner' => 0,
    ];

    public function handle(): int
    {
        $pgUrl = (string) $this->option('pg-url');
        if ($pgUrl === '') {
            $this->error('Falta --pg-url. Tómalo de Supabase: Project Settings → Database → Connection string (URI).');
            return self::FAILURE;
        }

        if (! extension_loaded('pdo_pgsql')) {
            $this->error('La extensión pdo_pgsql no está instalada en este contenedor PHP.');
            return self::FAILURE;
        }

        $pg = $this->openPg($pgUrl);
        if (! $pg) return self::FAILURE;

        $only = array_filter(array_map('trim', explode(',', (string) $this->option('only'))));
        $skipQuotes = (bool) $this->option('skip-quotes');
        $truncate = (bool) $this->option('truncate');
        $chunk = max(50, (int) $this->option('chunk'));

        $this->info('Conectado a Supabase. Iniciando import.');

        DB::statement('SET FOREIGN_KEY_CHECKS=0');

        foreach (self::TABLES as $table => $cols) {
            if ($only && ! in_array($table, $only, true)) continue;
            if ($skipQuotes && str_starts_with($table, 'quote_')) continue;

            $this->line("─── {$table} ───");

            if ($truncate) {
                DB::table($table)->truncate();
                $this->line("  truncate OK");
            }

            try {
                $this->importTable($pg, $table, $cols, $chunk);
            } catch (Throwable $e) {
                $this->error("  FALLO en {$table}: {$e->getMessage()}");
                DB::statement('SET FOREIGN_KEY_CHECKS=1');
                return self::FAILURE;
            }
        }

        DB::statement('SET FOREIGN_KEY_CHECKS=1');
        $this->info('Listo. Revisa /storage/app/public/<bucket> para los archivos.');
        return self::SUCCESS;
    }

    private function openPg(string $url): ?PDO
    {
        $p = parse_url($url);
        if (! $p || ! isset($p['host'], $p['user'])) {
            $this->error('DSN inválido. Debe ser postgresql://USER:PASS@HOST:PORT/DBNAME');
            return null;
        }
        $db = ltrim($p['path'] ?? '/postgres', '/');
        $port = $p['port'] ?? 5432;
        // sslmode=prefer: requerido por Supabase, aceptado por un pg local sin SSL.
        $sslmode = $this->option('no-ssl') ? 'disable' : 'prefer';
        $dsn = "pgsql:host={$p['host']};port={$port};dbname={$db};sslmode={$sslmode}";
        try {
            return new PDO($dsn, urldecode($p['user']), urldecode($p['pass'] ?? ''), [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            ]);
        } catch (Throwable $e) {
            $this->error('No pude conectar a Supabase: ' . $e->getMessage());
            return null;
        }
    }

    private function importTable(PDO $pg, string $table, array $cols, int $chunk): void
    {
        // Columnas realmente presentes en el origen (Supabase evoluciono
        // menos que el schema MySQL; filtramos las que faltan y rellenamos
        // con defaults al insertar).
        $available = $this->columnsPresentInPg($pg, $table);
        $toSelect = array_values(array_intersect($cols, $available));
        $missing = array_values(array_diff($cols, $available));
        if ($missing) {
            $this->line('  faltan en pg: ' . implode(', ', $missing));
        }

        $colList = implode(', ', array_map(fn ($c) => "\"{$c}\"", $toSelect));
        $stmt = $pg->query("SELECT {$colList} FROM public.{$table}");

        $buffer = [];
        $total = 0;
        $skipped = 0;
        $required = self::REQUIRED_NOT_NULL[$table] ?? [];

        while ($row = $stmt->fetch()) {
            foreach ($missing as $col) {
                $row[$col] = self::DEFAULTS_WHEN_MISSING[$col] ?? null;
            }
            $row = $this->normalize($row);
            foreach ($required as $col) {
                if (($row[$col] ?? null) === null) {
                    $skipped++;
                    continue 2;
                }
            }
            $buffer[] = $row;
            if (count($buffer) >= $chunk) {
                DB::table($table)->insert($buffer);
                $total += count($buffer);
                $buffer = [];
            }
        }
        if ($buffer) {
            DB::table($table)->insert($buffer);
            $total += count($buffer);
        }

        $this->line("  {$total} filas copiadas" . ($skipped ? " (descartadas: {$skipped})" : ''));
    }

    /** Lista de columnas realmente existentes en la tabla pg. */
    private function columnsPresentInPg(PDO $pg, string $table): array
    {
        $stmt = $pg->prepare(
            "SELECT column_name FROM information_schema.columns
             WHERE table_schema = 'public' AND table_name = :t"
        );
        $stmt->execute([':t' => $table]);
        return array_column($stmt->fetchAll(), 'column_name');
    }

    /** Normaliza tipos pg → MySQL (bool → 0/1, json queda como string, timestamps TZ → UTC). */
    private function normalize(array $row): array
    {
        foreach (self::BOOL_COLUMNS as $col) {
            if (array_key_exists($col, $row) && $row[$col] !== null) {
                $row[$col] = ($row[$col] === true || $row[$col] === 't' || $row[$col] === 1 || $row[$col] === '1') ? 1 : 0;
            }
        }
        foreach (self::JSON_COLUMNS as $col) {
            if (! array_key_exists($col, $row)) continue;
            $v = $row[$col];
            if ($v === null || $v === '') { $row[$col] = '[]'; continue; }
            // Si parece literal pg array ({a,b,c}) y no JSON valido, convertirlo.
            if (is_string($v) && str_starts_with($v, '{') && str_ends_with($v, '}')
                && json_decode($v) === null && json_last_error() !== JSON_ERROR_NONE) {
                $inner = substr($v, 1, -1);
                $items = $inner === '' ? [] : array_map(
                    fn ($s) => trim($s, " \t\n\r\0\x0B\""),
                    str_getcsv($inner)
                );
                $row[$col] = json_encode($items, JSON_UNESCAPED_UNICODE);
            }
        }
        // Normalizar timestamps TZ → "Y-m-d H:i:s" (UTC).
        foreach ($row as $k => $v) {
            if (is_string($v) && preg_match('/^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}:\d{2}/', $v)) {
                try {
                    $row[$k] = (new \DateTimeImmutable($v))->setTimezone(new \DateTimeZone('UTC'))->format('Y-m-d H:i:s');
                } catch (\Throwable) { /* dejar tal cual si no parsea */ }
            }
        }
        // Rechazar data URLs en columnas de path (no son paths validos).
        foreach (['logo_path','image_path','path','poster_path','video_path','datasheet_path','calibration_cert_path'] as $k) {
            if (isset($row[$k]) && is_string($row[$k]) && str_starts_with($row[$k], 'data:')) {
                $row[$k] = null;
            }
        }
        return $row;
    }
}
