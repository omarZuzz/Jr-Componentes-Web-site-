<?php

namespace Database\Seeders;

use App\Models\Admin;
use App\Models\Brand;
use App\Models\Location;
use App\Models\Product;
use App\Models\ProductCategory;
use App\Models\SiteSetting;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        Admin::firstOrCreate(
            ['email' => 'admin@jrcomponentes.cl'],
            [
                'password_hash' => Hash::make('admin1234'),
                'role' => 'admin',
                'display_name' => 'Administrador',
            ],
        );

        SiteSetting::singleton()->fill([
            'whatsapp' => '+56 9 1234 5678',
            'phone' => '+56 2 1234 5678',
            'sales_email' => 'ventas@jrcomponentes.cl',
            'requests_email' => 'solicitudes@jrcomponentes.cl',
            'hero_tagline' => 'Torque y levante industrial',
            'finder_title' => 'Encuentra tu equipo',
            'allies_title' => 'Trabajamos con',
            'footer_tagline' => 'Soluciones de torque y levante',
        ])->save();

        $cat = ProductCategory::firstOrCreate(
            ['slug' => 'hidraulico'],
            ['name' => 'Hidráulico', 'sort_order' => 1, 'published' => true],
        );
        $brand = Brand::firstOrCreate(
            ['slug' => 'rad'],
            ['name' => 'RAD', 'sort_order' => 1, 'published' => true],
        );

        Product::firstOrCreate(
            ['slug' => 'torque-demo-1'],
            [
                'name' => 'Torquímetro Demo 1',
                'model' => 'TD-1',
                'category_id' => $cat->id,
                'brand_id' => $brand->id,
                'short_description' => 'Equipo demo para verificar el API.',
                'modes' => ['venta', 'arriendo'],
                'technology' => 'hidraulico',
                'product_group' => 'torque',
                'key_specs' => [],
                'chips' => [],
                'extra_specs' => [],
                'applications' => [],
                'includes' => [],
                'published' => true,
                'sort_order' => 1,
            ],
        );

        Location::firstOrCreate(
            ['city' => 'Santiago'],
            [
                'address' => 'Av. Demo 123',
                'email' => 'santiago@jrcomponentes.cl',
                'phone' => '+56 2 1234 5678',
                'sort_order' => 1,
                'published' => true,
            ],
        );
    }
}
