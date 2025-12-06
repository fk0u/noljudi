<?php

namespace Database\Seeders;

use App\Models\Blacklist;
use Illuminate\Database\Seeder;

class BlacklistSeeder extends Seeder
{
    public function run(): void
    {
        $domains = [
            // Kominfo / Publicly known examples
            'higgsdominoisland.com', 'popgaple.com', 'mvpdomino.id', 'pokerpro.id',
            'indotogel.net', 'totomacau.com', 'zeus88.com', 'pragmaticplay.com',
            'sbobet.com', 'm88.com', 'bet365.com', '1xbet.com',
            'fun88.com', 'bk8.com', 'w88.com', 'dafabet.com',
            'cmd368.com', 'joker123.net', 'slot88.com', 'gacor88.com',
            'judionline.com', 'rajajudi.com', 'bandarjudionline.com',
            'agenjuditerpercaya.com', 'slotgacor.com', 'pokeronline.com',
            'dominoqq.com', 'capsasusun.com', 'cemeonline.com',
            'togelonline.com', 'hongkongpools.com', 'singaporepools.com',
            'sydneypools.com', 'macaupools.com', 'vegas99.com',
            'casino88.com', 'rouletteonline.com', 'baccarat.com',
            'sicbo.com', 'dragoniger.com', 'fantasyslot.com',
            'supercuan.com', 'megawin.com', 'jackpot88.com',
            'hokibet.com', 'bolagila.com', 'ligajudi.com',
            'betking.com', 'royalbet.com', 'maxbet.com',
            'ibcbet.com', 'nova88.com', 'saba.com'
        ];

        foreach ($domains as $domain) {
            Blacklist::firstOrCreate(
                ['domain' => $domain],
                [
                    'category' => $this->guessCategory($domain),
                    'source' => 'kominfo',
                    'is_active' => true,
                ]
            );
        }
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
}
