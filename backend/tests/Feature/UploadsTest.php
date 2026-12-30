<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\Feature\Support\AdminAuth;
use Tests\TestCase;

class UploadsTest extends TestCase
{
    use RefreshDatabase, AdminAuth;

    public function test_staff_uploads_image_to_valid_bucket(): void
    {
        Storage::fake('public');
        $this->actingAsRole('editor');

        $file = UploadedFile::fake()->image('photo.png', 400, 400);
        $res = $this->postJson('/api/uploads/products', ['file' => $file])
            ->assertCreated()
            ->assertJsonStructure(['path', 'url', 'width', 'height', 'bytes']);

        $path = $res->json('path');
        $this->assertStringStartsWith('products/', $path);
        $this->assertStringEndsWith('.webp', $path);
        Storage::disk('public')->assertExists($path);
    }

    public function test_invalid_bucket_rejected(): void
    {
        Storage::fake('public');
        $this->actingAsRole('editor');
        $file = UploadedFile::fake()->image('x.png');
        $this->postJson('/api/uploads/invalid', ['file' => $file])->assertStatus(422);
    }

    public function test_upload_requires_auth(): void
    {
        $file = UploadedFile::fake()->image('x.png');
        $this->postJson('/api/uploads/products', ['file' => $file])->assertStatus(401);
    }

    public function test_upload_deletes_file(): void
    {
        Storage::fake('public');
        $this->actingAsRole('editor');

        $file = UploadedFile::fake()->image('p.png');
        $path = $this->postJson('/api/uploads/products', ['file' => $file])->json('path');

        $this->deleteJson('/api/uploads', ['path' => $path])->assertOk();
        Storage::disk('public')->assertMissing($path);
    }

    public function test_delete_rejects_path_traversal(): void
    {
        Storage::fake('public');
        $this->actingAsRole('editor');
        foreach (['products/../secret.env', '/etc/passwd', 'products/..\\x', "products/x\x00y"] as $bad) {
            $this->deleteJson('/api/uploads', ['path' => $bad])->assertStatus(422);
        }
    }
}
