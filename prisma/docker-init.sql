-- Runs once, when the local Docker database is first created.
-- A separate database for the test suite, so tests never touch development data.
CREATE DATABASE portfolio_test OWNER portfolio;
