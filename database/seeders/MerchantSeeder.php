<?php

namespace Database\Seeders;

use App\Models\Merchant;
use Illuminate\Database\Seeder;

class MerchantSeeder extends Seeder
{
    public function run(): void
    {
        $merchants = [
            ['code' => 'M01', 'name' => 'Kupat Tahu Gempol', 'title' => 'Kupat Tahu Gempol – Sarapan Kuliner Legendaris Bandung (Bandung Tengah)', 'region' => 'Bandung Tengah', 'category' => 'merchant', 'promo_label' => 'Special Price', 'promo_detail' => 'Nikmati penawaran Special Price khusus bagi pemegang Travel Pass YukLibur.', 'story' => 'Salah satu agenda wajib dalam itinerary liburan ke Bandung adalah menikmati sarapan otentik. Kupat Tahu Gempol merupakan kuliner legendaris Bandung dengan racikan bumbu kacang yang melegenda sejak dulu. Perpaduan ketupat lembut, tahu goreng hangat, dan tauge segar menjadikannya incaran wisatawan setiap pagi.', 'maps_url' => 'https://maps.app.goo.gl/g4eTV7PDTvqAtJXz7', 'sort_order' => 1],
            ['code' => 'M02', 'name' => 'Roti Macan', 'title' => 'Roti Macan – Ikon Kuliner & Camilan Kekinian Bandung (Bandung Selatan)', 'region' => 'Bandung Selatan', 'category' => 'merchant', 'promo_label' => 'Free Salt Bread Sesame', 'promo_detail' => 'Dapatkan Free Salt Bread Sesame khusus bagi pemegang Travel Pass YukLibur.', 'story' => 'Setelah sarapan, saatnya berburu camilan atau teman ngopi. Roti Macan dikenal sebagai ikon kuliner Bandung dengan roti lembut dan varian rasa unik yang selalu dirindukan wisatawan. Teksturnya yang empuk membuat roti ini juga sering diburu sebagai buah tangan.', 'maps_url' => 'https://maps.app.goo.gl/EEQNqsyiLzAztKWP7', 'sort_order' => 2],
            ['code' => 'M05', 'name' => 'Wale Warung Lela', 'title' => 'Wale Warung Lela – Mie Yamin Autentik Sejak 1995 (Bandung Tengah)', 'region' => 'Bandung Tengah', 'category' => 'merchant', 'promo_label' => 'Free Makanan', 'promo_detail' => 'Kesempatan mendapatkan Free Makanan khusus pemegang Travel Pass YukLibur dan abadikan momen di area frame photo khusus.', 'story' => 'Untuk makan siang, Wale Warung Lela adalah pilihan tepat bagi pencinta kuliner Bandung klasik. Sejak 1995, tempat ini setia menyajikan mie yamin legendaris dengan cita rasa autentik khas Bandung dalam suasana yang nyaman untuk keluarga.', 'maps_url' => 'https://maps.app.goo.gl/SyGv6ty4sdNa2zJE8', 'sort_order' => 3],
            ['code' => 'M06', 'name' => 'WARISAN Kue Oleh-Oleh', 'title' => 'WARISAN Kue Oleh-Oleh – Buah Tangan Khas Bandung (Bandung Tengah)', 'region' => 'Bandung Tengah', 'category' => 'merchant', 'promo_label' => 'Voucher potongan harga', 'promo_detail' => 'Manfaatkan voucher potongan harga khusus bagi pemegang Travel Pass YukLibur.', 'story' => 'Liburan ke Bandung belum lengkap tanpa membawa pulang oleh-oleh. WARISAN hadir untuk menghidupkan kembali rasa, cerita, dan kenangan Bandung dalam setiap gigitan—pilihan ideal untuk dibagikan kepada keluarga dan teman di rumah.', 'maps_url' => 'https://maps.app.goo.gl/tQuTR3ojxCpgXrs9A', 'sort_order' => 4],
            ['code' => 'M03', 'name' => 'Any Assembly', 'title' => 'Any Assembly – Tempat Nongkrong Sore yang Hangat (Bandung Tengah)', 'region' => 'Bandung Tengah', 'category' => 'merchant', 'promo_label' => 'Bundling diskon 15%', 'promo_detail' => 'Nikmati harga bundling diskon 15%, ditambah ekstra diskon 10% untuk kunjungan berikutnya khusus pemegang Travel Pass YukLibur.', 'story' => 'Menjelang sore, luangkan waktu untuk bersantai di Any Assembly. Tempat ini menjadi ruang bertemunya cita rasa, cerita, dan kehangatan dalam setiap momen kebersamaan—cocok untuk hangout bersama teman maupun sesama traveler.', 'maps_url' => 'https://maps.app.goo.gl/meWYz4DFyjc9bGKh7', 'sort_order' => 5],
            ['code' => 'M04', 'name' => 'Festival Citylink (Festlynk)', 'title' => 'Festival Citylink (Festlynk) – Wisata Belanja & Hiburan Keluarga (Bandung Selatan)', 'region' => 'Bandung Selatan', 'category' => 'destination', 'promo_label' => 'Voucher belanja', 'promo_detail' => 'Dapatkan voucher belanja spesial khusus bagi pemegang Travel Pass YukLibur.', 'story' => 'Bagi Anda yang mencari tempat wisata keluarga indoor di Bandung, Festival Citylink hadir sebagai destinasi belanja, kuliner, dan hiburan keluarga dengan promo spesial Travel Pass!', 'maps_url' => 'https://maps.app.goo.gl/Mf9Jumxt87WDBH8r5', 'sort_order' => 6],
            ['code' => 'M08', 'name' => 'Pasar Parahyangan & Bumi Hejo', 'title' => 'Pasar Parahyangan & Bumi Hejo – Spot Santai Terbuka di KBP (Cimahi – KBP)', 'region' => 'Cimahi – KBP', 'category' => 'destination', 'promo_label' => 'Voucher belanja', 'promo_detail' => 'Dapatkan voucher belanja khusus bagi pemegang Travel Pass YukLibur.', 'story' => 'Ingin merasakan suasana liburan Bandung yang lebih sejuk dan jauh dari keramaian pusat kota? Kunjungi Urban Park Bumi Hejo di kawasan Kota Baru Parahyangan. Spot hijau ini cocok untuk bersantai, kulineran, dan seru-seruan bareng keluarga maupun teman.', 'maps_url' => 'https://maps.app.goo.gl/xhoPi2iJFrVtiWaG7', 'sort_order' => 7],
            ['code' => 'M07', 'name' => 'Wahoo Waterworld', 'title' => 'Wahoo Waterworld – Informasi Partner Menunggu Konfirmasi', 'region' => 'Bandung', 'category' => 'destination', 'promo_label' => 'Promo belum dikonfirmasi', 'promo_detail' => 'Informasi promo Travel Pass belum dikonfirmasi oleh partner.', 'story' => 'Informasi cerita destinasi dan kerja sama Travel Pass menunggu konfirmasi partner.', 'maps_url' => 'https://maps.app.goo.gl/nbJKW4H2Adj8jeJB8', 'sort_order' => 8],
        ];

        foreach ($merchants as $merchant) {
            Merchant::updateOrCreate(
                ['code' => $merchant['code']],
                [...$merchant, 'is_active' => true],
            );
        }
    }
}
