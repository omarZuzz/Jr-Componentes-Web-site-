<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('quote_requests', function (Blueprint $t) {
            $t->uuid('id')->primary();
            $t->enum('source', ['cotizador', 'formulario']);
            $t->enum('modality', ['arriendo', 'compra', 'servicio'])->nullable();
            $t->uuid('location_id')->nullable();
            $t->string('branch_name_snapshot', 120)->nullable();
            $t->string('rut', 20)->nullable();
            $t->string('name_role', 160);
            $t->string('phone', 40)->nullable();
            $t->string('email', 254);
            $t->string('company', 160)->nullable();
            $t->string('region', 80)->nullable();
            $t->string('city', 80)->nullable();
            $t->string('subject', 160)->nullable();
            $t->text('details')->nullable();
            $t->enum('status', ['nueva', 'en_gestion', 'cerrada'])->default('nueva');
            $t->text('admin_notes')->nullable();
            $t->timestamp('status_changed_at')->nullable();
            $t->timestamp('first_response_at')->nullable();
            $t->timestamp('created_at')->useCurrent();

            $t->foreign('location_id')->references('id')->on('locations')->nullOnDelete();
            $t->index(['status', 'created_at']);
            $t->index('created_at');
            $t->index('email');
        });

        Schema::create('quote_request_items', function (Blueprint $t) {
            $t->uuid('id')->primary();
            $t->uuid('request_id');
            $t->uuid('product_id')->nullable();
            $t->string('product_name_snapshot', 240);
            $t->integer('sort_order')->default(0);
            $t->timestamp('created_at')->useCurrent();

            $t->foreign('request_id')->references('id')->on('quote_requests')->cascadeOnDelete();
            $t->foreign('product_id')->references('id')->on('products')->nullOnDelete();
            $t->index('request_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('quote_request_items');
        Schema::dropIfExists('quote_requests');
    }
};
