<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Location;
use App\Models\QuoteRequest;
use App\Models\QuoteRequestItem;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class QuoteController extends Controller
{
    public function submit(Request $req): JsonResponse
    {
        if (filled(trim((string) $req->input('website', '')))) {
            abort(422, 'No pudimos procesar tu solicitud.');
        }

        $data = $req->validate([
            'source' => ['required', 'in:cotizador,formulario'],
            'modality' => ['nullable', 'in:arriendo,compra,servicio'],
            'location_id' => ['nullable', 'uuid', 'exists:locations,id'],
            'branch_name_snapshot' => ['nullable', 'string', 'max:120'],
            'rut' => ['nullable', 'string', 'max:20'],
            'name_role' => ['required', 'string', 'min:2', 'max:160'],
            'phone' => ['nullable', 'string', 'max:40'],
            'email' => ['required', 'email', 'max:254'],
            'company' => ['nullable', 'string', 'max:160'],
            'region' => ['nullable', 'string', 'max:80'],
            'city' => ['nullable', 'string', 'max:80'],
            'subject' => ['nullable', 'string', 'max:160'],
            'details' => ['nullable', 'string', 'max:4000'],
            'items' => ['array', 'max:50'],
            'items.*.product_id' => ['nullable', 'uuid', 'exists:products,id'],
            'items.*.product_name' => ['nullable', 'string', 'max:240'],
            'items.*.sort_order' => ['integer'],
        ]);

        $email = strtolower(trim($data['email']));
        $limit = (int) env('QUOTES_RATE_PER_HOUR', 5);
        $recent = QuoteRequest::where('email', $email)
            ->where('created_at', '>', now()->subHour())
            ->count();
        if ($recent >= $limit) {
            abort(429, 'No pudimos procesar tu solicitud.');
        }

        $branch = null;
        if (! empty($data['location_id'])) {
            $branch = Location::find($data['location_id'])?->city;
        }

        $id = DB::transaction(function () use ($data, $email, $branch) {
            $q = new QuoteRequest();
            $q->fill([
                'source' => $data['source'],
                'modality' => $data['modality'] ?? null,
                'location_id' => $data['location_id'] ?? null,
                'branch_name_snapshot' => $data['branch_name_snapshot'] ?? $branch,
                'rut' => $data['rut'] ?? null,
                'name_role' => trim($data['name_role']),
                'phone' => $data['phone'] ?? null,
                'email' => $email,
                'company' => $data['company'] ?? null,
                'region' => $data['region'] ?? null,
                'city' => $data['city'] ?? null,
                'subject' => $data['subject'] ?? null,
                'details' => $data['details'] ?? null,
                'status' => 'nueva',
                'created_at' => now(),
            ]);
            $q->save();

            foreach ($data['items'] ?? [] as $i => $item) {
                QuoteRequestItem::create([
                    'request_id' => $q->id,
                    'product_id' => $item['product_id'] ?? null,
                    'product_name_snapshot' => $item['product_name'] ?? 'Producto',
                    'sort_order' => $item['sort_order'] ?? $i,
                    'created_at' => now(),
                ]);
            }
            return $q->id;
        });

        return response()->json(['id' => $id], 201);
    }

    public function index(Request $req): JsonResponse
    {
        $q = QuoteRequest::query()->with(['items', 'location'])->orderByDesc('created_at');
        if ($req->filled('status')) {
            $q->where('status', $req->string('status')->toString());
        }
        if ($req->boolean('all')) {
            return response()->json(['data' => $q->get()]);
        }
        return response()->json(['data' => $q->paginate((int) $req->input('per_page', 50))]);
    }

    public function show(string $id): JsonResponse
    {
        return response()->json(['data' => QuoteRequest::with(['items', 'location'])->findOrFail($id)]);
    }

    public function update(string $id, Request $req): JsonResponse
    {
        $data = $req->validate([
            'status' => ['nullable', 'in:nueva,en_gestion,cerrada'],
            'admin_notes' => ['nullable', 'string'],
        ]);
        $q = QuoteRequest::findOrFail($id);
        $q->fill($data);
        $q->save();
        return response()->json(['data' => $q->fresh()]);
    }

    public function destroy(string $id): JsonResponse
    {
        QuoteRequest::findOrFail($id)->delete();
        return response()->json(['ok' => true]);
    }
}
