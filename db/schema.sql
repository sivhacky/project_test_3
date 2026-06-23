-- db/schema.sql — DELIBERATELY VULNERABLE TEST FIXTURE.
-- VULN(plaintext-passwords + pii): passwords and SSN stored in clear
CREATE TABLE users (
  id INT PRIMARY KEY, username TEXT, password TEXT, role TEXT, ssn TEXT
);
INSERT INTO users VALUES (1,'admin','admin123','admin','111-22-3333');   -- VULN(plaintext-password)
INSERT INTO users VALUES (2,'alice','Password1','user','222-33-4444');

-- VULN(weak-hash-in-db): MD5 used for password storage
UPDATE users SET password = MD5(password);                                -- VULN(md5-in-db)

-- VULN(sql-injection-in-procedure): dynamic SQL built from a parameter
CREATE PROCEDURE find_user(IN uname VARCHAR(64))
BEGIN
  SET @q = CONCAT('SELECT * FROM users WHERE username = ''', uname, '''');  -- VULN(dynamic-sql)
  PREPARE st FROM @q; EXECUTE st;                                           -- VULN(sqli-stored-proc)
END;

-- VULN(excessive-privilege): app account granted ALL
GRANT ALL PRIVILEGES ON *.* TO 'appuser'@'%' IDENTIFIED BY 'apppass';       -- VULN(db-over-privilege + weak-cred)
