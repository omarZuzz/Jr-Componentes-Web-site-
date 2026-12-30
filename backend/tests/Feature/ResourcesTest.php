<?php

namespace Tests\Feature;

use App\Models\Ally;
use App\Models\Brand;
use App\Models\CaseCategory;
use App\Models\CaseStudy;
use App\Models\HeroSlide;
use App\Models\Location;
use App\Models\ProductCategory;
use App\Models\SiteSetting;
use App\Models\Video;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Feature\Support\AdminAuth;
use Tests\TestCase;

class ResourcesTest extends TestCase
{
    use RefreshDatabase, AdminAuth;

    public function test_public_endpoints_hide_unpublished(): void
    {
        Brand::create(['name' => 'Pub', 'slug' => 'pub', 'sort_order' => 1, 'published' => true]);
        Brand::create(['name' => 'Draft', 'slug' => 'draft', 'sort_order' => 2, 'published' => false]);
        $this->assertCount(1, $this->getJson('/api/brands')->json('data'));

        ProductCategory::create(['name' => 'A', 'slug' => 'a', 'published' => true]);
        ProductCategory::create(['name' => 'B', 'slug' => 'b', 'published' => false]);
        $this->assertCount(1, $this->getJson('/api/categories')->json('data'));

        Ally::create(['name' => 'X', 'title' => 'Aliado', 'published' => true]);
        Ally::create(['name' => 'Y', 'title' => 'Draft', 'published' => false]);
        $this->assertCount(1, $this->getJson('/api/allies')->json('data'));

        Video::create(['title' => 'V1', 'video_url' => 'https://x', 'published' => true]);
        Video::create(['title' => 'V2', 'video_url' => 'https://x', 'published' => false]);
        $this->assertCount(1, $this->getJson('/api/videos')->json('data'));

        Location::create(['city' => 'Stgo', 'published' => true]);
        Location::create(['city' => 'VLP', 'published' => false]);
        $this->assertCount(1, $this->getJson('/api/locations')->json('data'));

        HeroSlide::create(['image_path' => 'a.webp', 'published' => true]);
        HeroSlide::create(['image_path' => 'b.webp', 'published' => false]);
        $this->assertCount(1, $this->getJson('/api/hero-slides')->json('data'));
    }

    public function test_cases_and_categories(): void
    {
        $cat = CaseCategory::create(['name' => 'Minería', 'slug' => 'mineria', 'published' => true]);
        CaseStudy::create(['client_name' => 'Codelco', 'category_id' => $cat->id, 'published' => true]);
        CaseStudy::create(['client_name' => 'Secret', 'published' => false]);

        $this->assertCount(1, $this->getJson('/api/cases')->json('data'));
        $this->assertCount(1, $this->getJson('/api/case-categories')->json('data'));
    }

    public function test_settings_singleton(): void
    {
        SiteSetting::singleton()->update(['hero_tagline' => 'Hola']);
        $this->getJson('/api/settings')
            ->assertOk()
            ->assertJsonPath('data.hero_tagline', 'Hola');
    }

    public function test_staff_updates_settings(): void
    {
        SiteSetting::singleton();
        $this->actingAsRole('editor');
        $this->patchJson('/api/settings', ['hero_tagline' => 'Nuevo'])
            ->assertOk()
            ->assertJsonPath('data.hero_tagline', 'Nuevo');
    }

    public function test_admin_endpoints_require_admin_role(): void
    {
        $brand = Brand::create(['name' => 'X', 'slug' => 'x']);
        $this->actingAsRole('editor');
        $this->deleteJson("/api/brands/{$brand->id}")->assertStatus(403);
    }
}
