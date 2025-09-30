import 'reflect-metadata';
import { AppDataSource } from '../data-source';
import { City } from '../entities/city.entity';
import { BrokerOffice } from '../entities/broker-office.entity';

async function ensureCity(ds: typeof AppDataSource, data: Partial<City>): Promise<City> {
  const repo = ds.getRepository(City);
  const existing = await repo.findOne({ where: { name: data.name as string } });
  if (existing) return existing;
  const entity = repo.create(data);
  return repo.save(entity);
}

async function ensureBrokerOffice(ds: typeof AppDataSource, data: Partial<BrokerOffice>): Promise<BrokerOffice> {
  const repo = ds.getRepository(BrokerOffice);
  const existing = await repo.findOne({ where: { name: data.name as string } });
  if (existing) return existing;
  const entity = repo.create(data);
  return repo.save(entity);
}

async function run() {
  await AppDataSource.initialize();

  const oslo = await ensureCity(AppDataSource, {
    geoname_id: 3143244,
    name: 'Oslo',
    country_code: 'NO',
    admin_code1: '03',
    admin_code2: '0301',
    latitude: 59.9139 as unknown as number,
    longitude: 10.7522 as unknown as number,
    population: 693494,
  });

  const bergen = await ensureCity(AppDataSource, {
    geoname_id: 3143245,
    name: 'Bergen',
    country_code: 'NO',
    admin_code1: '12',
    admin_code2: '1201',
    latitude: 60.3913 as unknown as number,
    longitude: 5.3221 as unknown as number,
    population: 286930,
  });

  const trondheim = await ensureCity(AppDataSource, {
    geoname_id: 3143246,
    name: 'Trondheim',
    country_code: 'NO',
    admin_code1: '16',
    admin_code2: '5001',
    latitude: 63.4305 as unknown as number,
    longitude: 10.3951 as unknown as number,
    population: 198219,
  });

  const stavanger = await ensureCity(AppDataSource, {
    geoname_id: 3143247,
    name: 'Stavanger',
    country_code: 'NO',
    admin_code1: '11',
    admin_code2: '1103',
    latitude: 58.9700 as unknown as number,
    longitude: 5.7331 as unknown as number,
    population: 144699,
  });

  const tromso = await ensureCity(AppDataSource, {
    geoname_id: 3143248,
    name: 'Tromsø',
    country_code: 'NO',
    admin_code1: '19',
    admin_code2: '5401',
    latitude: 69.6492 as unknown as number,
    longitude: 18.9553 as unknown as number,
    population: 77544,
  });

  await ensureBrokerOffice(AppDataSource, {
    name: 'Oslo Eiendomsmegler',
    city_id: oslo.id,
    address: 'Karl Johans gate 1, 0154 Oslo',
    phone: '+47 22 00 00 00',
    email: 'oslo@eiendomsmegler.no',
    website: 'https://oslo.eiendomsmegler.no',
    latitude: 59.9139 as unknown as number,
    longitude: 10.7522 as unknown as number,
  });

  await ensureBrokerOffice(AppDataSource, {
    name: 'Norges Eiendomsmegler',
    city_id: oslo.id,
    address: 'Stortingsgata 30, 0161 Oslo',
    phone: '+47 22 11 22 33',
    email: 'norges@eiendomsmegler.no',
    website: 'https://norges.eiendomsmegler.no',
    latitude: 59.9139 as unknown as number,
    longitude: 10.7522 as unknown as number,
  });

  await ensureBrokerOffice(AppDataSource, {
    name: 'Bergen Bolig',
    city_id: bergen.id,
    address: 'Torgallmenningen 1, 5014 Bergen',
    phone: '+47 55 00 00 00',
    email: 'bergen@bolig.no',
    website: 'https://bergen.bolig.no',
    latitude: 60.3913 as unknown as number,
    longitude: 5.3221 as unknown as number,
  });

  await ensureBrokerOffice(AppDataSource, {
    name: 'Trondheim Megler',
    city_id: trondheim.id,
    address: 'Munkegata 1, 7030 Trondheim',
    phone: '+47 73 00 00 00',
    email: 'trondheim@megler.no',
    website: 'https://trondheim.megler.no',
    latitude: 63.4305 as unknown as number,
    longitude: 10.3951 as unknown as number,
  });

  await ensureBrokerOffice(AppDataSource, {
    name: 'Stavanger Eiendom',
    city_id: stavanger.id,
    address: 'Olav V gate 1, 4005 Stavanger',
    phone: '+47 51 00 00 00',
    email: 'stavanger@eiendom.no',
    website: 'https://stavanger.eiendom.no',
    latitude: 58.9700 as unknown as number,
    longitude: 5.7331 as unknown as number,
  });

  await ensureBrokerOffice(AppDataSource, {
    name: 'Tromsø Eiendom',
    city_id: tromso.id,
    address: 'Storgata 1, 9008 Tromsø',
    phone: '+47 77 00 00 00',
    email: 'tromso@eiendom.no',
    website: 'https://tromso.eiendom.no',
    latitude: 69.6492 as unknown as number,
    longitude: 18.9553 as unknown as number,
  });

  await AppDataSource.destroy();
}

run().catch(async (err) => {
  console.error('❌ Seeding failed:', err);
  try { await AppDataSource.destroy(); } catch {}
  process.exit(1);
});