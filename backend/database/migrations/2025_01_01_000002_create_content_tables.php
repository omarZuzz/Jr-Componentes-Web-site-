<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('product_categories', function (Blueprint $t) {
            $t->uuid('id')->primary();
            $t->string('name');
            $t->string('slug')->unique();
            $t->integer('sort_order')->default(0)->index();
            $t->boolean('published')->default(false);
            $t->timestamps();
        });

        Schema::create('brands', function (Blueprint $t) {
            $t->uuid('id')->primary();
            $t->string('name');
            $t->string('slug')->unique();
            $t->string('logo_path')->nullable();
            $t->integer('sort_order')->default(0)->index();
            $t->boolean('published')->default(false);
            $t->timestamps();
        });

        Schema::create('products', function (Blueprint $t) {
            $t->uuid('id')->primary();
            $t->string('name');
            $t->string('model')->nullable();
            $t->string('slug')->unique();
            $t->uuid('category_id')->nullable();
            $t->uuid('brand_id')->nullable();
            $t->string('short_description', 160)->nullable();
            $t->text('long_description')->nullable();
            $t->json('modes');
            $t->string('technology', 20)->nullable()->index();
            $t->string('product_group', 20)->nullable()->index();
            $t->decimal('capacity_tons', 10, 2)->nullable();
            $t->boolean('has_torque_units')->default(true);
            $t->json('key_specs');
            $t->json('chips');
            $t->boolean('featured_banner')->default(false)->index();
            $t->decimal('torque_min_nm', 12, 2)->nullable();
            $t->decimal('torque_max_nm', 12, 2)->nullable();
            $t->string('drive_size')->nullable();
            $t->string('rpm')->nullable();
            $t->string('precision')->nullable();
            $t->decimal('weight_kg', 10, 2)->nullable();
            $t->string('actuation')->nullable();
            $t->string('safety_cert')->nullable();
            $t->string('calibration')->nullable();
            $t->string('dimensions')->nullable();
            $t->string('air_consumption')->nullable();
            $t->json('extra_specs');
            $t->json('applications');
            $t->json('includes');
            $t->string('datasheet_path')->nullable();
            $t->string('calibration_cert_path')->nullable();
            $t->boolean('in_stock')->default(true);
            $t->boolean('featured')->default(false);
            $t->integer('sort_order')->default(0)->index();
            $t->boolean('published')->default(false)->index();
            $t->timestamps();

            $t->foreign('category_id')->references('id')->on('product_categories')->nullOnDelete();
            $t->foreign('brand_id')->references('id')->on('brands')->nullOnDelete();
        });

        Schema::create('product_photos', function (Blueprint $t) {
            $t->uuid('id')->primary();
            $t->uuid('product_id');
            $t->string('path');
            $t->string('alt')->nullable();
            $t->integer('sort_order')->default(0);
            $t->boolean('is_main')->default(false);
            $t->timestamps();

            $t->foreign('product_id')->references('id')->on('products')->cascadeOnDelete();
            $t->index(['product_id', 'sort_order']);
        });

        Schema::create('allies', function (Blueprint $t) {
            $t->uuid('id')->primary();
            $t->string('name');
            $t->string('logo_path')->nullable();
            $t->string('title');
            $t->text('description')->nullable();
            $t->string('cta_label')->nullable();
            $t->string('cta_url')->nullable();
            $t->integer('sort_order')->default(0)->index();
            $t->boolean('published')->default(false);
            $t->timestamps();
        });

        Schema::create('case_categories', function (Blueprint $t) {
            $t->uuid('id')->primary();
            $t->string('name');
            $t->string('slug')->unique();
            $t->integer('sort_order')->default(0)->index();
            $t->boolean('published')->default(false);
            $t->timestamps();
        });

        Schema::create('cases', function (Blueprint $t) {
            $t->uuid('id')->primary();
            $t->string('client_name');
            $t->string('sector')->nullable();
            $t->uuid('category_id')->nullable();
            $t->text('description')->nullable();
            $t->string('logo_path')->nullable();
            $t->integer('sort_order')->default(0)->index();
            $t->boolean('published')->default(false);
            $t->timestamps();

            $t->foreign('category_id')->references('id')->on('case_categories')->nullOnDelete();
        });

        Schema::create('videos', function (Blueprint $t) {
            $t->uuid('id')->primary();
            $t->string('title');
            $t->string('poster_path')->nullable();
            $t->string('video_path')->nullable();
            $t->string('video_url')->nullable();
            $t->integer('sort_order')->default(0)->index();
            $t->boolean('published')->default(false);
            $t->timestamps();
        });

        Schema::create('locations', function (Blueprint $t) {
            $t->uuid('id')->primary();
            $t->string('city');
            $t->string('address')->nullable();
            $t->string('note')->nullable();
            $t->string('email', 254)->nullable();
            $t->string('phone')->nullable();
            $t->string('maps_url')->nullable();
            $t->integer('sort_order')->default(0)->index();
            $t->boolean('published')->default(false);
            $t->timestamps();
        });

        Schema::create('hero_slides', function (Blueprint $t) {
            $t->uuid('id')->primary();
            $t->string('image_path');
            $t->string('title')->nullable();
            $t->string('tagline')->nullable();
            $t->string('cta_label')->nullable();
            $t->integer('sort_order')->default(0)->index();
            $t->boolean('published')->default(false);
            $t->timestamps();
        });

        Schema::create('site_settings', function (Blueprint $t) {
            $t->unsignedTinyInteger('id')->primary()->default(1);
            $t->string('whatsapp')->nullable();
            $t->string('phone')->nullable();
            $t->string('sales_email', 254)->nullable();
            $t->string('requests_email', 254)->nullable();
            $t->string('instagram_url')->nullable();
            $t->string('facebook_url')->nullable();
            $t->string('linkedin_url')->nullable();
            $t->string('hero_tagline')->nullable();
            $t->string('hero_cta')->nullable();
            $t->string('finder_title')->nullable();
            $t->string('finder_subtitle')->nullable();
            $t->string('allies_title')->nullable();
            $t->string('footer_tagline')->nullable();
            $t->timestamp('updated_at')->useCurrent()->useCurrentOnUpdate();
        });
    }

    public function down(): void
    {
        foreach ([
            'site_settings','hero_slides','locations','videos','cases','case_categories',
            'allies','product_photos','products','brands','product_categories'
        ] as $t) {
            Schema::dropIfExists($t);
        }
    }
};
