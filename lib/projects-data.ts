import {
  ProjectItem,
  ExperienceEntry,
  DeveloperPillar,
  CLICommandSpec,
  TrajectoryBeat,
} from './types';

export const TECH_STACK_MARQUEE: string[] = [
  'TypeScript',
  'Next.js 15',
  'Python',
  'FastAPI',
  'Rust',
  'Go',
  'SQLite',
  'TimescaleDB',
  'Three.js / WebGL2',
  'GSAP',
  'Ollama',
  'GitHub Actions',
  'Homebrew',
  'Docker',
];

export const PHILOSOPHY_STATEMENT =
  'AI tools hold up when you cache repeated work, keep application state visible, and leave a fast way to undo bad edits.';

export const TRAJECTORY_BEATS: TrajectoryBeat[] = [
  {
    id: 'spark',
    label: 'The Spark',
    title: 'Fixing real bottlenecks',
    body: 'Watching local AI apps freeze Macs on swap memory, pay for duplicate API calls, and overwrite clean code pushed me to learn how proxies, system monitors, and storage actually work.',
  },
  {
    id: 'ideation',
    label: 'Ideation Loop',
    title: 'From friction to working code',
    body: 'I note recurring bottlenecks in an Obsidian notebook, map out failure cases first, and build a working fix in a weekend or 48-hour hackathon before adding extras.',
  },
  {
    id: 'next',
    label: 'Where Next',
    title: 'Applied AI products & teams',
    body: 'Building practical AI tools and full-stack software that stay reliable for real users, sharpening both backend and UI skills, and joining strong product teams globally.',
  },
];

export const DEVELOPER_PILLARS: DeveloperPillar[] = [
  {
    id: 'pillar-ai-tooling',
    index: '01',
    title: 'Applied AI Tooling',
    tagline: 'Practical speed and safety layers for real LLM workflows.',
    summary:
      'Builds developer tools that fix common AI bottlenecks: duplicate API calls, unsafe file edits, runaway loops, and slow multi-step debugging.',
    evidence: [
      'SemCache: cuts repeat LLM API calls by matching prompt meaning even when JSON keys move around.',
      'AgentVault: saves instant local undo checkpoints before coding agents edit repository files.',
      'LLM-Observer: records local multi-agent runs and renders a clear timing timeline.',
    ],
    techFocus: ['Rust', 'Go', 'Python', 'FastAPI', 'Ollama', 'TimescaleDB'],
  },
  {
    id: 'pillar-local-ops',
    index: '02',
    title: 'Local-First Software',
    tagline: 'Fast tools that run directly on your machine.',
    summary:
      'Ships standalone CLI and desktop tools backed by embedded local storage and direct OS checks, packaged for one-command setup.',
    evidence: [
      'Sentinel-AI v1.0.1 shipped on Homebrew with automated CI checks.',
      'Reads macOS memory pressure in microseconds (~10 us) to catch swap spikes early.',
      'Stores local cache data directly inside SQLite files with no external database required.',
    ],
    techFocus: ['Homebrew', 'SQLite', 'macOS launchd', 'GitHub Actions'],
  },
  {
    id: 'pillar-contracts',
    index: '03',
    title: 'Clean Specs First',
    tagline: 'Map data flows before writing code.',
    summary:
      'Writes clear design notes and schemas upfront so modules fail predictably and small formatting changes never break behavior.',
    evidence: [
      'Keeps design notes and architecture sketches in a structured Obsidian engineering vault.',
      'Normalizes JSON key ordering before hashing so whitespace differences still hit cache.',
      'Separates storage, transport, and UI state into clear, testable modules.',
    ],
    techFocus: ['Design Notes', 'JSON Schemas', 'TypeScript', 'Obsidian'],
  },
  {
    id: 'pillar-fullstack-webgl',
    index: '04',
    title: 'Full-Stack & 3D Web',
    tagline: 'Responsive web apps, offline PWAs, and browser 3D scenes.',
    summary:
      'Combines Next.js and TypeScript product work with offline browser storage and GPU-accelerated 3D scenes.',
    evidence: [
      'Built an offline assessment web app for Smart India Hackathon 2026 (Problem 26003).',
      'Built 5 browser physics scenes using energy-stable math solvers targeting 120 FPS.',
      'Won 1st Place Overall in a 48-hour sprint at Cathcon Technical Hackathon (2025).',
    ],
    techFocus: ['Next.js 15', 'Three.js', 'WebGL2', 'IndexedDB', 'GSAP'],
  },
];

