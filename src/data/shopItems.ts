import type { ShopItem } from '../types/game';

/**
 * "Elakin: Hece & Kelime Macerası" - Mağaza Ürünleri
 * Her kategoride en az 10 ürün olmak üzere toplam 60 özelleştirme öğesi.
 */
export const shopItems: ShopItem[] = [
  // 1. KARAKTERLER (10 adet)
  { id: 'char_fox', name: 'Kâşif Tilki', description: 'Başlangıç kahramanı sevimli orman tilkisi.', category: 'character', price: 0, iconKey: 'char_fox' },
  { id: 'char_owl', name: 'Bilge Baykuş', description: 'Harfleri çok seven akıllı orman baykuşu.', category: 'character', price: 60, iconKey: 'char_owl' },
  { id: 'char_cat', name: 'Minik Kedi', description: 'Mırıl mırıl okuma yapan tatlı tekir kedi.', category: 'character', price: 75, iconKey: 'char_cat' },
  { id: 'char_bunny', name: 'Pofuduk Tavşan', description: 'Zıp zıp zıplayan neşeli beyaz tavşan.', category: 'character', price: 90, iconKey: 'char_bunny' },
  { id: 'char_bear', name: 'Bal Ayı', description: 'Ormanın en sevimli kahverengi ayıcığı.', category: 'character', price: 105, iconKey: 'char_bear' },
  { id: 'char_frog', name: 'Zıpzıp Kurbağa', description: 'Gölette şarkı söyleyen yeşil kurbağa.', category: 'character', price: 115, iconKey: 'char_frog' },
  { id: 'char_panda', name: 'Şeker Panda', description: 'Bambu ormanından gelen sevimli panda.', category: 'character', price: 130, iconKey: 'char_panda' },
  { id: 'char_koala', name: 'Uykucu Koala', description: 'Okaliptüs ağacının tatlı koalası.', category: 'character', price: 145, iconKey: 'char_koala' },
  { id: 'char_penguin', name: 'Buz Pengueni', description: 'Kaymayı çok seven neşeli penguen.', category: 'character', price: 155, iconKey: 'char_penguin' },
  { id: 'char_lion', name: 'Cesur Aslan', description: 'Altın yeleli cesur macera aslanı.', category: 'character', price: 170, iconKey: 'char_lion' },

  // 2. ŞAPKALAR (10 adet)
  { id: 'hat_wizard', name: 'Sihirbaz Şapkası', description: 'Yıldızlı sihirbaz şapkası.', category: 'hat', price: 50, iconKey: 'hat_wizard' },
  { id: 'hat_cap', name: 'Kâşif Kepi', description: 'Güneşli günler için mavi kep.', category: 'hat', price: 55, iconKey: 'hat_cap' },
  { id: 'hat_beanie', name: 'Ponponlu Bere', description: 'Sıcacık kış beresi.', category: 'hat', price: 65, iconKey: 'hat_beanie' },
  { id: 'hat_party', name: 'Parti Külahı', description: 'Renkli kutlama şapkası.', category: 'hat', price: 70, iconKey: 'hat_party' },
  { id: 'hat_pirate', name: 'Korsan Şapkası', description: 'Deniz altı macerası için korsan şapkası.', category: 'hat', price: 85, iconKey: 'hat_pirate' },
  { id: 'hat_flower', name: 'Çiçekli Taç', description: 'Bahar çiçeklerinden örülü taç.', category: 'hat', price: 95, iconKey: 'hat_flower' },
  { id: 'hat_chef', name: 'Aşçı Şapkası', description: 'Usta aşçıların beyaz şapkası.', category: 'hat', price: 105, iconKey: 'hat_chef' },
  { id: 'hat_cowboy', name: 'Kovboy Şapkası', description: 'Macera yollarının kahverengi şapkası.', category: 'hat', price: 115, iconKey: 'hat_cowboy' },
  { id: 'hat_crown', name: 'Kral Tacı', description: 'Parlayan altın taç.', category: 'hat', price: 130, iconKey: 'hat_crown' },
  { id: 'hat_astronaut', name: 'Astronot Kaskı', description: 'Uzay istasyonu için özel kask.', category: 'hat', price: 145, iconKey: 'hat_astronaut' },

  // 3. GÖZLÜKLER (10 adet)
  { id: 'glasses_sun', name: 'Güneş Gözlüğü', description: 'Havalı siyah güneş gözlüğü.', category: 'glasses', price: 55, iconKey: 'glasses_sun' },
  { id: 'glasses_round', name: 'Bilgin Gözlüğü', description: 'Yuvarlak çerçeveli okuma gözlüğü.', category: 'glasses', price: 65, iconKey: 'glasses_round' },
  { id: 'glasses_star', name: 'Yıldız Gözlük', description: 'Parlayan yıldız gözlük.', category: 'glasses', price: 75, iconKey: 'glasses_star' },
  { id: 'glasses_heart', name: 'Kalp Gözlük', description: 'Sevimli pembe kalp gözlük.', category: 'glasses', price: 85, iconKey: 'glasses_heart' },
  { id: 'glasses_ocean', name: 'Deniz Gözlüğü', description: 'Su altı dalış gözlüğü.', category: 'glasses', price: 95, iconKey: 'glasses_ocean' },
  { id: 'glasses_cat', name: 'Kedi Çerçeve', description: 'Eğlenceli mor kedi gözlüğü.', category: 'glasses', price: 105, iconKey: 'glasses_cat' },
  { id: 'glasses_rainbow', name: 'Gökkuşağı Cam', description: 'Renkli gökkuşağı gözlük.', category: 'glasses', price: 115, iconKey: 'glasses_rainbow' },
  { id: 'glasses_pilot', name: 'Pilot Gözlüğü', description: 'Gökyüzü pilotlarının gözlüğü.', category: 'glasses', price: 125, iconKey: 'glasses_pilot' },
  { id: 'glasses_cyber', name: 'Uzay Vizörü', description: 'Fütüristik neon uzay gözlüğü.', category: 'glasses', price: 135, iconKey: 'glasses_cyber' },
  { id: 'glasses_gold', name: 'Altın Çerçeve', description: 'Işıltılı altın gözlük.', category: 'glasses', price: 150, iconKey: 'glasses_gold' },

  // 4. PELERİNLER & KANATLAR (10 adet)
  { id: 'cape_super', name: 'Süper Pelerin', description: 'Klasik kırmızı süper kahraman pelerini.', category: 'cape', price: 90, iconKey: 'cape_super' },
  { id: 'cape_sky', name: 'Gökyüzü Pelerini', description: 'Ferah mavi rüzgar pelerini.', category: 'cape', price: 100, iconKey: 'cape_sky' },
  { id: 'cape_forest', name: 'Orman Pelerini', description: 'Zümrüt yeşili yaprak pelerin.', category: 'cape', price: 110, iconKey: 'cape_forest' },
  { id: 'cape_sun', name: 'Güneş Pelerini', description: 'Altın sarısı sıcak pelerin.', category: 'cape', price: 120, iconKey: 'cape_sun' },
  { id: 'cape_royal', name: 'Kraliyet Pelerini', description: 'Yıldızlı mor kadife pelerin.', category: 'cape', price: 130, iconKey: 'cape_royal' },
  { id: 'cape_wing', name: 'Peri Kanadı', description: 'Işıltılı masal perisi kanatları.', category: 'cape', price: 140, iconKey: 'cape_wing' },
  { id: 'cape_butterfly', name: 'Kelebek Kanadı', description: 'Pembe kelebek kanatları.', category: 'cape', price: 150, iconKey: 'cape_butterfly' },
  { id: 'cape_angel', name: 'Bulut Kanadı', description: 'Pofuduk beyaz melek kanatları.', category: 'cape', price: 160, iconKey: 'cape_angel' },
  { id: 'cape_dragon', name: 'Ejderha Kanadı', description: 'Kızıl ejderha kanatları.', category: 'cape', price: 175, iconKey: 'cape_dragon' },
  { id: 'cape_star', name: 'Galaksi Pelerini', description: 'Gece yıldızlı uzay pelerini.', category: 'cape', price: 190, iconKey: 'cape_star' },

  // 5. DEKOR & AKSESUARLAR (10 adet)
  { id: 'decor_rainbow_balloon', name: 'Uçan Balon', description: 'Yanında süzülen pembe balon.', category: 'decor', price: 70, iconKey: 'decor_rainbow_balloon' },
  { id: 'decor_blue_balloon', name: 'Mavi Balon', description: 'Gökyüzü mavisi parti balonu.', category: 'decor', price: 75, iconKey: 'decor_blue_balloon' },
  { id: 'decor_magic_wand', name: 'Sihirli Asa', description: 'Yıldızlı sihirli peri asası.', category: 'decor', price: 90, iconKey: 'decor_magic_wand' },
  { id: 'decor_star_buddy', name: 'Yıldız Dostu', description: 'Yanında parlayan minik yıldız.', category: 'decor', price: 100, iconKey: 'decor_star_buddy' },
  { id: 'decor_flower', name: 'Güneş Çiçeği', description: 'Neşeli papatya çiçeği.', category: 'decor', price: 110, iconKey: 'decor_flower' },
  { id: 'decor_book', name: 'Masal Kitabı', description: 'Altın sayfalı hikaye kitabı.', category: 'decor', price: 120, iconKey: 'decor_book' },
  { id: 'decor_kite', name: 'Renkli Uçurtma', description: 'Rüzgarda süzülen uçurtma.', category: 'decor', price: 130, iconKey: 'decor_kite' },
  { id: 'decor_planet', name: 'Minik Gezegen', description: 'Halkalı minik oyuncak gezegen.', category: 'decor', price: 140, iconKey: 'decor_planet' },
  { id: 'decor_garden_rocket', name: 'Bahçe Roketi', description: 'Renkli macera roketi.', category: 'decor', price: 150, iconKey: 'decor_garden_rocket' },
  { id: 'decor_trophy', name: 'Altın Kupa', description: 'Parlayan şampiyonluk kupası.', category: 'decor', price: 165, iconKey: 'decor_trophy' },

  // 6. MİKROFONLAR (10 adet)
  { id: 'mic_sky', name: 'Bulut Mikrofon', description: 'Gökyüzü mavisi mikrofon.', category: 'micEffect', price: 80, iconKey: 'mic_sky' },
  { id: 'mic_mint', name: 'Nane Mikrofon', description: 'Orman yeşili taze mikrofon.', category: 'micEffect', price: 90, iconKey: 'mic_mint' },
  { id: 'mic_candy', name: 'Şeker Mikrofon', description: 'Çilek pembesi tatlı mikrofon.', category: 'micEffect', price: 100, iconKey: 'mic_candy' },
  { id: 'mic_coral', name: 'Mercan Mikrofon', description: 'Deniz mercanı renginde mikrofon.', category: 'micEffect', price: 115, iconKey: 'mic_coral' },
  { id: 'mic_violet', name: 'Lavanta Mikrofon', description: 'Mor lavanta ışıklı mikrofon.', category: 'micEffect', price: 130, iconKey: 'mic_violet' },
  { id: 'mic_silver', name: 'Gümüş Mikrofon', description: 'Parlak gümüş sahne mikrofonu.', category: 'micEffect', price: 145, iconKey: 'mic_silver' },
  { id: 'mic_ruby', name: 'Yakut Mikrofon', description: 'Kırmızı yakut taşlı mikrofon.', category: 'micEffect', price: 160, iconKey: 'mic_ruby' },
  { id: 'mic_cosmic', name: 'Uzay Mikrofon', description: 'Yıldızlı gece mavisi mikrofon.', category: 'micEffect', price: 175, iconKey: 'mic_cosmic' },
  { id: 'mic_gold', name: 'Altın Mikrofon', description: 'Yıldızların parladığı altın mikrofon.', category: 'micEffect', price: 185, iconKey: 'mic_gold' },
  { id: 'mic_rainbow', name: 'Gökkuşağı Mikrofon', description: 'Gökkuşağı ışıltılı özel mikrofon.', category: 'micEffect', price: 200, iconKey: 'mic_rainbow' },
];
