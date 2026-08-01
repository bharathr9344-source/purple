const CLASSES = [
  {
    key: "sql",
    match: /sql|sqli|injection/i,
    title: "SQL Injection",
    vulnerable: {
      label: "Vulnerable · string concatenation",
      code: "const q = `SELECT * FROM users\n         WHERE name = '${req.query.name}'`;\ndb.execute(q);",
    },
    secure: {
      label: "Secure · parameterized query",
      code: "const q = 'SELECT * FROM users WHERE name = ?';\ndb.execute(q, [req.query.name]);",
    },
  },
  {
    key: "nosql",
    match: /nosql|operator|mongo/i,
    title: "NoSQL Injection",
    vulnerable: {
      label: "Vulnerable · raw object from the body",
      code: "db.users.findOne({\n  username: req.body.username,\n  password: req.body.password,\n});",
    },
    secure: {
      label: "Secure · typed, string-only input",
      code: "db.users.findOne({\n  username: String(req.body.username),\n  password: hash(String(req.body.password)),\n});",
    },
  },
  {
    key: "idor",
    match: /idor|access control|broken access|object/i,
    title: "Broken Access Control / IDOR",
    vulnerable: {
      label: "Vulnerable · checks login, not ownership",
      code: "if (req.user) {\n  const rec = db.records.get(req.params.id);\n  res.json(rec);\n}",
    },
    secure: {
      label: "Secure · object-level authorization",
      code: "const rec = db.records.get(req.params.id);\nif (rec.ownerId !== req.user.id) return 403;\nres.json(rec);",
    },
  },
  {
    key: "xss",
    match: /xss|cross-site|feedback|review/i,
    title: "Cross-Site Scripting (XSS)",
    vulnerable: {
      label: "Vulnerable · raw HTML output",
      code: "messageEl.innerHTML = comment.body;\n// '<script>alert(1)</script>' runs",
    },
    secure: {
      label: "Secure · encoded output",
      code: "messageEl.textContent = comment.body;\n// rendered as inert text, never code",
    },
  },
  {
    key: "csrf",
    match: /csrf|forged|token/i,
    title: "Cross-Site Request Forgery (CSRF)",
    vulnerable: {
      label: "Vulnerable · no anti-CSRF token",
      code: "<form action=\"/change-password\">\n  <input name=\"newpass\">\n</form>  // no token",
    },
    secure: {
      label: "Secure · per-session token + SameSite",
      code: "<form action=\"/change-password\">\n  <input type=\"hidden\" name=\"csrf\"\n         value=\"<%= token %>\">\n</form>\n// + Set-Cookie: ...; SameSite=Lax",
    },
  },
  {
    key: "upload",
    match: /upload|file|photo|image|shell/i,
    title: "Unrestricted File Upload",
    vulnerable: {
      label: "Vulnerable · trusts filename extension",
      code: "const name = file.originalname;   // evil.php\nfs.writeFile('/uploads/' + name, file.data);",
    },
    secure: {
      label: "Secure · whitelist + random name",
      code: "if (!['.png', '.jpg'].includes(ext))\n  return 415;\nconst id = crypto.randomUUID();\nfs.writeFile('/private/' + id + ext, file.data);",
    },
  },
  {
    key: "auth",
    match: /auth|login|password|session|credential|pr3d1ct|jwt/i,
    title: "Broken Authentication / Sessions",
    vulnerable: {
      label: "Vulnerable · guessable, unsigned session",
      code: "const cookie = btoa(JSON.stringify(\n  { user: \"admin\", role: \"admin\" }));\n// no signature, no expiry, no HttpOnly",
    },
    secure: {
      label: "Secure · server-side session",
      code: "const sid = crypto.randomBytes(32).toString('hex');\nstore.set(sid, { user, role }, { ttl: 900 });\nres.cookie('sid', sid, { httpOnly: true,\n  secure: true, sameSite: 'strict' });",
    },
  },
  {
    key: "crypto",
    match: /crypt|crypto|payroll|base64|plaintext/i,
    title: "Cryptographic Failures",
    vulnerable: {
      label: "Vulnerable · encoding, not encryption",
      code: "INSERT INTO users\n  VALUES (?, ?);        -- password = base64(pw)",
    },
    secure: {
      label: "Secure · adaptive hash with salt",
      code: "const salt = crypto.randomBytes(16);\nconst hash = await bcrypt.hash(password, salt, 12);\nINSERT INTO users VALUES (?, ?); -- hash, not pw",
    },
  },
  {
    key: "ssrf",
    match: /ssrf|url proxy|supplier|fetch/i,
    title: "Server-Side Request Forgery (SSRF)",
    vulnerable: {
      label: "Vulnerable · fetches any URL",
      code: "fetch(req.query.url)\n  // http://127.0.0.1/internal allowed\n  .then(r => res.send(await r.text()));",
    },
    secure: {
      label: "Secure · allowlist + block private ranges",
      code: "if (!ALLOWED_HOSTS.has(host)) return 400;\nif (isPrivateIp(host)) return 400;\nfetch('https://' + host, { method: 'GET' });",
    },
  },
  {
    key: "command",
    match: /command|ping|cmd|rce|shell injection/i,
    title: "Command Injection",
    vulnerable: {
      label: "Vulnerable · input glued into a shell",
      code: "exec(`ping -c 4 ${host}`);\n// host = '; rm -rf /' runs too",
    },
    secure: {
      label: "Secure · parameterized, no shell",
      code: "execFile('ping', ['-c', '4', host], { timeout: 3000 });\n// arguments are never interpreted as commands",
    },
  },
  {
    key: "path",
    match: /path|traversal|\.\.\//i,
    title: "Path Traversal",
    vulnerable: {
      label: "Vulnerable · joins user input to a path",
      code: "const path = '/var/www/data/' + req.query.file;\nfs.readFileSync(path);\n// file = ../../etc/passwd",
    },
    secure: {
      label: "Secure · resolve + prefix check",
      code: "const base = path.resolve('/var/www/data');\nconst full = path.resolve(base, req.query.file);\nif (!full.startsWith(base)) return 400;\nfs.readFileSync(full);",
    },
  },
  {
    key: "cors",
    match: /cors|origin/i,
    title: "CORS Misconfiguration",
    vulnerable: {
      label: "Vulnerable · reflects any origin",
      code: "res.set('Access-Control-Allow-Origin',\n  req.headers.origin);   // 'credentials: true'",
    },
    secure: {
      label: "Secure · allowlist exact origins",
      code: "const ok = ['https://app.example.com'];\nif (ok.includes(origin))\n  res.set('Access-Control-Allow-Origin', origin);",
    },
  },
  {
    key: "redirect",
    match: /redirect/i,
    title: "Open Redirect",
    vulnerable: {
      label: "Vulnerable · trusts next parameter",
      code: "const next = req.query.next;\nres.redirect(next);  // //evil.example.com",
    },
    secure: {
      label: "Secure · internal allowlist",
      code: "const next = req.query.next;\nif (!next.startsWith('/')) return 400;\nres.redirect(next);",
    },
  },
  {
    key: "config",
    match: /misconfig|debug|config|info|disclosure|default/i,
    title: "Security Misconfiguration",
    vulnerable: {
      label: "Vulnerable · debug + defaults in prod",
      code: "app.use('/debug', debugConsole);\n// admin / admin  ·  stack traces on 500s",
    },
    secure: {
      label: "Secure · hardened production config",
      code: "if (NODE_ENV === 'production')\n  app.disable('debug');\napp.use(rateLimit({ windowMs: 60e3 }));\n// verbose errors never leave the server",
    },
  },
  {
    key: "design",
    match: /design|reset|enumeration|rate/i,
    title: "Insecure Design",
    vulnerable: {
      label: "Vulnerable · flows leak existence",
      code: "if (userExists(email))\n  return 'Email sent';\nelse return 'Unknown account';",
    },
    secure: {
      label: "Secure · uniform, rate-limited flow",
      code: "sendResetLink(email);  // same response for all\nreturn 'If the account exists, check your inbox.';\n// + rate limit + unpredictable tokens",
    },
  },
  {
    key: "components",
    match: /component|log4j|inventory|supply|update|deserialize/i,
    title: "Vulnerable & Outdated Components",
    vulnerable: {
      label: "Vulnerable · pinned to an EOL library",
      code: "\"dependencies\": {\n  \"log4j-core\": \"2.14.1\"  // CVE-2021-44228\n}",
    },
    secure: {
      label: "Secure · patched + SBOM in CI",
      code: "\"dependencies\": {\n  \"log4j-core\": \"2.17.2\"  // patched\n}\n// + npm audit + SBOM gate in the pipeline",
    },
  },
  {
    key: "integrity",
    match: /integrity|signature|checksum|update|manifest/i,
    title: "Software & Data Integrity",
    vulnerable: {
      label: "Vulnerable · installs unsigned artifacts",
      code: "download(url, (err, pkg) => {\n  install(pkg);  // no checksum, no signature",
    },
    secure: {
      label: "Secure · verify before install",
      code: "const sig = verify(pkg, trustedPubKey);\nconst ok = sha256(pkg) === manifest.sha256;\nif (sig && ok) install(pkg); else reject();",
    },
  },
  {
    key: "logging",
    match: /log|monitor|siem|audit/i,
    title: "Logging & Monitoring Failures",
    vulnerable: {
      label: "Vulnerable · no logs, no alerts",
      code: "app.post('/login', (req, res) => {\n  if (checkLogin(req.body)) res.redirect('/');\n  else res.redirect('/login');\n  // nothing logged, nothing alerted",
    },
    secure: {
      label: "Secure · log + alert + test detection",
      code: "if (!ok) {\n  logger.warn('failed_login', { user, ip });\n  alerting.signal('bruteforce', { user, ip });\n}",
    },
  },
  {
    key: "mass",
    match: /mass/i,
    title: "Mass Assignment",
    vulnerable: {
      label: "Vulnerable · binds the whole body",
      code: "User.create(req.body);\n// { role: 'admin' } silently sticks",
    },
    secure: {
      label: "Secure · bind only allowed fields",
      code: "User.create({\n  name: req.body.name,\n  email: req.body.email,\n}); // role is never bindable",
    },
  },
  {
    key: "dom",
    match: /dom/i,
    title: "DOM-Based XSS",
    vulnerable: {
      label: "Vulnerable · fragment written to the DOM",
      code: "bannerEl.innerHTML = location.hash.slice(1);\n// #<img src=x onerror=alert(1)> executes",
    },
    secure: {
      label: "Secure · textContent, never innerHTML",
      code: "bannerEl.textContent = location.hash.slice(1);\n// the browser treats it as plain text",
    },
  },
  {
    key: "xxe",
    match: /xxe|xml/i,
    title: "XML External Entity (XXE)",
    vulnerable: {
      label: "Vulnerable · external entities enabled",
      code: "DocumentBuilderFactory.newInstance();\n// parses <!DOCTYPE foo [<!ENTITY x SYSTEM\n// \"file:///etc/passwd\">]> and expands it",
    },
    secure: {
      label: "Secure · DTDs and external entities off",
      code: "dbf.setFeature(\"http://apache.org/xml/features/\n  disallow-doctype-decl\", true);\ndbf.setFeature(XMLConstants.FEATURE_SECURE_PROCESSING, true);",
    },
  },
  {
    key: "ssti",
    match: /ssti|template/i,
    title: "Server-Side Template Injection",
    vulnerable: {
      label: "Vulnerable · user input as a template",
      code: "template.render(req.query.name);\n// name = {{ 7*7 }} or {{ config.__class__ }}",
    },
    secure: {
      label: "Secure · sandboxed engine, no code in data",
      code: "env.fromString('Hello {{ name }}')\n  .render({ name: req.query.name });\n// data is data, never executable",
    },
  },
];

const FALLBACK = {
  title: "Security Flaw",
  vulnerable: {
    label: "Vulnerable · unvalidated input & trust",
    code: "// no validation, no authorization, no output\n// encoding — input is trusted blindly",
  },
  secure: {
    label: "Secure · validate, authorize, encode",
    code: "// validate input, authorize the actor and\n// the object, encode all output, fail closed",
  },
};

export function secureCodeFor(category) {
  const hay = category || "";
  const found = CLASSES.find((c) => c.match.test(hay));
  return found || FALLBACK;
}
