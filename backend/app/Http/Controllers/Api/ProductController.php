<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Api\Concerns\ResourceController;
use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    use ResourceController;

    public function index(Request $req): JsonResponse
    {
        $q = Product::query()->with(['photos', 'brand', 'category'])->orderBy('sort_order');
        if (! $req->boolean('all') || ! $this->isStaff($req)) {
            $q->where('published', true);
        }
        if ($req->filled('mode')) {
            $q->whereJsonContains('modes', $req->string('mode')->toString());
        }
        if ($req->filled('technology')) {
            $q->where('technology', $req->string('technology')->toString());
        }
        if ($req->filled('product_group')) {
            $q->where('product_group', $req->string('product_group')->toString());
        }
        return response()->json(['data' => $q->get()]);
    }

    public function show(string $slug, Request $req): JsonResponse
    {
        $p = Product::with(['photos', 'brand', 'category'])->where('slug', $slug)->firstOrFail();
        if (! $p->published && ! $this->isStaff($req)) {
            abort(404);
        }
        return response()->json(['data' => $p]);
    }

    public function store(Request $req): JsonResponse
    {
        $data = $this->validatePayload($req);
        return $this->createModel(Product::class, $data);
    }

    public function update(string $id, Request $req): JsonResponse
    {
        $p = Product::findOrFail($id);
        $data = $this->validatePayload($req, $id);
        return $this->updateModel($p, $data);
    }

    public function destroy(string $id): JsonResponse
    {
        return $this->deleteModel(Product::findOrFail($id));
    }

    private function validatePayload(Request $req, ?string $id = null): array
    {
        return $req->validate([
            'name' => ['required', 'string', 'max:255'],
            'model' => ['nullable', 'string', 'max:255'],
            'slug' => ['required', 'string', 'max:255', 'unique:products,slug' . ($id ? ",$id" : '')],
            'category_id' => ['nullable', 'uuid', 'exists:product_categories,id'],
            'brand_id' => ['nullable', 'uuid', 'exists:brands,id'],
            'short_description' => ['nullable', 'string', 'max:160'],
            'long_description' => ['nullable', 'string'],
            'modes' => ['required', 'array', 'min:1'],
            'modes.*' => ['in:venta,arriendo'],
            'technology' => ['nullable', 'in:bateria,neumatico,electrico,hidraulico,cilindro'],
            'product_group' => ['nullable', 'in:torque,levante'],
            'capacity_tons' => ['nullable', 'numeric'],
            'has_torque_units' => ['boolean'],
            'key_specs' => ['array'],
            'chips' => ['array'],
            'featured_banner' => ['boolean'],
            'torque_min_nm' => ['nullable', 'numeric'],
            'torque_max_nm' => ['nullable', 'numeric'],
            'drive_size' => ['nullable', 'string', 'max:255'],
            'rpm' => ['nullable', 'string', 'max:255'],
            'precision' => ['nullable', 'string', 'max:255'],
            'weight_kg' => ['nullable', 'numeric'],
            'actuation' => ['nullable', 'string', 'max:255'],
            'safety_cert' => ['nullable', 'string', 'max:255'],
            'calibration' => ['nullable', 'string', 'max:255'],
            'dimensions' => ['nullable', 'string', 'max:255'],
            'air_consumption' => ['nullable', 'string', 'max:255'],
            'extra_specs' => ['array'],
            'applications' => ['array'],
            'includes' => ['array'],
            'datasheet_path' => ['nullable', 'string'],
            'calibration_cert_path' => ['nullable', 'string'],
            'in_stock' => ['boolean'],
            'featured' => ['boolean'],
            'sort_order' => ['integer'],
            'published' => ['boolean'],
        ]);
    }

    private function isStaff(Request $req): bool
    {
        return $req->user() && $req->user()->isStaff();
    }
}
