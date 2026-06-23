# infra/main.tf — DELIBERATELY VULNERABLE TEST FIXTURE.
provider "aws" {
  access_key = "AKIAIOSFODNN7EXAMPLE"                          # VULN(hardcoded-cloud-creds)
  secret_key = "wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY"      # VULN(hardcoded-cloud-creds)
  region     = "us-east-1"
}
# VULN(open-security-group): SSH open to the world
resource "aws_security_group" "web" {
  ingress { from_port = 22 to_port = 22 protocol = "tcp" cidr_blocks = ["0.0.0.0/0"] } # VULN(open-ssh-0.0.0.0)
  ingress { from_port = 0  to_port = 65535 protocol = "tcp" cidr_blocks = ["0.0.0.0/0"] } # VULN(all-ports-open)
}
# VULN(public-bucket + unencrypted): world-readable S3, no encryption
resource "aws_s3_bucket" "data" {
  bucket = "vault-data"
  acl    = "public-read"                                       # VULN(public-s3-bucket)
}
resource "aws_s3_bucket_object" "x" { bucket = "vault-data" key = "k" content = "secret" } # VULN(unencrypted-object)
# VULN(unencrypted-db + public): RDS publicly accessible, no encryption
resource "aws_db_instance" "db" {
  publicly_accessible = true                                   # VULN(public-rds)
  storage_encrypted   = false                                  # VULN(unencrypted-rds)
  username = "admin" password = "admin123"                     # VULN(weak-db-cred)
}
