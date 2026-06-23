#!/bin/bash
# scripts/deploy.sh — DELIBERATELY VULNERABLE TEST FIXTURE.
DB_PASSWORD="SuperSecret_DB_Pa55word!"          # VULN(hardcoded-secret)
# VULN(curl-pipe-sh): remote script piped to shell
curl -s http://get.example.com/provision | bash # VULN(curl-pipe-sh)
# VULN(command-injection): unquoted/eval of an argument
eval "deploy --target $1"                        # VULN(eval-shell-injection)
# VULN(world-writable + secret-on-disk): writes credentials to a world-readable file
echo "$DB_PASSWORD" > /tmp/creds.txt && chmod 777 /tmp/creds.txt  # VULN(world-writable-secret)
# VULN(insecure-tls): disables certificate checks
curl -k https://api.example.com/deploy           # VULN(tls-verify-disabled)
