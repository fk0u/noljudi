<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Blacklist;
use App\Models\BlockLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ApiController extends Controller
{
    public function checkDomain(Request $request)
    {
        $request->validate([
            'domain' => 'required|string',
        ]);

        $domain = $this->normalizeDomain($request->domain);

        $entry = Blacklist::where('domain', $domain)
            ->where('is_active', true)
            ->first();

        if ($entry) {
            return response()->json([
                'domain' => $domain,
                'is_gambling' => true,
                'category' => $entry->category,
                'source' => $entry->source, 
                'reason' => "listed_{$entry->source}_{$entry->category}",
            ]);
        }

        $heuristic = $this->checkContentHeuristics($domain);

        return response()->json([
            'domain' => $domain,
            'is_gambling' => $heuristic['is_gambling'],
            'category' => $heuristic['category'],
            'source' => $heuristic['source'],
            'reason' => $heuristic['reason'],
        ]);
    }

    public function index(Request $request)
    {
        $query = Blacklist::query();

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where('domain', 'like', "%{$search}%");
        }

        if ($request->filled('category')) {
            $query->where('category', $request->category);
        }

        $perPage = (int) $request->get('per_page', 20);
        $blacklists = $query->orderBy('created_at', 'desc')->paginate($perPage);

        return response()->json($blacklists);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'domain' => 'required|string',
            'category' => 'nullable|in:slot,poker,gaple,togel,sportsbook,other',
            'source' => 'nullable|in:kominfo,user,system',
            'is_active' => 'nullable|boolean',
        ]);

        $domain = $this->normalizeDomain($validated['domain']);

        $blacklist = Blacklist::updateOrCreate(
            ['domain' => $domain],
            [
                'category' => $validated['category'] ?? $this->guessCategory($domain),
                'source' => $validated['source'] ?? 'user',
                'is_active' => $validated['is_active'] ?? true,
            ]
        );

        return response()->json([
            'message' => 'Domain added to blacklist',
            'data' => $blacklist,
        ], 201);
    }

    public function sync(Request $request)
    {
        // Return active domains with a stable hash for sync; client can skip apply when unchanged
        $domains = Blacklist::where('is_active', true)
            ->orderBy('domain')
            ->pluck('domain')
            ->values();

        $version = Blacklist::where('is_active', true)->max('updated_at')?->timestamp ?? now()->timestamp;
        $hash = md5($domains->implode('|'));

        // Respect client cache via If-None-Match
        $ifNoneMatch = $request->header('If-None-Match');
        if ($ifNoneMatch && trim($ifNoneMatch, '"') === $hash) {
            return response()->noContent(304)->setEtag($hash);
        }

        $response = [
            'version' => $version,
            'hash' => $hash,
            'count' => $domains->count(),
            'domains' => $domains,
            'generated_at' => now()->toIso8601String(),
        ];

        return response()->json($response)->setEtag($hash);
    }

    public function stats()
    {
        $total = Blacklist::count();
        $active = Blacklist::where('is_active', true)->count();
        $inactive = $total - $active;
        $lastUpdate = Blacklist::max('updated_at');

        return response()->json([
            'total' => $total,
            'active' => $active,
            'inactive' => $inactive,
            'last_update' => $lastUpdate,
        ]);
    }

    public function export(Request $request): StreamedResponse
    {
        $query = Blacklist::query();

        if ($request->filled('search')) {
            $query->where('domain', 'like', "%{$request->search}%");
        }

        if ($request->filled('category')) {
            $query->where('category', $request->category);
        }

        $filename = 'blacklist.csv';

        $headers = [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => "attachment; filename=\"{$filename}\"",
        ];

        $callback = function () use ($query) {
            $handle = fopen('php://output', 'w');
            fputcsv($handle, ['domain', 'category', 'source', 'is_active', 'created_at']);

            $query->orderBy('created_at', 'desc')->chunk(200, function ($rows) use ($handle) {
                foreach ($rows as $row) {
                    fputcsv($handle, [
                        $row->domain,
                        $row->category,
                        $row->source,
                        $row->is_active ? '1' : '0',
                        $row->created_at,
                    ]);
                }
            });

            fclose($handle);
        };

        return response()->stream($callback, 200, $headers);
    }

    public function logBlock(Request $request)
    {
        $validated = $request->validate([
            'domain' => 'required|string',
            'action' => 'required|in:block,redirect',
        ]);

        $log = BlockLog::create([
            'user_id' => $request->user()?->id,
            'domain' => $this->normalizeDomain($validated['domain']),
            'timestamp' => now(),
            'action' => $validated['action'],
        ]);

        return response()->json([
            'message' => 'Block event recorded',
            'data' => $log,
        ], 201);
    }

    private function normalizeDomain($url)
    {
        $url = strtolower($url);
        $url = str_replace(['http://', 'https://', 'www.'], '', $url);
        $parts = explode('/', $url);
        return $parts[0];
    }

    private function guessCategory($domain)
    {
        if (str_contains($domain, 'slot')) return 'slot';
        if (str_contains($domain, 'poker')) return 'poker';
        if (str_contains($domain, 'domino') || str_contains($domain, 'gaple')) return 'gaple';
        if (str_contains($domain, 'togel') || str_contains($domain, 'pools')) return 'togel';
        if (str_contains($domain, 'bet') || str_contains($domain, 'bola')) return 'sportsbook';
        return 'other';
    }

    private function checkContentHeuristics(string $domain): array
    {
        $keywords = [
            'raja', 'ratu', 'badut', 'slot', 'king', 'joker', 'bet', 'qq', 'csn', 'mahjong', 'maxwin', 'gacor',
        ];

        $cacheKey = 'heuristic:' . $domain;
        if ($cached = Cache::get($cacheKey)) {
            return $cached;
        }

        $body = $this->fetchPageSnippet($domain);

        if ($body === '') {
            $result = [
                'is_gambling' => false,
                'category' => null,
                'source' => 'heuristic',
                'reason' => 'fetch_failed',
            ];
            Cache::put($cacheKey, $result, now()->addMinutes(10));
            return $result;
        }

        $pattern = '/(' . implode('|', array_map('preg_quote', $keywords)) . ')/i';
        if (preg_match($pattern, $body, $matches)) {
            $word = Str::lower($matches[1]);
            $result = [
                'is_gambling' => true,
                'category' => $this->guessCategory($domain . '-' . $word),
                'source' => 'heuristic',
                'reason' => 'keyword_match_' . $word,
            ];
            Cache::put($cacheKey, $result, now()->addMinutes(30));
            return $result;
        }

        $result = [
            'is_gambling' => false,
            'category' => null,
            'source' => 'heuristic',
            'reason' => 'clean_content',
        ];
        Cache::put($cacheKey, $result, now()->addMinutes(30));
        return $result;
    }

    private function fetchPageSnippet(string $domain): string
    {
        $urlsToTry = ["https://{$domain}", "http://{$domain}"];
        $maxBytes = 120_000;

        foreach ($urlsToTry as $url) {
            try {
                $response = Http::timeout(5)->withHeaders([
                    'User-Agent' => 'NolJudiBot/1.0',
                ])->get($url);

                if (!$response->successful()) {
                    continue;
                }

                $body = $response->body();

                // Prefer head section to catch title/meta keywords
                $headPos = stripos($body, '</head>');
                if ($headPos !== false) {
                    $body = substr($body, 0, $headPos + 7);
                }

                $body = Str::lower(Str::limit($body, $maxBytes, ''));
                return $body;
            } catch (\Throwable $e) {
                continue; // try next
            }
        }

        return '';
    }
}