export const PROJECTS_DATA: ProjectItem[] = [
  {
    id: 'proj-01',
    slug: 'semcache-reverse-proxy',
    shortName: 'SemCache',
    title: 'SemCache: Local Caching Proxy for LLM Requests',
    subtitle: 'Speeds up repeated AI prompts and blocks duplicate model calls (Rust)',
    category: 'AI Infrastructure',
    year: '2025 – 2026',
    bentoSpan: 'lg:col-span-7',
    problem:
      'Identical AI prompts sent with different JSON key ordering or spacing bypass simple caches, costing extra API spend and latency during agent retries.',
    summary:
      'Sits transparently in front of LLM endpoints to catch identical prompts regardless of key order or whitespace, serving cached replies locally instead of paying for duplicate upstream requests.',
    outcome:
      'Delivers local cache hits in under 1.5 ms and merges duplicate concurrent calls into one model request.',
    architectureDetails: [
      'Recursive AST JSON key sorting ensures whitespace and key-order differences resolve to the same cache key.',
      'SIMD-accelerated 32-byte BLAKE3 prompt hashing delivers < 1.5ms L1 lookups.',
      'Sharded DashMap paired with tokio::sync::broadcast prevents duplicate upstream calls under concurrent bursts.',
      'In-process SQLite WAL persistence with strict 0600/0700 file permissions and zero external cache server.',
    ],
    pipeStages: [
      {
        id: 'ingress',
        label: 'HTTP / SSE Ingress',
        role: 'Accepts OpenAI-compatible chat completion JSON and tracks stream watchdog timers.',
        timing: '0.1 ms',
        sampleInput: '{ "temperature": 0, "model": "qwen2.5", "messages": [{"role":"user","content":"ping"}] }',
        sampleOutput: 'Parsed AST payload ready for canonical pass',
      },
      {
        id: 'canonical',
        label: 'AST Canonicalizer',
        role: 'Sorts object keys recursively and strips non-semantic whitespace.',
        timing: '0.3 ms',
        sampleInput: '{ "temperature": 0, "model": "qwen2.5", "messages": [...] }',
        sampleOutput: '{"messages":[{"content":"ping","role":"user"}],"model":"qwen2.5","temperature":0}',
      },
      {
        id: 'blake3',
        label: 'BLAKE3 Digest',
        role: 'Computes 32-byte SIMD BLAKE3 digest over the canonical byte slice.',
        timing: '0.2 ms',
        sampleInput: 'canonical_bytes (88 B)',
        sampleOutput: 'blake3: 9f4c...d18a (32-byte exact key)',
      },
      {
        id: 'coalesce',
        label: 'Single-Flight + WAL',
        role: 'Serves L1 SQLite WAL hit (< 1.5ms) or shares one in-flight upstream stream across callers.',
        timing: '< 1.5 ms hit',
        sampleInput: 'lookup(9f4c...d18a) across 4 concurrent agent calls',
        sampleOutput: '1 upstream call -> broadcast SSE chunks to 4 subscribers; persisted to SQLite WAL',
      },
    ],
    metrics: [
      { label: 'Cache Lookup', value: '< 1.5 ms', qualifier: 'In-process WAL' },
      { label: 'Key Check', value: 'Order-Safe', qualifier: 'BLAKE3 hash' },
      { label: 'Duplicates', value: 'Merged Calls', qualifier: 'Single-flight' },
    ],
    techStack: ['Rust', 'Tokio', 'BLAKE3', 'SQLite WAL', 'DashMap', 'HTTP/SSE'],
    codeBlueprint: {
      language: 'Rust (Tokio)',
      filename: 'src/canonical.rs',
      summary: 'Recursive JSON AST key canonicalization feeding BLAKE3 exact-match hashing',
      code: `pub fn canonical_cache_key(payload: &serde_json::Value) -> [u8; 32] {
    let normalized = sort_json_keys(payload);
    let bytes = serde_json::to_vec(&normalized).expect("valid AST json");
    *blake3::hash(&bytes).as_bytes()
}

fn sort_json_keys(val: &serde_json::Value) -> serde_json::Value {
    match val {
        serde_json::Value::Object(map) => {
            let mut ordered = serde_json::Map::new();
            let mut keys: Vec<&String> = map.keys().collect();
            keys.sort();
            for k in keys {
                ordered.insert(k.clone(), sort_json_keys(&map[k]));
            }
            serde_json::Value::Object(ordered)
        }
        serde_json::Value::Array(arr) => {
            serde_json::Value::Array(arr.iter().map(sort_json_keys).collect())
        }
        other => other.clone(),
    }
}`,
    },
    githubUrl: 'https://github.com/sshloktiwarii/SemCache',
    repoStatus: 'Public GitHub Repository',
    wireframeShape: 'octahedron',
  },
  {
    id: 'proj-02',
    slug: 'agentvault-flight-recorder',
    shortName: 'AgentVault',
    title: 'AgentVault V4: Instant Undo & Backup for AI Coding Agents',
    subtitle: 'Fast local workspace checkpoints before AI tools edit files (Rust)',
    category: 'Developer Tools',
    year: '2025 – 2026',
    bentoSpan: 'lg:col-span-5',
    problem:
      'Coding agents rewrite multiple files rapidly and can break a repository faster than standard 250ms file watchers save backups.',
    summary:
      'Local checkpoint recorder in Rust for editors like Claude Code, Cursor, and Aider. Tracks changes on write, skips unchanged files, and stores compressed history locally.',
    outcome:
      'Saves atomic workspace snapshots in under 1.0 ms so broken multi-file AI edits can roll back cleanly.',
    architectureDetails: [
      'Content-Addressed Storage (SHA-256 / BLAKE3 chunking) deduplicates incremental edits.',
      'Sub-millisecond capture avoids the 250ms asynchronous debouncer blindspot during edit bursts.',
      'Streaming Zstandard compression plus generational reachability GC keeps local disk growth bounded.',
      'Stable root-commit repository tracking survives folder renames and macOS file evictions.',
    ],
    pipeStages: [
      {
        id: 'intercept',
        label: 'Write Intercept',
        role: 'Detects workspace file mutation immediately before or during an agent tool step.',
        timing: '0.1 ms',
        sampleInput: 'WRITE app/api/route.ts (14.2 KB)',
        sampleOutput: 'Queued atomic pre-state capture',
      },
      {
        id: 'cas',
        label: 'CAS Chunker',
        role: 'Hashes file blobs and skips unchanged chunks already stored in the vault.',
        timing: '0.3 ms',
        sampleInput: '14.2 KB delta across 3 files',
        sampleOutput: '2 chunks deduplicated, 1 new blob stored',
      },
      {
        id: 'zstd',
        label: 'Zstd Stream Store',
        role: 'Streams compressed blob and writes immutable tree manifest.',
        timing: '< 1.0 ms total',
        sampleInput: 'new_blob(4.1 KB)',
        sampleOutput: 'snapshot_id: av_0193f8 -> committed',
      },
      {
        id: 'rollback',
        label: 'Instant Rollback / GC',
        role: 'Restores verified tree manifest or reclaims unreferenced blobs via mark-and-sweep.',
        timing: 'On demand',
        sampleInput: 'agentvault restore av_0193f8',
        sampleOutput: '3 files restored to pre-agent state',
      },
    ],
    metrics: [
      { label: 'Snapshot Time', value: '< 1.0 ms', qualifier: 'Atomic local save' },
      { label: 'Compression', value: 'Zstd', qualifier: 'Streaming' },
      { label: 'Storage', value: 'Deduplicated', qualifier: 'CAS chunks' },
    ],
    techStack: ['Rust', 'CAS Storage', 'Zstandard', 'PTY / IPC', 'macOS / Linux'],
    codeBlueprint: {
      language: 'Rust',
      filename: 'src/cas_store.rs',
      summary: 'Content-addressed atomic snapshot write with Zstandard streaming compression',
      code: `pub fn store_blob(vault_dir: &Path, data: &[u8]) -> std::io::Result<String> {
    let digest = blake3::hash(data).to_hex().to_string();
    let target = vault_dir.join("blobs").join(&digest);
    if target.exists() {
        return Ok(digest);
    }

    let tmp = vault_dir.join("tmp").join(format!("{digest}.part"));
    let compressed = zstd::stream::encode_all(data, 3)?;
    std::fs::write(&tmp, compressed)?;
    std::fs::rename(&tmp, &target)?;
    Ok(digest)
}`,
    },
    githubUrl: 'https://github.com/sshloktiwarii/AgentVault',
    repoStatus: 'Public GitHub Repository',
    wireframeShape: 'tetrahedron',
  },
  {
    id: 'proj-03',
    slug: 'sentinel-ai-infrastructure',
    shortName: 'Sentinel-AI',
    title: 'Sentinel-AI: Memory Guard & Runaway Loop Blocker for Local LLMs',
    subtitle: 'Keeps Macs from freezing on swap or stuck agent token loops (Python, Homebrew v1.0.1)',
    category: 'AI Infrastructure',
    year: '2025',
    bentoSpan: 'lg:col-span-4',
    problem:
      'Heavy local AI models and looping agents can fill Apple Silicon unified memory, triggering heavy SSD swap stalls before ordinary shell monitors react.',
    summary:
      'Background Mac monitor packaged on Homebrew (v1.0.1). Watches system memory pressure alongside a 60-second token rate window to stop runaway agent loops early.',
    outcome:
      'Checks macOS memory stats in ~10 microseconds using under 0.02% idle CPU.',
    architectureDetails: [
      'Direct ctypes bindings to Darwin host_statistics64 capture wired memory and swap pageouts in ~10 us.',
      'Thrash Danger Index weights wired memory pressure (70%) and swap growth (30%) as an explicit [0.0, 1.0] pressure heuristic.',
      '60-second sliding ring buffer tracks TPS, TPM, and RPM to halt looping agents automatically.',
      'Packaged to Homebrew tap (v1.0.1) with launchd background persistence and GitHub Actions verification.',
    ],
    pipeStages: [
      {
        id: 'probe',
        label: 'Mach Kernel Probe',
        role: 'Samples wired memory and swap pageouts via ctypes host_statistics64.',
        timing: '~10 us',
        sampleInput: 'mach_host_self(), HOST_VM_INFO64',
        sampleOutput: 'wired=11.8 GB, swap_pageouts=+42/s',
      },
      {
        id: 'tdi',
        label: 'Thrash Danger Index',
        role: 'Scores memory pressure (70% wired ratio + 30% swap velocity) into [0.0, 1.0].',
        timing: '< 0.1 ms',
        sampleInput: 'wired_ratio=0.78, swap_delta=0.45',
        sampleOutput: 'TDI = 0.68 [ELEVATED]',
      },
      {
        id: 'velocity',
        label: '60s Token Ring Buffer',
        role: 'Tracks recent TPS/TPM/RPM across local Ollama and agent processes.',
        timing: '1s window',
        sampleInput: '48 repeated tool retries in 22s',
        sampleOutput: 'Loop signature flagged -> tripwire armed',
      },
      {
        id: 'tripwire',
        label: 'Tripwire & CLI',
        role: 'Emits FastAPI alert, throttles runaway loop, and exposes status via Homebrew CLI.',
        timing: '< 0.02% idle CPU',
        sampleInput: 'sentinel-ai status --json',
        sampleOutput: 'Action: paused runaway worker pid 4821',
      },
    ],
    metrics: [
      { label: 'Check Speed', value: '~10 us', qualifier: 'Mach ctypes' },
      { label: 'Release', value: 'v1.0.1', qualifier: 'Homebrew Tap' },
      { label: 'Idle CPU', value: '< 0.02%', qualifier: 'Background agent' },
    ],
    techStack: ['Python', 'FastAPI', 'ctypes', 'Homebrew', 'launchd', 'GitHub Actions'],
    codeBlueprint: {
      language: 'Python (FastAPI + ctypes)',
      filename: 'sentinel/tdi.py',
      summary: 'Thrash Danger Index calculation and FastAPI health endpoint',
      code: `def compute_thrash_danger_index(wired_ratio: float, swap_growth_norm: float) -> float:
    clamped_wired = max(0.0, min(1.0, wired_ratio))
    clamped_swap = max(0.0, min(1.0, swap_growth_norm))
    return round((0.70 * clamped_wired) + (0.30 * clamped_swap), 3)

@app.get("/v1/health")
def read_health():
    vm = sample_mach_vm_stats()
    tdi = compute_thrash_danger_index(vm.wired_ratio, vm.swap_growth_norm)
    return {
        "tdi": tdi,
        "status": "tripwire" if tdi >= 0.85 else "nominal",
        "probe_mode": "mach_host_statistics64",
    }`,
    },
    githubUrl: 'https://github.com/sshloktiwarii/sentinel-ai',
    repoStatus: 'Public GitHub Repository',
    wireframeShape: 'octahedron',
  },
  {
    id: 'proj-04',
    slug: 'llm-observer-engine',
    shortName: 'LLM-Observer',
    title: 'LLM-Observer: Local Trace Viewer for Multi-Step AI Agents',
    subtitle: 'Finds slow tools and token spikes locally without cloud dashboards (Go, Docker)',
    category: 'AI Infrastructure',
    year: '2025',
    bentoSpan: 'lg:col-span-4',
    problem:
      'Multi-step AI agent chains make it hard to tell which tool call slowed down a run, while cloud observability tools send sensitive prompts off your machine.',
    summary:
      'Self-contained local debugger run via Docker Compose. Collects timed events from each agent step in a Go backend, stores them in TimescaleDB, and shows a visual call timeline.',
    outcome:
      'Records agent trace batches in under 1.0 ms with prompts kept 100% local.',
    architectureDetails: [
      'Concurrent Go TCP/HTTP gateway batches structured JSON spans before writing.',
      'TimescaleDB hypertable partitioning handles high-cardinality trace queries and token rollups.',
      'Local Docker Compose deployment keeps prompts, payloads, and traces on-device.',
      'Hierarchical waterfall profiler visualizes parent-child agent tool calls and timing.',
    ],
    pipeStages: [
      {
        id: 'emit',
        label: 'SDK Span Emitter',
        role: 'Captures prompt turn, tool execution duration, and token count from agent workers.',
        timing: 'Async',
        sampleInput: '{ "trace_id": "tr_88a1", "span": "tool.search", "ms": 142 }',
        sampleOutput: 'Buffered into JSON batch',
      },
      {
        id: 'gateway',
        label: 'Go Ingest Gateway',
        role: 'Receives HTTP/TCP batches concurrently with bounded worker queues.',
        timing: '< 1.0 ms',
        sampleInput: 'Batch[32 spans] -> Go ingest handler',
        sampleOutput: 'Validated & handed to pgx CopyFrom',
      },
      {
        id: 'timescale',
        label: 'TimescaleDB Hypertable',
        role: 'Bulk-inserts spans partitioned by timestamp for fast time-window queries.',
        timing: 'Batch commit',
        sampleInput: 'INSERT INTO llm_spans (trace_id, ts, latency_ms)',
        sampleOutput: '32 rows indexed in chunk_2025_w42',
      },
      {
        id: 'waterfall',
        label: 'Waterfall Profiler UI',
        role: 'Renders nested agent call trees, retry branches, and per-step latency deltas.',
        timing: 'Interactive',
        sampleInput: 'GET /api/traces/tr_88a1',
        sampleOutput: 'Timeline tree rendered across 6 nested spans',
      },
    ],
    metrics: [
      { label: 'Event Ingest', value: '< 1.0 ms', qualifier: 'Go collector' },
      { label: 'Database', value: 'TimescaleDB', qualifier: 'Time-series' },
      { label: 'Privacy', value: 'Local-First', qualifier: 'Docker Compose' },
    ],
    techStack: ['Go', 'TimescaleDB', 'PostgreSQL', 'Docker', 'Next.js'],
    codeBlueprint: {
      language: 'Go (pgx + TimescaleDB)',
      filename: 'internal/ingest/copy.go',
      summary: 'High-throughput TimescaleDB batch span ingestion via pgx CopyFrom',
      code: `func (p *Pipeline) IngestBatch(ctx context.Context, batch []Span) (int64, error) {
    return p.pool.CopyFrom(
        ctx,
        pgx.Identifier{"llm_spans"},
        []string{"trace_id", "span_name", "recorded_at", "latency_ms", "tokens"},
        pgx.CopyFromSlice(len(batch), func(i int) ([]any, error) {
            s := batch[i]
            return []any{s.TraceID, s.Name, s.RecordedAt, s.LatencyMs, s.Tokens}, nil
        }),
    )
}`,
    },
    githubUrl: 'https://github.com/sshloktiwarii/llm-observer-mvp',
    repoStatus: 'Public GitHub Repository',
    wireframeShape: 'torus',
  },
  {
    id: 'proj-05',
    slug: 'threejs-physics-simulations',
    shortName: 'WebGL2 Lab',
    title: 'Interactive 3D Physics & Motion Simulator',
    subtitle: 'Smooth browser 3D scenes for springs, oscillators, and magnetic levitation (Three.js)',
    category: 'Web & 3D',
    year: '2025',
    bentoSpan: 'lg:col-span-4',
    problem:
      'Basic step-by-step physics loops build up energy errors over time, causing simulated springs and levitation scenes to gain phantom speed or drift.',
    summary:
      'Browser 3D simulation suite built with Three.js and WebGL2. Uses higher-accuracy motion solvers across five scenes with interactive GPU lighting that pauses automatically off-screen.',
    outcome:
      'Runs 5 interactive physics scenes targeting 120 FPS on high-refresh displays.',
    architectureDetails: [
      'Symplectic Verlet and RK4 integration schemes substantially reduce cumulative energy drift compared to explicit Euler integration.',
      'Custom GLSL vertex displacement and Fresnel rim shaders run directly on GPU buffers.',
      'Delta-clamped requestAnimationFrame loop pauses cleanly via IntersectionObserver when off-screen.',
    ],
    pipeStages: [
      {
        id: 'forces',
        label: 'Force Field Eval',
        role: 'Evaluates spring restoring, damping, and magnetic repulsion terms at current state.',
        timing: '0.05 ms',
        sampleInput: 'state(pos=1.24, vel=-0.42)',
        sampleOutput: 'acc = -k*pos - c*vel',
      },
      {
        id: 'rk4',
        label: 'RK4 / Verlet Step',
        role: 'Computes four weighted derivative slopes (k1..k4) for bounded energy error.',
        timing: '0.08 ms',
        sampleInput: 'dt = 0.0083s (120 Hz clamp)',
        sampleOutput: 'nextState(pos=1.236, vel=-0.431)',
      },
      {
        id: 'glsl',
        label: 'GLSL Shader Pass',
        role: 'Applies simplex normal perturbation and Fresnel edge shading in WebGL2.',
        timing: 'GPU pass',
        sampleInput: 'uTime, uVelocity, uPointer',
        sampleOutput: 'Composited mesh + wireframe lines',
      },
    ],
    metrics: [
      { label: 'Scenes', value: '5 Models', qualifier: 'Oscillator / Maglev' },
      { label: 'Solvers', value: 'RK4 & Verlet', qualifier: 'Energy-stable' },
      { label: 'Target Rate', value: '120 FPS', qualifier: 'High-refresh target' },
    ],
    techStack: ['Three.js', 'WebGL2', 'GLSL', 'TypeScript', 'RK4 / Verlet'],
    codeBlueprint: {
      language: 'TypeScript',
      filename: 'lib/integrators/rk4.ts',
      summary: '4th-order Runge-Kutta state step eliminating Euler energy drift',
      code: `export function stepRK4(state: PhysicsState, dt: number, accel: AccelFn): PhysicsState {
    const k1v = accel(state.pos, state.vel);
    const k1x = state.vel;

    const k2v = accel(state.pos + 0.5 * dt * k1x, state.vel + 0.5 * dt * k1v);
    const k2x = state.vel + 0.5 * dt * k1v;

    const k3v = accel(state.pos + 0.5 * dt * k2x, state.vel + 0.5 * dt * k2v);
    const k3x = state.vel + 0.5 * dt * k2v;

    const k4v = accel(state.pos + dt * k3x, state.vel + dt * k3v);
    const k4x = state.vel + dt * k3v;

    return {
        pos: state.pos + (dt / 6) * (k1x + 2 * k2x + 2 * k3x + k4x),
        vel: state.vel + (dt / 6) * (k1v + 2 * k2v + 2 * k3v + k4v),
    };
}`,
    },
    repoStatus: 'Interactive Showcase (Inline Below)',
    wireframeShape: 'icosahedron',
  },
  {
    id: 'proj-06',
    slug: 'offline-first-cognitive-pwa',
    shortName: 'SIH 2026 PWA',
    title: 'Offline-First Assessment App & Hackathon Builds',
    subtitle: 'Runs completely offline using local browser storage (SIH 2026 · Cathcon 2025)',
    category: 'Web & 3D',
    year: '2025 – 2026',
    bentoSpan: 'lg:col-span-12',
    problem:
      'Interactive assessment apps stall and lose progress whenever rural or crowded networks drop mid-session.',
    summary:
      'Built for Smart India Hackathon 2026 (Problem 26003) using local browser storage, offline asset caching, and regional language screens so users finish evaluations without an internet connection and sync later.',
    outcome:
      'Smart India Hackathon National Finalist (2026, Problem 26003) and Cathcon Technical Hackathon 1st Place Overall (2025, 48-hour sprint).',
    architectureDetails: [
      'Service Worker lifecycle precaches localized UI shells and interactive bundles.',
      'IndexedDB mutation queue persists user evaluations offline and reconciles when back online.',
      'Zero-roundtrip client scoring gives immediate feedback regardless of network quality.',
    ],
    pipeStages: [
      {
        id: 'session',
        label: 'Offline Session UI',
        role: 'Serves cached localized modules directly from Service Worker storage.',
        timing: '0 network',
        sampleInput: 'navigator.onLine === false',
        sampleOutput: 'App shell + task assets loaded from SW cache',
      },
      {
        id: 'idb',
        label: 'IndexedDB Queue',
        role: 'Stores scored session state locally inside transactional IndexedDB records.',
        timing: '< 2 ms',
        sampleInput: 'saveAttempt({ moduleId: "26003", score: 18 })',
        sampleOutput: 'Persisted in pending_sync store',
      },
      {
        id: 'sync',
        label: 'Background Reconcile',
        role: 'Flushes queued attempts cleanly once connectivity returns.',
        timing: 'On reconnect',
        sampleInput: 'sync event fired',
        sampleOutput: 'Queue drained and marked verified',
      },
    ],
    metrics: [
      { label: 'SIH 2026', value: 'Finalist', qualifier: 'Problem 26003' },
      { label: "Cathcon '25", value: '1st Place', qualifier: '48-hr sprint' },
      { label: 'Sync Mode', value: 'Local PWA', qualifier: 'IndexedDB + SW' },
    ],
    techStack: ['TypeScript', 'Service Workers', 'IndexedDB', 'Offline PWA', 'Localization'],
    codeBlueprint: {
      language: 'TypeScript',
      filename: 'lib/offline/sync-queue.ts',
      summary: 'Transactional IndexedDB attempt queue with idempotent flush',
      code: `export async function enqueueAttempt(db: IDBDatabase, attempt: AttemptRecord): Promise<void> {
    return new Promise((resolve, reject) => {
        const tx = db.transaction('pending_sync', 'readwrite');
        tx.objectStore('pending_sync').put({ ...attempt, synced: false });
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
    });
}`,
    },
    repoStatus: 'SIH 2026 Problem 26003',
    wireframeShape: 'icosahedron',
  },
];

