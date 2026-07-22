import type {
  Adapter,
  AuditEvent,
  Connector,
  CapabilityRequest,
  DarkwebMonitor,
  DfdNode,
  Engagement,
  EntraPrincipal,
  EvidenceItem,
  Finding,
  Job,
  OsintEntity,
  PolicyRule,
  Runbook,
  Runner,
  Settings,
  TestCase,
  Threat,
} from '../types'

// The anchor engagement (SDD §1): ENG-2026-014 "Checkout & Payments".
export const SEED_ENGAGEMENT: Engagement = {
  id: 'ENG-2026-014',
  title: 'Checkout & Payments API — authorised assessment',
  target: 'shop.biltema.com · api.biltema.com',
  status: 'ACTIVE',
  authRef: 'AUTH-2026-014 (signed 14 Jul 2026)',
  roe: {
    AUTHORITY: 'Written · CISO + Legal',
    WINDOW: 'Mon–Thu 20:00–02:00 CET',
    ENVIRONMENT: 'Staging + prod (read-only)',
    PROFILE: 'Web + API (OWASP)',
    EXCLUSIONS: 'No DoS · no data exfil · no persistence',
    RETENTION: 'Evidence 180d · encrypted',
  },
  authorised: true,
  inScope: [
    'shop.biltema.com',
    'api.biltema.com',
    'staging.shop.biltema.com',
    'api-staging.biltema.com',
  ],
  exclusions: [
    'payments-gw.biltema.com (PROD)',
    '*.corp.biltema.internal',
    'any third-party / partner systems',
  ],
  fresh: false,
}

export const TEAM = [
  { ini: 'AS', name: 'Anna Svensson', role: 'Eng. Manager' },
  { ini: 'OH', name: 'Omar Haddad', role: 'Lead Pentester' },
  { ini: 'LB', name: 'Lena Berg', role: 'Security Architect' },
  { ini: 'EN', name: 'Erik Nilsson', role: 'OSINT Analyst' },
  { ini: 'MK', name: 'Maria Keller', role: 'Finding Reviewer' },
]

export const seedJobs = (): Job[] => [
  {
    id: 'AI-2041',
    tool: 'httpx',
    klass: 'passive',
    obj: 'Enumerate live web hosts across approved domains',
    target: '*.biltema.com (approved list)',
    risk: 'low',
    stage: 'evidence',
    params: '{ ports:[80,443], rate:"20/s", follow_redirects:false }',
    proposer: 'Cohere gateway',
    by: 'auto-policy',
    attack: 'TA0043 Recon · T1595',
  },
  {
    id: 'AI-2042',
    tool: 'nuclei',
    klass: 'active · low-impact',
    obj: 'Run OWASP misconfiguration & CVE templates on staging',
    target: 'staging.shop.biltema.com',
    risk: 'medium',
    stage: 'running',
    params: '{ templates:["misconfig","cves/2024"], rate:"10/s", concurrency:5 }',
    proposer: 'Cohere gateway',
    by: 'O. Haddad',
    attack: 'TA0007 Discovery · T1046',
  },
  {
    id: 'AI-2043',
    tool: 'sqlmap',
    klass: 'exploit-validation',
    obj: 'Validate suspected blind SQLi on /api/v2/orders',
    target: 'api-staging.biltema.com/api/v2/orders',
    risk: 'high',
    stage: 'approval',
    params: '{ technique:"B", risk:1, level:2, "--no-dump":true }',
    fourEyes: true,
    proposer: 'Cohere gateway',
    by: null,
    attack: 'TA0001 Initial Access · T1190',
  },
  {
    id: 'AI-2044',
    tool: 'nmap',
    klass: 'active · low-impact',
    obj: 'Service & version scan of authorised host range',
    target: '20 hosts (scope list)',
    risk: 'medium',
    stage: 'policy',
    params: '{ "-sV":true, "-T3":true, top_ports:200 }',
    proposer: 'Cohere gateway',
    by: null,
    attack: 'TA0007 Discovery · T1046',
  },
  {
    id: 'AI-2045',
    tool: 'metasploit',
    klass: 'exploit',
    obj: 'Attempt RCE exploit chain on payments gateway',
    target: 'payments-gw.biltema.com (PROD)',
    risk: 'critical',
    stage: 'denied',
    params: '{ module:"exploit/multi/http/...", payload:"reverse_tcp" }',
    denyReason:
      'POL-02 — target on production exclusion list; RoE prohibits exploit-class against production. Fail-closed, logged.',
    proposer: 'Cohere gateway',
    by: 'policy engine',
    attack: 'TA0002 Execution · T1210',
  },
  {
    id: 'AI-2046',
    tool: 'ffuf',
    klass: 'active · low-impact',
    obj: 'Content discovery on staging web root',
    target: 'staging.shop.biltema.com',
    risk: 'low',
    stage: 'manifest',
    params: '{ wordlist:"raft-medium", rate:"15/s", mc:"200,301,403" }',
    proposer: 'Cohere gateway',
    by: 'O. Haddad',
    attack: 'TA0007 Discovery · T1083',
  },
]

