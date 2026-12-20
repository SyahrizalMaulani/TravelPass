<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use RuntimeException;

class SupabasePrivateStorage
{
    public function upload(string $contents, string $extension): string
    {
        $baseUrl = rtrim((string) config('services.supabase.url'), '/');
        $key = (string) config('services.supabase.secret_key');
        $bucket = (string) config('services.supabase.plus_proofs_bucket');
        if ($baseUrl === '' || $key === '' || $bucket === '') {
            throw new RuntimeException('Penyimpanan bukti PLUS belum dikonfigurasi.');
        }

        $path = now()->format('Y/m').'/'.Str::uuid().'.'.$extension;
        Http::withHeaders(['apikey' => $key, 'x-upsert' => 'false'])
            ->withBody($contents, $extension === 'pdf' ? 'application/pdf' : 'image/'.$extension)
            ->post($baseUrl.'/storage/v1/object/'.$bucket.'/'.$path)
            ->throw();

        return $path;
    }

    public function signedUrl(string $path): string
    {
        $baseUrl = rtrim((string) config('services.supabase.url'), '/');
        $key = (string) config('services.supabase.secret_key');
        $bucket = (string) config('services.supabase.plus_proofs_bucket');
        if ($baseUrl === '' || $key === '' || $bucket === '') {
            throw new RuntimeException('Penyimpanan bukti PLUS belum dikonfigurasi.');
        }

        $response = Http::withHeaders(['apikey' => $key])
            ->post($baseUrl.'/storage/v1/object/sign/'.$bucket.'/'.$path, ['expiresIn' => 300])
            ->throw()
            ->json();

        return $baseUrl.'/storage/v1'.($response['signedURL'] ?? throw new RuntimeException('URL bukti tidak tersedia.'));
    }
}
