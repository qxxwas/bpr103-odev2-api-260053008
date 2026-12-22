import express from "express";
import cors from "cors";
import { urunleriOku, urunleriYaz, siparisleriOku, siparisleriYaz } from "./depo.js";
import { KATEGORILER, urunDenetle } from "./denetim.js";

const app = express();
const port = process.env.PORT || 3000;

app.use(cors({
    origin: ["https://qxxwas.github.io", "http://localhost:5173"]
}));

app.use(express.json());

app.get("/", (req, res) => {
    res.json({
        ad: "LUNARA Beach Cafe API",
        yollar: [
            "GET /api/urunler",
            "GET /api/urunler/istatistik",
            "GET /api/urunler/:id"
        ]
    });
});

app.get("/api/urunler", async (req, res, next) => {
    try {
        let urunler = await urunleriOku();
        const { kategori, ara, vejetaryen, stokta, enFazlaFiyat, sirala } = req.query;

        if (kategori !== undefined) {
            if (!KATEGORILER.includes(kategori)) {
                return res.status(400).json({ hata: "Geçersiz kategori." });
            }
            urunler = urunler.filter(u => u.kategori === kategori);
        }

        if (ara !== undefined) {
            if (typeof ara !== "string") {
                return res.status(400).json({ hata: "Geçersiz arama." });
            }
            const metin = ara.toLocaleLowerCase("tr");
            urunler = urunler.filter(u =>
                u.ad.toLocaleLowerCase("tr").includes(metin) ||
                u.aciklama.toLocaleLowerCase("tr").includes(metin)
            );
        }

        if (vejetaryen !== undefined) {
            if (vejetaryen !== "true") {
                return res.status(400).json({ hata: "Geçersiz vejetaryen filtresi." });
            }
            urunler = urunler.filter(u => u.vejetaryen);
        }

        if (stokta !== undefined) {
            if (stokta !== "true") {
                return res.status(400).json({ hata: "Geçersiz stok filtresi." });
            }
            urunler = urunler.filter(u => u.stokta);
        }

        if (enFazlaFiyat !== undefined) {
            if (typeof enFazlaFiyat !== "string" ||
                enFazlaFiyat.trim() === "" ||
                !Number.isFinite(Number(enFazlaFiyat))) {
                return res.status(400).json({ hata: "Geçersiz fiyat." });
            }
            urunler = urunler.filter(u => u.fiyat <= Number(enFazlaFiyat));
        }

        if (sirala !== undefined) {
            if (sirala === "fiyat-artan") {
                urunler = [...urunler].sort((a, b) => a.fiyat - b.fiyat);
            } else if (sirala === "fiyat-azalan") {
                urunler = [...urunler].sort((a, b) => b.fiyat - a.fiyat);
            } else {
                return res.status(400).json({ hata: "Geçersiz sıralama." });
            }
        }

        res.json(urunler);
    } catch (hata) {
        next(hata);
    }
});

app.get("/api/urunler/istatistik", async (req, res, next) => {
    try {
        const urunler = await urunleriOku();
        const kategoriler = {};
        let toplam = 0;
        let stoktaOlmayan = 0;

        for (const kategori of KATEGORILER) {
            kategoriler[kategori] = 0;
        }

        for (const urun of urunler) {
            toplam += urun.fiyat;
            kategoriler[urun.kategori]++;
            if (!urun.stokta) stoktaOlmayan++;
        }

        res.json({
            urunSayisi: urunler.length,
            ortalamaFiyat: urunler.length ? Math.round(toplam / urunler.length) : 0,
            stoktaOlmayan,
            kategoriler
        });
    } catch (hata) {
        next(hata);
    }
});

app.get("/api/urunler/:id", async (req, res, next) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id < 1) {
            return res.status(400).json({ hata: "Geçersiz ürün numarası." });
        }

        const urunler = await urunleriOku();
        const urun = urunler.find(u => u.id === id);

        if (!urun) {
            return res.status(404).json({ hata: "Ürün bulunamadı." });
        }

        res.json(urun);
    } catch (hata) {
        next(hata);
    }
});

app.post("/api/urunler", async (req, res, next) => {
    try {
        const veri = req.body || {};
        const hatalar = urunDenetle(veri);

        if (hatalar.length) {
            return res.status(400).json({
                hata: "Gecersiz urun bilgileri.",
                ayrintilar: hatalar
            });
        }

        const urunler = await urunleriOku();
        const urun = {
            id: Math.max(0, ...urunler.map(u => u.id)) + 1,
            ad: veri.ad.trim(),
            kategori: veri.kategori,
            fiyat: veri.fiyat,
            aciklama: veri.aciklama.trim(),
            vejetaryen: veri.vejetaryen,
            stokta: veri.stokta
        };

        urunler.push(urun);
        await urunleriYaz(urunler);
        res.status(201).json(urun);
    } catch (hata) {
        next(hata);
    }
});

app.put("/api/urunler/:id", async (req, res, next) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id < 1)
            return res.status(400).json({ hata: "Gecersiz ID." });

        const urunler = await urunleriOku();
        const index = urunler.findIndex(u => u.id === id);

        if (index === -1)
            return res.status(404).json({ hata: "Urun bulunamadi." });

        const veri = req.body || {};
        const hatalar = urunDenetle(veri);

        if (hatalar.length)
            return res.status(400).json({
                hata: "Gecersiz urun bilgileri.",
                ayrintilar: hatalar
            });

        urunler[index] = {
            id,
            ad: veri.ad.trim(),
            kategori: veri.kategori,
            fiyat: veri.fiyat,
            aciklama: veri.aciklama.trim(),
            vejetaryen: veri.vejetaryen,
            stokta: veri.stokta
        };

        await urunleriYaz(urunler);
        res.json(urunler[index]);
    } catch (hata) {
        next(hata);
    }
});