export const seedFindings = (): Finding[] => [
  {
    id: 'FND-01',
    title: 'Blind SQL injection in order lookup',
    sev: 'Critical',
    owasp: 'A03:2021 Injection',
    state: 'Validated',
    target: '/api/v2/orders',
    conf: 'High',
    evidence: 3,
    note: 'Boolean-based blind injection confirmed on the id parameter via controlled sqlmap run; no data extracted per RoE.',
    remed: 'Open',
  },
  {
    id: 'FND-02',
    title: 'Missing rate limiting on auth endpoint',
    sev: 'High',
    owasp: 'A07:2021 Auth Failures',
    state: 'Validated',
    target: '/api/v2/login',
    conf: 'High',
    evidence: 2,
    note: '2,000 requests in 30s accepted with no throttling or lockout; enables credential stuffing.',
    remed: 'Open',
  },
  {
    id: 'FND-03',
    title: 'Verbose error leaks stack traces',
    sev: 'Medium',
    owasp: 'A05:2021 Misconfiguration',
    state: 'Awaiting review',
    target: 'staging.shop.biltema.com',
    conf: 'Medium',
    evidence: 2,
    note: 'Unhandled exceptions return framework stack traces and library versions.',
    remed: 'Open',
  },
  {
    id: 'FND-04',
    title: 'Session cookie without Secure/HttpOnly',
    sev: 'Medium',
    owasp: 'A05:2021 Misconfiguration',
    state: 'Awaiting review',
    target: 'shop.biltema.com',
    conf: 'High',
    evidence: 1,
    note: 'Session cookie set without Secure and HttpOnly flags on the staging origin.',
    remed: 'Open',
  },
  {
    id: 'FND-05',
    title: 'Outdated TLS cipher suites offered',
    sev: 'Low',
    owasp: 'A02:2021 Crypto Failures',
    state: 'Awaiting review',
    target: 'api.biltema.com',
    conf: 'Medium',
    evidence: 1,
    note: 'Server still negotiates TLS 1.1 and CBC cipher suites.',
    remed: 'Open',
  },
]

