# BPR 103 Ödev 2 – Kafe Sipariş Sistemi

- Ders Kodu: BPR 103
- Ders Adı: Web Tasarımı ve Kodlama
- Dönem: 2026-2027 Güz
- Öğretim Elemanı: Öğr. Gör. Hüseyin Umut Yüksel
- Ödev No: 2
- Ödev Adı: Kafe Sipariş Sistemi
- Öğrenci Adı Soyadı: Sirac Kara
- Öğrenci No: 260053008
- Program: Bilgisayar Programcılığı
- GitHub Kullanıcı Adı: qxxwas
- GitHub Repo Linki: https://github.com/qxxwas/bpr103-odev2-api-260053008, https://github.com/qxxwas/bpr103-odev2-web-260053008
- Yayın Adresi (Ön Yüz): https://qxxwas.github.io/bpr103-odev2-web-260053008/
- API Adresi: https://lunara-cafe-api.onrender.com

## LUNARA Beach Cafe API

Node.js ve Express kullanılarak hazırlanan kafe sipariş sistemidir.
Ürünler ve siparişler JSON dosyalarında saklanır.

## Kurulum

npm install
npm run dev

Yerel adres: http://localhost:3000

## API yolları

| Yöntem | Adres | Başarılı | Hatalı |
|---|---|---|---|
| GET | / | 200 | 500 |
| GET | /api/urunler | 200 | 400 |
| GET | /api/urunler/istatistik | 200 | 500 |
| GET | /api/urunler/:id | 200 | 400, 404 |
| POST | /api/urunler | 201 | 400 |
| PUT | /api/urunler/:id | 200 | 400, 404 |
| DELETE | /api/urunler/:id | 204 | 400, 404 |
| GET | /api/siparisler | 200 | 400 |
| GET | /api/siparisler/:id | 200 | 400, 404 |
| POST | /api/siparisler | 201 | 400 |
| PUT | /api/siparisler/:id | 200 | 400, 404 |
| DELETE | /api/siparisler/:id | 204 | 400, 404 |

## Filtreler

kategori, ara, vejetaryen, stokta, enFazlaFiyat, sirala

## Sipariş durumları

hazirlaniyor -> hazir -> teslim-edildi

Sipariş tutarı sunucuda hesaplanır.
Sadece hazırlanan siparişler iptal edilebilir.

## Canli Yayin Adresleri
- API: https://lunara-cafe-api.onrender.com
- WEB: https://qxxwas.github.io/bpr103-odev2-web-260053008/
