import { readFile, writeFile } from "node:fs/promises";

async function oku(dosya) {
    const veri = await readFile(new URL(dosya, import.meta.url), "utf8");
    return JSON.parse(veri);
}

async function yaz(dosya, veri) {
    await writeFile(new URL(dosya, import.meta.url), JSON.stringify(veri, null, 2), "utf8");
}

export const urunleriOku = () => oku("./urunler.json");
export const urunleriYaz = veri => yaz("./urunler.json", veri);
export const siparisleriOku = () => oku("./siparisler.json");
export const siparisleriYaz = veri => yaz("./siparisler.json", veri);