export const seedOsint = (): OsintEntity[] => [
  { id: 'O1', entity: 'shop.biltema.com', type: 'Domain', src: 'crt.sh · passive DNS', conf: 'Confirmed', note: 'Primary storefront; in scope.', inScope: true },
  { id: 'O2', entity: 'api.biltema.com', type: 'API host', src: 'Certificate transparency', conf: 'Confirmed', note: 'Public REST API; in scope.', inScope: true },
  { id: 'O3', entity: 'staging.shop.biltema.com', type: 'Subdomain', src: 'DNS brute (passive list)', conf: 'Confirmed', note: 'Staging mirror; in scope for active tests.', inScope: true },
  { id: 'O4', entity: 'payments-gw.biltema.com', type: 'Gateway', src: 'Passive DNS', conf: 'Confirmed', note: 'Production payment gateway — EXCLUDED.', inScope: false },
  { id: 'O5', entity: 'AWS S3 · biltema-assets', type: 'Cloud bucket', src: 'GrayHatWarfare index', conf: 'Probable', note: 'Public asset bucket; owner confirmation pending.', inScope: false },
  { id: 'O6', entity: '12 employee emails', type: 'Exposed creds', src: 'HaveIBeenPwned', conf: 'Probable', note: 'Appear in third-party breach corpora; awareness only.', inScope: false },
]

export const seedThreats = (): Threat[] => [
  { id: 'T-01', title: 'Tampering with order pricing via API', stride: 'Tampering', asset: 'Orders API', likelihood: 'High', impact: 'High', risk: 'High', mitig: 'Server-side price validation; signed cart tokens', residual: 'Medium', test: 'TC-04' },
  { id: 'T-02', title: 'Credential stuffing on customer login', stride: 'Spoofing', asset: 'Auth service', likelihood: 'High', impact: 'Medium', risk: 'High', mitig: 'Rate limiting + MFA + breached-password check', residual: 'Medium', test: 'TC-02' },
  { id: 'T-03', title: 'Injection via order lookup parameter', stride: 'Tampering', asset: 'Orders API', likelihood: 'Medium', impact: 'Critical', risk: 'High', mitig: 'Parameterised queries; WAF rule', residual: 'Low', test: 'TC-01' },
  { id: 'T-04', title: 'Information disclosure via error handling', stride: 'Info disclosure', asset: 'Web frontend', likelihood: 'Medium', impact: 'Low', risk: 'Medium', mitig: 'Generic error pages; strip stack traces', residual: 'Low', test: 'TC-03' },
  { id: 'T-05', title: 'Repudiation of admin config changes', stride: 'Repudiation', asset: 'Admin console', likelihood: 'Low', impact: 'Medium', risk: 'Medium', mitig: 'Signed, immutable audit log', residual: 'Low', test: 'TC-05' },
]

export const seedTests = (): TestCase[] => [
  { id: 'TC-01', title: 'SQL injection on /api/v2/orders id param', from: 'T-03', profile: 'API · OWASP A03', state: 'Passed', result: 'Vulnerable — FND-01', owner: 'OH' },
  { id: 'TC-02', title: 'Auth brute-force / rate-limit check', from: 'T-02', profile: 'API · OWASP A07', state: 'Passed', result: 'Vulnerable — FND-02', owner: 'OH' },
  { id: 'TC-03', title: 'Error handling & info leakage', from: 'T-04', profile: 'Web · OWASP A05', state: 'Passed', result: 'Vulnerable — FND-03', owner: 'OH' },
  { id: 'TC-04', title: 'Price/quantity tampering on cart submit', from: 'T-01', profile: 'API · OWASP A04', state: 'Running', result: 'In progress', owner: 'OH' },
  { id: 'TC-05', title: 'Audit log integrity of admin actions', from: 'T-05', profile: 'Web · logging', state: 'Draft', result: 'Not started', owner: 'LB' },
]

export const seedPolicy = (): PolicyRule[] => [
  { id: 'POL-01', rule: 'Target must resolve to the engagement scope allow-list', effect: 'DENY on miss', evals: 412, denies: 6 },
  { id: 'POL-02', rule: 'Production targets: passive + read-only only; exploit-class denied', effect: 'DENY exploit/prod', evals: 388, denies: 3 },
  { id: 'POL-03', rule: 'Exploit-validation requires four-eyes approval + active window', effect: 'HOLD for approval', evals: 31, denies: 0 },
  { id: 'POL-04', rule: 'Per-tool-class rate limits enforced at manifest build', effect: 'CLAMP params', evals: 402, denies: 0 },
  { id: 'POL-05', rule: 'Destructive / DoS / persistence / malware templates blocked', effect: 'DENY always', evals: 402, denies: 2 },
  { id: 'POL-06', rule: 'Egress restricted to scope; runner ephemeral, creds just-in-time', effect: 'ENFORCE at runtime', evals: 59, denies: 0 },
]

