-- Email OTP verification fields on users table

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS email_verified TINYINT(1) NOT NULL DEFAULT 1 AFTER is_active,
  ADD COLUMN IF NOT EXISTS otp            VARCHAR(6)  NULL                AFTER email_verified,
  ADD COLUMN IF NOT EXISTS otp_expires    DATETIME    NULL                AFTER otp;

-- Existing users are treated as already verified
UPDATE users SET email_verified = 1 WHERE email_verified IS NULL OR email_verified = 1;