export const EXPERIENCE_DATA: ExperienceEntry[] = [
  {
    period: '2024 – PRESENT',
    role: 'Independent AI & Developer Tools Builder',
    organization: 'Open-Source Software & Utilities',
    location: 'Mumbai / Remote',
    track: 'ai-systems',
    summary:
      'Builds local AI speed, safety, and debugging tools along with full-stack apps across TypeScript, Python, Rust, and Go.',
    highlights: [
      'Built SemCache in Rust: local LLM request caching proxy (< 1.5ms local hit lookup) supporting key-order safe matching.',
      'Built AgentVault V4 in Rust: local snapshot and undo tool saving workspace checkpoints in < 1.0ms for AI coding agents.',
      'Shipped Sentinel-AI v1.0.1 to Homebrew: Mac memory monitor and runaway agent loop stopper (~10 us checks, < 0.02% idle CPU).',
      'Built LLM-Observer in Go and TimescaleDB: local-first AI agent event tracker (< 1.0ms batch ingest) with a step timeline UI.',
    ],
    techTags: ['Rust', 'Go', 'Python', 'TypeScript', 'SQLite', 'TimescaleDB', 'Homebrew'],
  },
  {
    period: '2024 – 2026',
    role: 'Hackathon Competitor & Media Operations Lead',
    organization: 'Technical Competitions & Live Events',
    location: 'India',
    track: 'ai-systems',
    summary:
      'Shipped offline-first web applications and clean user interfaces under tight hackathon clocks alongside running event media operations.',
    highlights: [
      'Cathcon Technical Hackathon (2025): Won 1st Place Overall in a 48-hour software sprint.',
      'Smart India Hackathon 2026 (Problem 26003): National Finalist building an offline assessment web app using IndexedDB and Service Workers.',
      'GDG KalaKriti Designathon (2026): Designed readable, accessible typography-led web interfaces under timed review.',
      'Model United Nations (2024 – 2026): Head of Media Operations & Logistics for live event production workflows.',
    ],
    techTags: ['Offline PWA', 'IndexedDB', 'Service Workers', 'UI Design'],
  },
  {
    period: '2026 – 2030 (Expected)',
    role: 'B.Tech in Computer Engineering',
    organization: "SVKM's NMIMS MPSTME",
    location: 'Mumbai, India',
    track: 'education',
    summary:
      'Undergraduate Computer Engineering degree focused on operating systems, algorithms, memory architecture, and practical AI software.',
    highlights: [
      'Coursework in computer architecture, operating systems, memory hierarchy, and algorithms.',
      'Keeps a structured Obsidian engineering notebook covering parsers, caching, and distributed workflows.',
      'Collaborates in campus developer circles on local AI tools and open-source projects.',
    ],
    techTags: ['Computer Engineering', 'Operating Systems', 'Algorithms', 'Obsidian Notes'],
  },
];

