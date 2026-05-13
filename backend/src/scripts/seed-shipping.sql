
-- 1. DELETE OLD INFRASTRUCTURE (Clean Slate)
DELETE FROM shipping_option_rule;
DELETE FROM shipping_option;
DELETE FROM geo_zone;
DELETE FROM service_zone;
DELETE FROM fulfillment_set;
DELETE FROM stock_location;

-- 2. CREATE STOCK LOCATION (The Warehouse)
INSERT INTO stock_location (id, name, created_at, updated_at) 
VALUES ('sl_main_warehouse', 'Main Warehouse', now(), now());

-- 3. CREATE FULFILLMENT SET (The Shipping Office)
INSERT INTO fulfillment_set (id, name, type, created_at, updated_at) 
VALUES ('fset_tunisia', 'Tunisia Fulfillment Set', 'shipping', now(), now());

-- 4. CREATE SERVICE ZONE (The Delivery Route)
INSERT INTO service_zone (id, name, fulfillment_set_id, created_at, updated_at) 
VALUES ('szone_tunisia', 'Tunisia Zone', 'fset_tunisia', now(), now());

-- 5. CREATE GEO ZONE (Tunisia Country)
INSERT INTO geo_zone (id, country_code, type, service_zone_id, created_at, updated_at) 
VALUES ('gzone_tunisia', 'tn', 'country', 'szone_tunisia', now(), now());

-- 6. CREATE SHIPPING OPTION (The Standard Truck)
-- Using your default profile: sp_01KNSDS9CQAHGMBVMWKK26KK2R
-- Using direct manual provider: manual
INSERT INTO shipping_option (id, name, price_type, service_zone_id, shipping_profile_id, provider_id, created_at, updated_at) 
VALUES ('sopt_standard', 'Standard Delivery', 'flat', 'szone_tunisia', 'sp_01KNSDS9CQAHGMBVMWKK26KK2R', 'manual', now(), now());

-- 7. CREATE THE RULE (Link to Tunisia Region)
-- Using your region: reg_01KNVBJ46MA9MZF9ANW396Z4MA
INSERT INTO shipping_option_rule (id, shipping_option_id, attribute, operator, value, created_at, updated_at) 
VALUES ('sorule_tunisia', 'sopt_standard', 'region_id', 'eq', 'reg_01KNVBJ46MA9MZF9ANW396Z4MA', now(), now());

-- 8. SET THE PRICE (7 TND = 7000)
-- We'll try to update the amount column if it's there
UPDATE shipping_option SET amount = 7000 WHERE id = 'sopt_standard';
