<?php

namespace Tests\Feature;

use App\Models\Brand;
use App\Models\Product;
use App\Models\ProductCategory;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Feature\Support\AdminAuth;
use Tests\TestCase;

class ProductsTest extends TestCase
{
    use RefreshDatabase, AdminAuth;

    public function test_public_listing_only_includes_published(): void
    {
        Product::create($this->payload(['slug' => 'pub', 'published' => true]));
        Product::create($this->payload(['slug' => 'draft', 'published' => false]));

        $res = $this->getJson('/api/products');
        $res->assertOk();
        $slugs = collect($res->json('data'))->pluck('slug')->all();
        $this->assertContains('pub', $slugs);
        $this->assertNotContains('draft', $slugs);
    }

    public function test_show_by_slug_returns_product(): void
    {
        Product::create($this->payload(['slug' => 'equipo-1', 'name' => 'Equipo 1', 'published' => true]));
        $this->getJson('/api/products/equipo-1')
            ->assertOk()
            ->assertJsonPath('data.slug', 'equipo-1')
            ->assertJsonPath('data.name', 'Equipo 1');
    }

    public function test_show_hides_unpublished_from_public(): void
    {
        Product::create($this->payload(['slug' => 'secret', 'published' => false]));
        $this->getJson('/api/products/secret')->assertStatus(404);
    }

    public function test_staff_can_see_unpublished_product_by_slug(): void
    {
        Product::create($this->payload(['slug' => 'secret', 'published' => false]));
        $this->actingAsRole('editor');
        $this->getJson('/api/products/secret')
            ->assertOk()
            ->assertJsonPath('data.slug', 'secret')
            ->assertJsonPath('data.published', false);
    }

    public function test_client_cannot_force_product_id(): void
    {
        $this->actingAsRole('admin');
        $forced = '00000000-0000-0000-0000-000000000001';
        $res = $this->postJson('/api/products', $this->payload([
            'slug' => 'forced',
            'id' => $forced,
        ]))->assertCreated();
        $this->assertNotSame($forced, $res->json('data.id'));
    }

    public function test_staff_can_create_and_update_product(): void
    {
        $this->actingAsRole('editor');
        $create = $this->postJson('/api/products', $this->payload(['slug' => 'nuevo', 'name' => 'Nuevo']))
            ->assertCreated()
            ->assertJsonPath('data.slug', 'nuevo');
        $id = $create->json('data.id');

        $this->patchJson("/api/products/$id", ['name' => 'Renombrado', 'slug' => 'nuevo', 'modes' => ['venta']])
            ->assertOk()
            ->assertJsonPath('data.name', 'Renombrado');
    }

    public function test_editor_cannot_delete_product(): void
    {
        $p = Product::create($this->payload(['slug' => 'x']));
        $this->actingAsRole('editor');
        $this->deleteJson("/api/products/{$p->id}")->assertStatus(403);
    }

    public function test_admin_can_delete_product(): void
    {
        $p = Product::create($this->payload(['slug' => 'x']));
        $this->actingAsRole('admin');
        $this->deleteJson("/api/products/{$p->id}")->assertOk();
        $this->assertDatabaseMissing('products', ['id' => $p->id]);
    }

    public function test_guest_cannot_create_product(): void
    {
        $this->postJson('/api/products', $this->payload(['slug' => 'x']))->assertStatus(401);
    }

    private function payload(array $overrides = []): array
    {
        return array_merge([
            'name' => 'Torq Demo',
            'slug' => 'torq-' . uniqid(),
            'modes' => ['venta'],
            'key_specs' => [],
            'chips' => [],
            'extra_specs' => [],
            'applications' => [],
            'includes' => [],
            'sort_order' => 1,
            'published' => true,
        ], $overrides);
    }
}
