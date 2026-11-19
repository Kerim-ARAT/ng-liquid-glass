export type Status = 'online' | 'away' | 'offline';

export interface Person {
  id: number;
  name: string;
  title: string;
  department: string;
  status: Status;
}

export const DEPARTMENTS: Record<string, string> = {
  design: 'Tasarım',
  engineering: 'Mühendislik',
  finance: 'Finans',
  legal: 'Hukuk',
  marketing: 'Pazarlama',
  operations: 'Operasyon',
  research: 'Araştırma',
  sales: 'Satış',
};

export const STATUS: Record<Status, string> = {
  online: 'Çevrimiçi',
  away: 'Uzakta',
  offline: 'Çevrimdışı',
};

const rows: [string, string, string, Status][] = [
  ['Ada Kervan', 'Ürün tasarımcısı', 'design', 'online'],
  ['Baran Tuncel', 'Ön yüz geliştirici', 'engineering', 'online'],
  ['Cemre Ilgaz', 'Mali analist', 'finance', 'away'],
  ['Defne Sarıçam', 'Sözleşme uzmanı', 'legal', 'offline'],
  ['Eren Bozkurtlu', 'İçerik yöneticisi', 'marketing', 'online'],
  ['Feyza Karamtaş', 'Lojistik planlayıcı', 'operations', 'away'],
  ['Gökay Ilıcalı', 'Araştırmacı', 'research', 'online'],
  ['Hazal Tekinsoy', 'Satış temsilcisi', 'sales', 'offline'],
  ['Irmak Deliorman', 'Arayüz tasarımcısı', 'design', 'away'],
  ['Kaan Yelkenci', 'Arka uç geliştirici', 'engineering', 'online'],
  ['Lale Esenkaya', 'Bütçe uzmanı', 'finance', 'online'],
  ['Mert Çağlayıcı', 'Hukuk danışmanı', 'legal', 'away'],
  ['Nehir Aksungur', 'Marka yöneticisi', 'marketing', 'offline'],
  ['Onur Taşdelenli', 'Tesis sorumlusu', 'operations', 'online'],
  ['Pelin Ovacıklı', 'Veri bilimci', 'research', 'away'],
  ['Rüzgar Kemerli', 'Bölge müdürü', 'sales', 'online'],
  ['Selin Akdoğanlı', 'Hareket tasarımcısı', 'design', 'offline'],
  ['Tolga Fırtınalı', 'Altyapı mühendisi', 'engineering', 'away'],
  ['Umay Gölbaşlı', 'Muhasebe uzmanı', 'finance', 'offline'],
  ['Volkan Serinçay', 'Uyum sorumlusu', 'legal', 'online'],
  ['Yağmur Tepecik', 'Sosyal medya uzmanı', 'marketing', 'away'],
  ['Zeren Kuşaklı', 'Süreç analisti', 'operations', 'offline'],
  ['Alp Bulutoğlu', 'Kullanıcı araştırmacısı', 'research', 'online'],
  ['Bade Yamaçlı', 'Müşteri yöneticisi', 'sales', 'away'],
  ['Cihan Dereköylü', 'Mobil geliştirici', 'engineering', 'online'],
  ['Duru Saklıbel', 'Görsel tasarımcı', 'design', 'online'],
  ['Emir Kayalıdere', 'Satın alma uzmanı', 'operations', 'away'],
  ['Funda Ilgınlı', 'Kampanya uzmanı', 'marketing', 'online'],
];

/** Made-up people; `id` doubles as the order they joined in. */
export const PEOPLE: Person[] = rows.map(([name, title, department, status], id) => ({ id, name, title, department, status }));