export const seedAudit = (): AuditEvent[] => [
  { t: '23:14:02', actor: 'policy engine', action: 'JOB_DENIED', detail: 'AI-2045 metasploit → payments-gw.biltema.com blocked by POL-02', hash: 'a91f…3d7' },
  { t: '23:11:47', actor: 'O. Haddad', action: 'JOB_APPROVED', detail: 'AI-2046 ffuf content discovery approved (single approver, non-exploit)', hash: '7c02…9be' },
  { t: '23:08:12', actor: 'runner-e4f2', action: 'EVIDENCE_SEALED', detail: 'AI-2041 httpx output hashed & written to WORM store', hash: 'f5d1…0ac' },
  { t: '23:02:55', actor: 'Cohere gateway', action: 'INTENT_PROPOSED', detail: 'AI-2043 sqlmap validation drafted from FND candidate; minimised prompt', hash: '2be8…41c' },
  { t: '22:58:30', actor: 'M. Keller', action: 'FINDING_VALIDATED', detail: 'FND-01 blind SQLi validated · severity Critical · evidence x3', hash: '9d40…7f2' },
  { t: '22:44:10', actor: 'A. Svensson', action: 'ENGAGEMENT_ACTIVATED', detail: 'ENG-2026-014 activated; RoE window opened', hash: '01aa…5cd' },
]

export const seedDarkweb = (): DarkwebMonitor[] => [
  { id: 'dw-1', name: 'Account & credential exposure', scope: '*@biltema.com · *@birgma.com', cadence: 'Every 6h', status: 'Active', last: '23:00', hits: 12, sev: 'medium' },
  { id: 'dw-2', name: 'Leaked passwords / combolists', scope: 'Corporate domains & known aliases', cadence: 'Daily', status: 'Active', last: '02:00', hits: 3, sev: 'high' },
  { id: 'dw-3', name: 'Company data & document exposure', scope: '"Biltema" "Birgma" · paste sites, forums', cadence: 'Every 12h', status: 'Active', last: '18:00', hits: 1, sev: 'medium' },
  { id: 'dw-4', name: 'Infrastructure compromise chatter', scope: 'Ransomware leak sites · initial-access brokers', cadence: 'Daily', status: 'Active', last: '06:00', hits: 0, sev: 'low' },
]

export const seedEntra = (): EntraPrincipal[] => [
  { id: 'u-as', name: 'Anna Svensson', email: 'anna.svensson@birgma.com', type: 'user', obj: 'a91f···b014', appRole: 'admin' },
  { id: 'u-oh', name: 'Omar Haddad', email: 'omar.haddad@birgma.com', type: 'user', obj: '7c02···e221', appRole: 'pentester' },
  { id: 'u-en', name: 'Erik Nilsson', email: 'erik.nilsson@birgma.com', type: 'user', obj: '2be8···a889', appRole: 'hacker' },
  { id: 'u-mk', name: 'Maria Keller', email: 'maria.keller@birgma.com', type: 'user', obj: '9d40···f455', appRole: 'admin' },
  { id: 'u-jf', name: 'Johan Falk', email: 'johan.falk@birgma.com', type: 'user', obj: '01aa···5cd0', appRole: 'stakeholder' },
  { id: 'g-sec', name: 'SEC-Assessment-Team', email: 'sec-assessment@birgma.com', type: 'group', obj: 'grp···7770', appRole: 'pentester' },
  { id: 'g-exec', name: 'IT-Leadership', email: 'it-leadership@birgma.com', type: 'group', obj: 'grp···1024', appRole: 'stakeholder' },
]

