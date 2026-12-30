<?php

namespace Tests\Feature;

use App\Models\Location;
use App\Models\QuoteRequest;
use App\Models\QuoteRequestItem;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Feature\Support\AdminAuth;
use Tests\TestCase;

class QuotesTest extends TestCase
{
    use RefreshDatabase, AdminAuth;

    public function test_public_can_submit_quote(): void
    {
        $res = $this->postJson('/api/quotes', [
            'source' => 'cotizador',
            'name_role' => 'Ana - Compras',
            'email' => 'ana@acme.cl',
            'details' => 'Cotizar equipo X',
            'items' => [
                ['product_name' => 'Torq Demo'],
                ['product_name' => 'Otro'],
            ],
        ])
            ->assertCreated()
            ->assertJsonStructure(['id']);

        $id = $res->json('id');
        $this->assertDatabaseHas('quote_requests', ['id' => $id, 'email' => 'ana@acme.cl', 'status' => 'nueva']);
        $this->assertSame(2, QuoteRequestItem::where('request_id', $id)->count());
    }

    public function test_honeypot_rejects_bots(): void
    {
        $this->postJson('/api/quotes', [
            'source' => 'cotizador',
            'name_role' => 'Bot',
            'email' => 'bot@spam.cl',
            'website' => 'http://spam.cl',
        ])->assertStatus(422);

        $this->assertDatabaseCount('quote_requests', 0);
    }

    public function test_rate_limit_per_email(): void
    {
        config()->set('app.env', 'production');
        for ($i = 0; $i < 5; $i++) {
            $this->postJson('/api/quotes', [
                'source' => 'cotizador',
                'name_role' => "User $i",
                'email' => 'same@test.cl',
            ])->assertCreated();
        }
        $this->postJson('/api/quotes', [
            'source' => 'cotizador',
            'name_role' => 'User 6',
            'email' => 'same@test.cl',
        ])->assertStatus(429);
    }

    public function test_invalid_email_rejected(): void
    {
        $this->postJson('/api/quotes', [
            'source' => 'cotizador',
            'name_role' => 'Ana',
            'email' => 'not-an-email',
        ])->assertStatus(422);
    }

    public function test_staff_can_list_quotes(): void
    {
        QuoteRequest::create([
            'source' => 'cotizador',
            'name_role' => 'A',
            'email' => 'a@a.cl',
            'status' => 'nueva',
            'created_at' => now(),
        ]);
        $this->actingAsRole('editor');
        $this->getJson('/api/quotes')
            ->assertOk()
            ->assertJsonPath('data.total', 1);
    }

    public function test_status_change_sets_response_timestamps(): void
    {
        $q = QuoteRequest::create([
            'source' => 'cotizador',
            'name_role' => 'A',
            'email' => 'a@a.cl',
            'status' => 'nueva',
            'created_at' => now(),
        ]);
        $this->actingAsRole('editor');
        $this->patchJson("/api/quotes/{$q->id}", ['status' => 'en_gestion'])
            ->assertOk()
            ->assertJsonPath('data.status', 'en_gestion');
        $this->assertNotNull($q->fresh()->first_response_at);
        $this->assertNotNull($q->fresh()->status_changed_at);
    }

    public function test_only_admin_can_delete_quote(): void
    {
        $q = QuoteRequest::create([
            'source' => 'cotizador', 'name_role' => 'A', 'email' => 'a@a.cl',
            'status' => 'nueva', 'created_at' => now(),
        ]);
        $this->actingAsRole('editor');
        $this->deleteJson("/api/quotes/{$q->id}")->assertStatus(403);

        $this->actingAsRole('admin');
        $this->deleteJson("/api/quotes/{$q->id}")->assertOk();
    }
}