app.delete("/api/urunler/:id", async (req, res, next) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id < 1)
            return res.status(400).json({ hata: "Gecersiz ID." });

        const urunler = await urunleriOku();

        if (!urunler.some(u => u.id === id))
            return res.status(404).json({ hata: "Urun bulunamadi." });

        await urunleriYaz(urunler.filter(u => u.id !== id));
        res.status(204).end();
    } catch (hata) {
        next(hata);
    }
});

app.post("/api/siparisler", async (req, res, next) => {
    try {
        const { masaNo, kalemler } = req.body || {};
        const hatalar = [];
        const urunler = await urunleriOku();
        const yeniKalemler = [];
        const kullanilan = new Set();

        if (!Number.isInteger(masaNo) || masaNo < 1 || masaNo > 30)
            hatalar.push("Masa numarasi 1-30 arasinda olmalidir.");

        if (!Array.isArray(kalemler) || !kalemler.length) {
            hatalar.push("Sepet bos olamaz.");
        } else {
            kalemler.forEach((kalem, index) => {
                const sira = `${index + 1}. kalem: `;
                const { urunId, adet } = kalem || {};
                const urun = urunler.find(u => u.id === urunId);

                if (!urun)
                    hatalar.push(sira + "Urun bulunamadi.");
                else if (!urun.stokta)
                    hatalar.push(sira + "Urun stokta yok.");

                if (!Number.isInteger(adet) || adet < 1 || adet > 10)
                    hatalar.push(sira + "Adet 1-10 arasinda olmalidir.");

                if (kullanilan.has(urunId))
                    hatalar.push(sira + "Ayni urun tekrar eklenemez.");

                kullanilan.add(urunId);

                if (urun && Number.isInteger(adet) && adet >= 1 && adet <= 10) {
                    yeniKalemler.push({
                        urunId,
                        ad: urun.ad,
                        adet,
                        birimFiyat: urun.fiyat,
                        araToplam: Math.round(urun.fiyat * adet * 100) / 100
                    });
                }
            });
        }

        if (hatalar.length)
            return res.status(400).json({
                hata: "Gecersiz siparis.",
                ayrintilar: hatalar
            });

        const siparisler = await siparisleriOku();
        const siparis = {
            id: Math.max(0, ...siparisler.map(s => s.id)) + 1,
            masaNo,
            kalemler: yeniKalemler,
            toplam: Math.round(yeniKalemler.reduce((t, k) => t + k.araToplam, 0) * 100) / 100,
            durum: "hazirlaniyor",
            olusturmaTarihi: new Date().toISOString()
        };

        siparisler.push(siparis);
        await siparisleriYaz(siparisler);
        res.status(201).json(siparis);
    } catch (hata) {
        next(hata);
    }
});

const DURUMLAR = ["hazirlaniyor", "hazir", "teslim-edildi"];

app.get("/api/siparisler", async (req, res, next) => {
    try {
        let siparisler = await siparisleriOku();
        const { durum } = req.query;

        if (durum !== undefined) {
            if (!DURUMLAR.includes(durum))
                return res.status(400).json({ hata: "Gecersiz durum." });

            siparisler = siparisler.filter(s => s.durum === durum);
        }

        siparisler.sort((a, b) =>
            b.olusturmaTarihi.localeCompare(a.olusturmaTarihi)
        );

        res.json(siparisler);
    } catch (hata) {
        next(hata);
    }
});

app.get("/api/siparisler/:id", async (req, res, next) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id < 1)
            return res.status(400).json({ hata: "Gecersiz ID." });

        const siparisler = await siparisleriOku();
        const siparis = siparisler.find(s => s.id === id);

        if (!siparis)
            return res.status(404).json({ hata: "Siparis bulunamadi." });

        res.json(siparis);
    } catch (hata) {
        next(hata);
    }
});

app.put("/api/siparisler/:id", async (req, res, next) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id < 1)
            return res.status(400).json({ hata: "Gecersiz ID." });

        const siparisler = await siparisleriOku();
        const siparis = siparisler.find(s => s.id === id);

        if (!siparis)
            return res.status(404).json({ hata: "Siparis bulunamadi." });

        const yeniDurum = req.body?.durum;
        const mevcut = DURUMLAR.indexOf(siparis.durum);

        if (!DURUMLAR.includes(yeniDurum) ||
            mevcut < 0 ||
            DURUMLAR[mevcut + 1] !== yeniDurum)
            return res.status(400).json({ hata: "Gecersiz durum gecisi." });

        siparis.durum = yeniDurum;
        await siparisleriYaz(siparisler);
        res.json(siparis);
    } catch (hata) {
        next(hata);
    }
});

app.delete("/api/siparisler/:id", async (req, res, next) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id < 1)
            return res.status(400).json({ hata: "Gecersiz ID." });

        const siparisler = await siparisleriOku();
        const siparis = siparisler.find(s => s.id === id);

        if (!siparis)
            return res.status(404).json({ hata: "Siparis bulunamadi." });

        if (siparis.durum !== "hazirlaniyor")
            return res.status(400).json({ hata: "Bu siparis iptal edilemez." });

        await siparisleriYaz(siparisler.filter(s => s.id !== id));
        res.status(204).end();
    } catch (hata) {
        next(hata);
    }
});

app.use((req, res) => {
    res.status(404).json({ hata: "Adres bulunamadı." });
});

app.use((hata, req, res, next) => {
    if (hata.type === "entity.parse.failed") {
        return res.status(400).json({ hata: "Geçersiz JSON." });
    }
    console.error(hata);
    res.status(500).json({ hata: "Sunucu hatası." });
});

app.listen(port, () => {
    console.log("LUNARA API port: " + port);
});