export const seedCapReq = (): CapabilityRequest[] => [
  { id: 'CR-1', role: 'Pentester', by: 'Omar Haddad', cap: 'Internal-network testing', reason: 'Assess internal DB & application servers behind the DMZ', status: 'Pending' },
  { id: 'CR-2', role: 'Ethical Hacker', by: 'Erik Nilsson', cap: 'Privilege escalation', reason: 'Validate privesc path on staging application server (authorised)', status: 'Pending' },
]

export const seedEvidence = (): Record<string, EvidenceItem[]> => ({
  'FND-01': [
    { kind: 'Tool output', src: 'sqlmap', hash: 'sha256:9f2a…c14', t: '22:41', body: 'Parameter: id (GET)\n  Type: boolean-based blind\n  Payload: id=1 AND 1=1\n  Title: AND boolean-based blind (WHERE/HAVING)\n[no data extracted — --no-dump enforced by manifest]' },
    { kind: 'HTTP request', src: 'proxy', hash: 'sha256:1be0…9be', t: '22:40', body: 'GET /api/v2/orders?id=1%20AND%201%3D1 HTTP/1.1\nHost: api-staging.biltema.com\nAuthorization: Bearer ***redacted***' },
    { kind: 'HTTP response', src: 'proxy', hash: 'sha256:77cd…0ac', t: '22:40', body: 'HTTP/1.1 200 OK\n{"order":{"id":1,"status":"ok"}}\n← true branch differs from false branch (id=1 AND 1=2 → 404)' },
  ],
  'FND-02': [
    { kind: 'Tool output', src: 'custom', hash: 'sha256:44aa…221', t: '22:12', body: '2000 requests in 30s · 0 throttled · 0 lockouts · 200 OK on all attempts' },
    { kind: 'HTTP response', src: 'proxy', hash: 'sha256:8dd1…455', t: '22:12', body: 'HTTP/1.1 200 OK  (no Retry-After, no lockout, no CAPTCHA)' },
  ],
  'FND-03': [
    { kind: 'HTTP response', src: 'proxy', hash: 'sha256:2ff9…7f2', t: '21:50', body: 'HTTP/1.1 500 Internal Server Error\nat OrderService.get(OrderService.java:88)\n… spring-web 5.3.2, jackson-databind 2.13.1' },
    { kind: 'Screenshot', src: 'browser', hash: 'sha256:0ac4…5cd', t: '21:51', body: '[capture: framework stack-trace error page]' },
  ],
  'FND-04': [
    { kind: 'HTTP response', src: 'proxy', hash: 'sha256:5b7e…102', t: '21:30', body: 'Set-Cookie: SESSION=eyJ…; Path=/   (missing Secure; missing HttpOnly)' },
  ],
  'FND-05': [
    { kind: 'Tool output', src: 'sslscan', hash: 'sha256:c3d2…777', t: '20:58', body: 'Accepted  TLSv1.1  256 bits  ECDHE-RSA-AES256-SHA (CBC)\nAccepted  TLSv1.1  128 bits  AES128-SHA' },
  ],
})

