export const KATEGORILER = [
    "sicak-kahve",
    "soguk-kahve",
    "kahvalti",
    "atistirmalik",
    "soguk-icecek",
    "tatli"
];

export function urunDenetle(veri) {
    const hatalar = [];

    if (typeof veri.ad !== "string" || veri.ad.trim().length < 2)
        hatalar.push("Urun adi gecersiz.");

    if (!KATEGORILER.includes(veri.kategori))
        hatalar.push("Kategori gecersiz.");

    if (typeof veri.fiyat !== "number" || !Number.isFinite(veri.fiyat) || veri.fiyat <= 0)
        hatalar.push("Fiyat pozitif bir sayi olmalidir.");

    if (typeof veri.aciklama !== "string" || !veri.aciklama.trim())
        hatalar.push("Aciklama zorunludur.");

    if (typeof veri.vejetaryen !== "boolean")
        hatalar.push("Vejetaryen bilgisi gecersiz.");

    if (typeof veri.stokta !== "boolean")
        hatalar.push("Stok bilgisi gecersiz.");

    return hatalar;
}