export const WORKBENCH_CLI_COMMANDS: CLICommandSpec[] = [
  {
    command: 'semcache inspect --ast',
    project: 'SemCache',
    summary: 'Show how key reordering collapses to a single deterministic BLAKE3 digest.',
    outputLines: [
      '$ semcache inspect --ast',
      'input_a keys   : [temperature, model, messages]',
      'input_b keys   : [messages, model, temperature]',
      'canonical_json : {"messages":[...],"model":"qwen2.5","temperature":0}',
      'blake3_digest  : 9f4c82e10a77b3d8...c412d18a (32B)',
      'cache_lookup   : HIT (sqlite_wal, 0.94ms) -> upstream skipped',
    ],
  },
  {
    command: 'agentvault status --recent',
    project: 'AgentVault V4',
    summary: 'List atomic CAS checkpoints recorded during an autonomous coding burst.',
    outputLines: [
      '$ agentvault status --recent',
      'av_0193f8  0.8ms  3 files   zstd:4.1KB   pre-refactor checkpoint',
      'av_0193f9  0.6ms  1 file    zstd:1.9KB   deduplicated 2 unchanged chunks',
      'gc_status  clean  0 orphaned blobs',
    ],
  },
  {
    command: 'sentinel-ai status',
    project: 'Sentinel-AI v1.0.1',
    summary: 'Read simulated Apple Silicon memory pressure and 60s token velocity buffer.',
    outputLines: [
      '$ sentinel-ai status',
      'probe_method   : darwin host_statistics64 (ctypes, ~10us)',
      'thrash_index   : 0.34 [NOMINAL] (70% wired + 30% swap)',
      'token_window   : 60s sliding buffer active',
      'daemon         : launchd user agent (< 0.02% idle CPU)',
    ],
  },
  {
    command: 'llm-observer trace --latest',
    project: 'LLM-Observer',
    summary: 'Print a local multi-agent trace waterfall captured via Go + TimescaleDB.',
    outputLines: [
      '$ llm-observer trace --latest',
      'trace_id       : tr_88a1c0 (local-only, TimescaleDB hypertable)',
      '├─ plan_step      18ms   142 tokens',
      '├─ tool_search   142ms   [local index]',
      '└─ synth_answer  210ms   318 tokens',
      'ingest_latency : 0.72ms via Go batch CopyFrom',
    ],
  },
];
