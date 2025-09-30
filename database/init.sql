-- Create database schema for lead capture system

-- Cities table (populated from GeoNames API)
CREATE TABLE IF NOT EXISTS cities (
    id SERIAL PRIMARY KEY,
    geoname_id INTEGER UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    country_code VARCHAR(2) NOT NULL,
    admin_code1 VARCHAR(20),
    admin_code2 VARCHAR(80),
    latitude DECIMAL(10, 8) NOT NULL,
    longitude DECIMAL(11, 8) NOT NULL,
    population INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Broker offices table
CREATE TABLE IF NOT EXISTS broker_offices (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    city_id INTEGER REFERENCES cities(id),
    address TEXT,
    phone VARCHAR(20),
    email VARCHAR(255),
    website VARCHAR(255),
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Leads table
CREATE TABLE IF NOT EXISTS leads (
    id SERIAL PRIMARY KEY,
    full_name VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(255) NOT NULL,
    city_id INTEGER REFERENCES cities(id),
    comment TEXT,
    broker_office_id INTEGER REFERENCES broker_offices(id),
    status VARCHAR(50) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_cities_name ON cities(name);
CREATE INDEX IF NOT EXISTS idx_cities_country_code ON cities(country_code);
CREATE INDEX IF NOT EXISTS idx_cities_coordinates ON cities(latitude, longitude);
CREATE INDEX IF NOT EXISTS idx_broker_offices_city_id ON broker_offices(city_id);
CREATE INDEX IF NOT EXISTS idx_broker_offices_active ON broker_offices(is_active);
CREATE INDEX IF NOT EXISTS idx_leads_city_id ON leads(city_id);
CREATE INDEX IF NOT EXISTS idx_leads_broker_office_id ON leads(broker_office_id);
CREATE INDEX IF NOT EXISTS idx_leads_status ON leads(status);
CREATE INDEX IF NOT EXISTS idx_leads_created_at ON leads(created_at);

-- Insert sample Norwegian cities (major cities with coordinates)
INSERT INTO cities (geoname_id, name, country_code, admin_code1, latitude, longitude, population) VALUES
(3143244, 'Oslo', 'NO', '03', 59.9139, 10.7522, 693494),
(3143244, 'Bergen', 'NO', '12', 60.3913, 5.3221, 286930),
(3143244, 'Trondheim', 'NO', '16', 63.4305, 10.3951, 198219),
(3143244, 'Stavanger', 'NO', '11', 58.9700, 5.7331, 144699),
(3143244, 'Kristiansand', 'NO', '10', 58.1467, 7.9956, 112647),
(3143244, 'Fredrikstad', 'NO', '01', 59.2205, 10.9347, 82085),
(3143244, 'Tromsø', 'NO', '19', 69.6492, 18.9553, 77544),
(3143244, 'Drammen', 'NO', '07', 59.7440, 10.2044, 101995),
(3143244, 'Skien', 'NO', '17', 59.2089, 9.6086, 54546),
(3143244, 'Ålesund', 'NO', '15', 62.4722, 6.1549, 52663);

-- Insert sample broker offices
INSERT INTO broker_offices (name, city_id, address, phone, email, website, latitude, longitude) VALUES
('Oslo Eiendomsmegler', 1, 'Karl Johans gate 1, 0154 Oslo', '+47 22 00 00 00', 'oslo@eiendomsmegler.no', 'https://oslo.eiendomsmegler.no', 59.9139, 10.7522),
('Bergen Bolig', 2, 'Torgallmenningen 1, 5014 Bergen', '+47 55 00 00 00', 'bergen@bolig.no', 'https://bergen.bolig.no', 60.3913, 5.3221),
('Trondheim Megler', 3, 'Munkegata 1, 7030 Trondheim', '+47 73 00 00 00', 'trondheim@megler.no', 'https://trondheim.megler.no', 63.4305, 10.3951),
('Stavanger Eiendom', 4, 'Olav V gate 1, 4005 Stavanger', '+47 51 00 00 00', 'stavanger@eiendom.no', 'https://stavanger.eiendom.no', 58.9700, 5.7331),
('Kristiansand Hus', 5, 'Markens gate 1, 4612 Kristiansand', '+47 38 00 00 00', 'kristiansand@hus.no', 'https://kristiansand.hus.no', 58.1467, 7.9956),
('Norges Eiendomsmegler', 1, 'Stortingsgata 30, 0161 Oslo', '+47 22 11 22 33', 'norges@eiendomsmegler.no', 'https://norges.eiendomsmegler.no', 59.9139, 10.7522),
('Nord Eiendom', 2, 'Bryggen 1, 5003 Bergen', '+47 55 11 22 33', 'nord@eiendom.no', 'https://nord.eiendom.no', 60.3913, 5.3221),
('Sør Eiendom', 5, 'Vestre Strandgate 1, 4612 Kristiansand', '+47 38 11 22 33', 'sor@eiendom.no', 'https://sor.eiendom.no', 58.1467, 7.9956),
('Tromsø Eiendom', 7, 'Storgata 1, 9008 Tromsø', '+47 77 00 00 00', 'tromso@eiendom.no', 'https://tromso.eiendom.no', 69.6492, 18.9553);