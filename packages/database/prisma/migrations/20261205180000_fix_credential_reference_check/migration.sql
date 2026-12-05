-- PostgreSQL regular expressions accept repetition bounds up to 255 (RE_DUP_MAX):
-- the constraint created in 20261205171220 used {1,256} and rejected every insert.
ALTER TABLE "integration_credentials"
    DROP CONSTRAINT "integration_credentials_reference_check";

ALTER TABLE "integration_credentials"
    ADD CONSTRAINT "integration_credentials_reference_check"
    CHECK (char_length("secret_reference") BETWEEN 1 AND 256
        AND "secret_reference" ~ '^[A-Za-z0-9_./:-]+$');
