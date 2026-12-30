<?php

namespace Database\Seeders;

use App\Models\Admin;
use App\Models\Ally;
use App\Models\Brand;
use App\Models\CaseCategory;
use App\Models\CaseStudy;
use App\Models\HeroSlide;
use App\Models\Location;
use App\Models\Product;
use App\Models\ProductCategory;
use App\Models\SiteSetting;
use App\Models\Video;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DemoSeeder extends Seeder
{
    public function run(): void
    {
        if (Admin::count() === 0) {
            $a = new Admin();
            $a->email = 'admin@jr.local';
            $a->password_hash = Hash::make('demo1234');
            $a->role = 'admin';
            $a->display_name = 'Admin demo';
            $a->save();
        }

        if (ProductCategory::count() === 0) {
            $cats = [
                ['Herramientas de torque', 'herramientas-de-torque'],
                ['Equipos de izaje', 'equipos-de-izaje'],
            ];
            foreach ($cats as $i => [$n, $s]) {
                ProductCategory::create([
                    'name' => $n, 'slug' => $s,
                    'sort_order' => ($i + 1) * 10, 'published' => true,
                ]);
            }
        }

        if (Brand::count() === 0) {
            foreach (['RAD', 'TorsionX', 'Milwaukee', 'Gedore'] as $i => $n) {
                Brand::create([
                    'name' => $n, 'slug' => strtolower($n),
                    'sort_order' => ($i + 1) * 10,
                ]);
            }
        }

        if (Location::count() === 0) {
            Location::create([
                'city' => 'Antofagasta',
                'address' => 'Ruta B-400 km 12',
                'email' => 'ventas@jrcomponentes.cl',
                'phone' => '+56 2 2222 2222',
                'published' => true,
                'sort_order' => 10,
            ]);
            Location::create([
                'city' => 'Santiago',
                'address' => 'Av. Providencia 1234',
                'email' => 'ventas.stgo@jrcomponentes.cl',
                'phone' => '+56 2 3333 3333',
                'published' => true,
                'sort_order' => 20,
            ]);
        }

        if (Product::count() === 0) {
            $cat = ProductCategory::first();
            $brand = Brand::first();
            Product::create([
                'slug' => 'llave-de-torque-hidraulica',
                'name' => 'Llave de torque hidráulica 1000Nm',
                'short_description' => 'Precisión y potencia para aprietes críticos.',
                'brand_id' => $brand?->id,
                'category_id' => $cat?->id,
                'modes' => ['venta'],
                'key_specs' => [],
                'chips' => [],
                'extra_specs' => [],
                'applications' => [],
                'includes' => [],
                'sort_order' => 10,
                'published' => true,
            ]);
        }

        if (Ally::count() === 0) {
            foreach ([
                ['RAD', 'Torque hidráulico premium', 'Equipos neumáticos e hidráulicos para la industria pesada.'],
                ['TorsionX', 'Soluciones de torque modulares', 'Diseño propio y repuestos a stock.'],
                ['Milwaukee', 'Baterías de alto rendimiento', 'Línea profesional para faena.'],
                ['Gedore', 'Precisión alemana', 'Herramientas calibradas para apriete crítico.'],
            ] as $i => [$name, $title, $desc]) {
                Ally::create([
                    'name' => $name,
                    'logo_path' => null,
                    'title' => $title,
                    'description' => $desc,
                    'cta_label' => 'Ver equipos',
                    'cta_url' => '#',
                    'sort_order' => ($i + 1) * 10,
                    'published' => true,
                ]);
            }
        }

        if (CaseCategory::count() === 0) {
            foreach ([
                ['Minería y OEM', 'mineria'],
                ['Ingeniería y montaje', 'ingenieria'],
                ['Energía naval y transporte', 'energia'],
            ] as $i => [$n, $s]) {
                CaseCategory::create([
                    'name' => $n, 'slug' => $s,
                    'sort_order' => ($i + 1) * 10, 'published' => true,
                ]);
            }
        }

        if (CaseStudy::count() === 0) {
            $cats = CaseCategory::all()->keyBy('slug');
            foreach ([
                ['Codelco', 'Minería del cobre', 'mineria'],
                ['Antofagasta Minerals', 'Minería', 'mineria'],
                ['Sigdo Koppers', 'EPC y montaje', 'ingenieria'],
                ['Enap', 'Refinería y energía', 'energia'],
                ['CSAV', 'Transporte naval', 'energia'],
            ] as $i => [$cliente, $sector, $catSlug]) {
                CaseStudy::create([
                    'client_name' => $cliente,
                    'sector' => $sector,
                    'category_id' => $cats[$catSlug]?->id,
                    'sort_order' => ($i + 1) * 10,
                    'published' => true,
                ]);
            }
        }

        if (Video::count() === 0) {
            foreach ([
                ['Operación en faena Codelco', 'https://videos.jrcomponentes.cl/demo1.mp4'],
                ['Calibración de torque', 'https://videos.jrcomponentes.cl/demo2.mp4'],
            ] as $i => [$title, $url]) {
                Video::create([
                    'title' => $title,
                    'poster_path' => null,
                    'video_url' => $url,
                    'video_path' => null,
                    'sort_order' => ($i + 1) * 10,
                    'published' => true,
                ]);
            }
        }

        if (HeroSlide::count() === 0) {
            foreach ([
                ['Nueva serie B-RAD X', 'Continuidad operacional sin esperas', 'Cotizar ahora'],
                ['Calibración en 48 horas', 'Entregamos informe trazable', 'Agendar'],
            ] as $i => [$title, $tag, $cta]) {
                HeroSlide::create([
                    'image_path' => 'hero/placeholder.webp',
                    'title' => $title,
                    'tagline' => $tag,
                    'cta_label' => $cta,
                    'sort_order' => ($i + 1) * 10,
                    'published' => true,
                ]);
            }
        }

        if (SiteSetting::count() === 0) {
            SiteSetting::create([
                'id' => 1,
                'whatsapp' => '+56 9 9999 9999',
                'phone' => '+56 2 2222 2222',
                'sales_email' => 'ventas@jrcomponentes.cl',
                'requests_email' => 'solicitudes@jrcomponentes.cl',
                'instagram_url' => '',
                'facebook_url' => '',
                'linkedin_url' => '',
                'hero_tagline' => 'Componentes industriales',
                'hero_cta' => 'Cotizar ahora',
                'finder_title' => 'Encuentra el equipo exacto',
                'finder_subtitle' => 'Busca por marca, modalidad o sector.',
                'allies_title' => 'Aliados',
                'footer_tagline' => 'Confianza desde 1998.',
            ]);
        }
    }
}