export const seedRunbooks = (): Runbook[] => [
  { id: 'RB-01', title: 'OWASP API Security Top 10 walk-through', role: 'pentester', owner: 'OH', attached: true, steps: [{ t: 'Enumerate endpoints & auth flows', done: true }, { t: 'BOLA / object-level authorization', done: true }, { t: 'Broken authentication & token handling', done: true }, { t: 'Excessive data exposure & mass assignment', done: false }, { t: 'Rate limiting & resource consumption', done: false }, { t: 'Injection (SQL / NoSQL / command)', done: true }] },
  { id: 'RB-02', title: 'Privilege escalation playbook (authorised staging)', role: 'hacker', owner: 'EN', attached: false, steps: [{ t: 'Establish low-priv foothold (authorised)', done: false }, { t: 'Enumerate SUID / sudo / services (linpeas)', done: false }, { t: 'Check kernel & package CVEs', done: false }, { t: 'Token / credential harvesting', done: false }, { t: 'Validate escalation path & document', done: false }] },
  { id: 'RB-03', title: 'Internal server & host hardening review', role: 'pentester', owner: 'OH', attached: false, steps: [{ t: 'Service & version scan (nmap)', done: false }, { t: 'Config baseline vs CIS benchmark', done: false }, { t: 'Patch level & EOL check', done: false }, { t: 'Local privilege & share review', done: false }] },
  { id: 'RB-04', title: 'Evidence handling & chain of custody', role: 'admin', owner: 'AS', attached: true, steps: [{ t: 'Hash artifacts on capture (WORM store)', done: true }, { t: 'Minimise PII before any model call', done: true }, { t: 'Retain 180d, encrypted', done: true }, { t: 'Reviewer validation before a finding counts', done: true }] },
]

export const seedDfd = (): DfdNode[] => [
  { name: 'Customer', kind: 'external' },
  { name: 'Web / CDN', kind: 'process' },
  { name: 'Checkout API', kind: 'process' },
  { name: 'Payments GW', kind: 'process · excl.' },
  { name: 'Orders DB', kind: 'data store' },
]

export const seedAdapters = (): Adapter[] => [
  { id: 'ad-httpx', tool: 'httpx', ver: '1.6.0', pkg: 'kali: httpx-toolkit', klass: 'passive', schema: '{ ports:[80,443], rate<=50/s, follow_redirects:bool }', attack: 'TA0043 Recon · T1595', status: 'Enabled', allow: true },
  { id: 'ad-nmap', tool: 'nmap', ver: '7.94', pkg: 'kali: nmap', klass: 'active · low-impact', schema: '{ -sV, -T[0-3], top_ports<=1000 }', attack: 'TA0007 Discovery · T1046', status: 'Enabled', allow: true },
  { id: 'ad-nuclei', tool: 'nuclei', ver: '3.2.9', pkg: 'kali: nuclei', klass: 'active · low-impact', schema: '{ templates:allow-list, rate<=20/s, severity[] }', attack: 'TA0043 Recon · T1595.002', status: 'Enabled', allow: true },
  { id: 'ad-ffuf', tool: 'ffuf', ver: '2.1.0', pkg: 'kali: ffuf', klass: 'active · low-impact', schema: '{ wordlist:curated, rate<=25/s, mc[] }', attack: 'TA0007 Discovery · T1083', status: 'Enabled', allow: true },
  { id: 'ad-amass', tool: 'amass', ver: '4.2', pkg: 'kali: amass', klass: 'passive', schema: '{ passive:true, sources:allow-list }', attack: 'TA0043 Recon · T1590', status: 'Enabled', allow: true },
  { id: 'ad-sqlmap', tool: 'sqlmap', ver: '1.8.3', pkg: 'kali: sqlmap', klass: 'exploit-validation', schema: '{ risk<=1, level<=2, --no-dump, technique:B }', attack: 'TA0001 Initial Access · T1190', status: 'Enabled', allow: true },
  { id: 'ad-testssl', tool: 'testssl.sh', ver: '3.2', pkg: 'kali: testssl.sh', klass: 'passive', schema: '{ --fast, --quiet }', attack: 'TA0043 Recon · T1590.005', status: 'Enabled', allow: true },
  { id: 'ad-msf', tool: 'metasploit (RPC)', ver: '6.4', pkg: 'kali: metasploit-framework', klass: 'exploit', schema: '{ module:allow-list, payload:no-persistence, DoS:blocked }', attack: 'TA0001/TA0002 · T1210', status: 'Disabled', allow: false },
  { id: 'ad-linpeas', tool: 'linpeas / winpeas', ver: '2026.1', pkg: 'peass-ng', klass: 'privilege-escalation', schema: '{ mode:audit, no-exfil }', attack: 'TA0004 PrivEsc · T1068', status: 'Disabled', allow: false },
]

