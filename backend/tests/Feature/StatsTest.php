<?php

namespace Tests\Feature;

use App\Models\Brand;
use App\Models\Product;
use App\Models\QuoteRequest;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Feature\Support\AdminAuth;
use Tests\TestCase;

class StatsTest extends TestCase
{
    use RefreshDatabase, AdminAuth;

    public function test_stats_require_auth(): void
    {
        $this->getJson('/api/stats')->assertStatus(401);
    }

    public function test_stats_count_everything(): void
    {
        Brand::create(['name' => 'X', 'slug' => 'x']);
        Product::create([
            'name' => 'A', 'slug' => 'a', 'modes' => ['venta'],
            'key_specs' => [], 'chips' => [], 'extra_specs' => [],
            'applications' => [], 'includes' => [], 'published' => true,
        ]);
        QuoteRequest::create(['source' => 'cotizador', 'name_role' => 'A', 'email' => 'a@a.cl', 'status' => 'nueva', 'created_at' => now()]);
        QuoteRequest::create(['source' => 'cotizador', 'name_role' => 'B', 'email' => 'b@a.cl', 'status' => 'cerrada', 'created_at' => now()]);

        $this->actingAsRole('editor');
        $res = $this->getJson('/api/stats')->assertOk();
        $this->assertSame(1, $res->json('data.products.total'));
        $this->assertSame(1, $res->json('data.brands'));
        $this->assertSame(2, $res->json('data.quotes.total'));
        $this->assertSame(1, $res->json('data.quotes.nuevas'));
    }

    public function test_new_quotes_count(): void
    {
        QuoteRequest::create(['source' => 'cotizador', 'name_role' => 'A', 'email' => 'a@a.cl', 'status' => 'nueva', 'created_at' => now()]);
        QuoteRequest::create(['source' => 'cotizador', 'name_role' => 'B', 'email' => 'b@a.cl', 'status' => 'nueva', 'created_at' => now()]);
        QuoteRequest::create(['source' => 'cotizador', 'name_role' => 'C', 'email' => 'c@a.cl', 'status' => 'cerrada', 'created_at' => now()]);

        $this->actingAsRole('editor');
        $this->getJson('/api/quotes/new-count')
            ->assertOk()
            ->assertJsonPath('data.count', 2);
    }
}
