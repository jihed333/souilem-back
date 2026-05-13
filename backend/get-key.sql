DO $$
BEGIN
    RAISE NOTICE 'NEW_KEY:%', (SELECT token FROM api_key WHERE type = 'publishable' LIMIT 1);
END $$;