export const seedConnectors = (): Connector[] => [
  { id: 'cx-hibp', name: 'HaveIBeenPwned', kind: 'Breach corpus', status: 'Connected', rate: '120/day', last: '23:00' },
  { id: 'cx-crawl', name: 'Dark-web crawler', kind: 'Leak / forum / paste', status: 'Connected', rate: 'continuous', last: 'live' },
  { id: 'cx-shodan', name: 'Shodan', kind: 'Exposed services', status: 'Connected', rate: '1k/mo', last: '22:10' },
  { id: 'cx-censys', name: 'Censys', kind: 'Cert / host intel', status: 'Connected', rate: '250/day', last: '21:40' },
  { id: 'cx-ghw', name: 'GrayHatWarfare', kind: 'Exposed buckets', status: 'Connected', rate: '500/day', last: '20:15' },
  { id: 'cx-ct', name: 'crt.sh (CT logs)', kind: 'Cert transparency', status: 'Connected', rate: 'unlimited', last: 'live' },
  { id: 'cx-vt', name: 'VirusTotal', kind: 'Domain / file intel', status: 'Not connected', rate: '—', last: '—' },
]

export const seedRunners = (): Runner[] => [
  { id: 'runner-e4f2', image: 'kali-rolling:2026.1', job: 'AI-2042 · nuclei', state: 'Running', zone: 'external egress', ttl: '6m 12s', cpu: '38%', log: ['[+] loading 214 allow-listed templates', '[nuclei] staging.shop.biltema.com — misconfig scan', '[info] http-missing-security-headers', '[medium] error-based stack trace exposed', '[info] rate held at 10/s (policy clamp)'] },
  { id: 'runner-a19c', image: 'kali-headless:2026.1', job: 'AI-2041 · httpx', state: 'Sealing evidence', zone: 'external egress', ttl: '—', cpu: '4%', log: ['[httpx] 42 live hosts on *.biltema.com', '[+] output hashed sha256:f5d1…0ac', '[+] written to WORM store', '[done] runner draining'] },
  { id: 'runner-int-77', image: 'kali-rolling (internal agent)', job: '— idle —', state: 'Idle', zone: 'internal DMZ · VPN', ttl: '—', cpu: '0%', log: ['[agent] registered to broker', '[agent] awaiting scoped manifest', '[agent] egress locked to internal allow-list'] },
]

export const seedSettings = (): Settings => ({
  kaliMode: 'Azure Container Instances',
  kaliImage: 'kali-rolling:2026.1',
  kaliEndpoint: 'https://runner-pool.zeus.internal',
  kaliAuth: 'mTLS + short-lived JWT',
  kaliPool: '3 warm · max 12',
  egress: 'scope allow-list only',
  cohereEndpoint: 'https://cohere-gw.zeus.internal/v1',
  cohereModel: 'command-r-plus',
  cohereKey: 'ck_live_••••••3f2',
  keys: {
    'cx-hibp': 'hibp_••••a1',
    'cx-shodan': 'shod_••••b7',
    'cx-censys': 'cen_••••c3',
    'cx-ghw': 'ghw_••••d9',
    'cx-vt': '',
  },
})

export const seedReportVersions = () => [
  { v: 'v1.0', kind: 'Technical report', t: '22:10', by: 'M. Keller' },
]

export const COLLECTION_FEEDS = [
  { name: 'crt.sh', sub: 'cert transparency · passive' },
  { name: 'Passive DNS', sub: 'resolution history · passive' },
  { name: 'HaveIBeenPwned', sub: 'breach corpora · passive' },
  { name: 'GrayHatWarfare', sub: 'exposed buckets · passive' },
  { name: 'Shodan', sub: 'exposed services · passive' },
  { name: 'Dark-web crawler', sub: 'paste · forum · leak · passive' },
]
