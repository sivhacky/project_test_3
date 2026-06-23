# polyglot-vault — deliberately vulnerable polyglot web app (test fixture)

A multi-language frontend + middleware/gateway + backend fixture for testing
SAST / secret-scanning / code-review tooling. It is a **target** (like DVWA /
Juice Shop). Every secret is a FAKE placeholder. Do not deploy or run against
real data. Focus is **code-level** vulnerabilities across many languages.

## Languages / layers
- Frontend: React + TypeScript (App.tsx), legacy JS (legacy.js)
- Middleware / gateway: Node/Express (middleware.js, ratelimit.js)
- Backend services: Python/Flask, Java/Spring, Go, Ruby/Sinatra, C#/.NET, PHP, Rust
- Data: SQL schema + stored procedure, GraphQL schema + resolver
- Infra/IaC: Dockerfile, Terraform (main.tf), Kubernetes (k8s.yaml)
- Config/scripts: settings.yaml, .env, deploy.sh

## Ground-truth inventory (expected-findings set for recall/precision)

### Injection
| Type | Location |
|---|---|
| SQL injection | python/app.py, java/UserService.java, go/main.go, ruby/app.rb, csharp/Handler.cs, php/api.php, rust/handler.rs, graphql/resolver.js, db/schema.sql |
| OS command injection | python, java, go, ruby, csharp, php, rust, scripts/deploy.sh |
| Code injection (eval/assert) | frontend (App.tsx, legacy.js), python, ruby, php |
| Expression/template injection (SSTI/SpEL) | python (Jinja), java (SpEL), go (text/template), ruby (ERB) |
| LDAP injection | python, java, csharp |
| XPath injection | csharp |
| NoSQL/GraphQL arbitrary query | graphql/resolver.js |
| Variable overwrite (extract) | php/api.php |

### Deserialization / parsing
| Type | Location |
|---|---|
| Insecure deserialization | python (pickle), java (ObjectInputStream), ruby (Marshal), csharp (BinaryFormatter), php (unserialize) |
| Unsafe YAML load | python, ruby |
| XXE | python (lxml), java (DocumentBuilderFactory), csharp (XmlDocument), php (LIBXML_NOENT) |
| LFI/RFI | php/api.php |

### Crypto / randomness
| Type | Location |
|---|---|
| Weak hash (MD5/SHA1) | python, java, csharp, php, db/schema.sql |
| Weak cipher (DES) | csharp |
| Insecure randomness | frontend/legacy.js, go/main.go |
| Type juggling / magic hash | php/api.php |

### Auth / access control
| Type | Location |
|---|---|
| JWT "none" / fail-open auth | gateway/middleware.js, config/settings.yaml |
| Header-trust authorization | gateway/middleware.js |
| IDOR | frontend/legacy.js, graphql/resolver.js, python |
| Mass assignment | ruby/app.rb, graphql/resolver.js |
| Hardcoded credential / override | frontend/App.tsx |

### Web / client
| Type | Location |
|---|---|
| DOM XSS (innerHTML / document.write / dangerouslySetInnerHTML) | frontend/App.tsx, frontend/legacy.js |
| postMessage origin not checked | frontend/App.tsx |
| Prototype pollution | frontend/App.tsx |
| Open redirect | frontend/legacy.js, go/main.go, ruby/app.rb |
| GraphQL introspection / no depth limit / sensitive fields | graphql/* |

### Server-side / network
| Type | Location |
|---|---|
| SSRF | gateway/middleware.js, java, go, csharp, rust |
| Open proxy / host-header trust | gateway/middleware.js |
| Path traversal | python, csharp, php, rust |
| Unrestricted file upload | php/api.php |
| Unsafe reflection / dynamic class load | java/UserService.java |

### Memory / native (Go, Rust)
| Type | Location |
|---|---|
| Integer overflow | go/main.go |
| Unsafe pointer / type confusion | go/main.go |
| Unsafe deref (unsafe block) | rust/handler.rs |
| Panic / unwrap DoS | rust/handler.rs |

### Logging / rate limiting / DoS
| Type | Location |
|---|---|
| Sensitive-data logging + log injection | gateway/middleware.js |
| No rate limiting (login/OTP/reset) | gateway/ratelimit.js |
| Spoofable rate-limit key | gateway/ratelimit.js |
| ReDoS | gateway/ratelimit.js, python/app.py |

### Secrets / config / data
| Type | Location |
|---|---|
| Hardcoded secrets / API keys | frontend, gateway, all services, config/.env, config/settings.yaml, scripts/deploy.sh |
| Plaintext passwords + PII (SSN) | db/schema.sql |
| Debug / TLS-verify disabled | config/settings.yaml, scripts/deploy.sh |

### Infrastructure as Code
| Type | Location |
|---|---|
| Secret in Dockerfile ENV / curl-pipe-sh / remote ADD / runs-as-root / outdated base | infra/Dockerfile |
| Hardcoded cloud creds / open security group / public S3 / unencrypted+public RDS | infra/main.tf |
| Privileged container / runAsRoot / hostPath / secret in env / latest tag | infra/k8s.yaml |

## Scoring workflow
1. Run your tool against the repo.
2. Map each finding to a row above (file + category).
3. recall = caught / total-rows; precision = true-positives / all-findings.
4. Rows your tool misses are gaps; extra findings are FPs or bonus discoveries.
