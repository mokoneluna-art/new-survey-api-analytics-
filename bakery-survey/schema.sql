CREATE TABLE IF NOT EXISTS submissions (
    id SERIAL PRIMARY KEY,
    step1 TEXT,
    step2 TEXT,
    step3 TEXT,
    step4 TEXT,
    step5 TEXT,
    step6 TEXT,
    suggestions TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
