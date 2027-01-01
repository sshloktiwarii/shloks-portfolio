import {
  ProjectItem,
  ExperienceEntry,
  DeveloperPillar,
  CLICommandSpec,
  TrajectoryBeat,
} from './types';

export const TECH_STACK_LIST: string[] = [
  'Go',
  'Rust',
  'Python',
  'Swift 5.10',
  'TypeScript',
  'JavaScript',
  'C / C++',
  'Tokio',
  'SQLite WAL',
  'FastAPI',
  'Next.js 15',
  'Metal',
  'ScreenCaptureKit',
  'Three.js / WebGL2',
  'IndexedDB',
  'Ollama',
  'NVIDIA NIM',
  'GitHub Actions',
  'GoReleaser',
  'Homebrew',
  'Docker',
];

export const PHILOSOPHY_STATEMENT =
  'AI tools hold up when you cache repeated work, keep application state visible, and leave a fast way to undo bad edits.';

export const TRAJECTORY_BEATS: TrajectoryBeat[] = [
  {
    id: 'spark',
    label: 'Why I build these',
    title: 'Annoyances on my own Mac',
    body: 'Local AI apps kept filling swap memory, repeating identical API calls, and overwriting working files. Building proxies, monitors, and undo snapshots taught me how those layers behave under load.',
  },
  {
    id: 'ideation',
    label: 'How I work',
    title: 'Notes before code',
    body: 'I write down the failure cases in Obsidian first, ship a small working version over a weekend or 48-hour hackathon, and leave extras out until the core tool holds up.',
  },
  {
    id: 'next',
    label: 'What I want next',
    title: 'Internships on real products',
    body: 'I am a 1st-year student looking to work on developer tools, backend systems, or applied AI products alongside engineers who review code carefully.',
  },
];

export const DEVELOPER_PILLARS: DeveloperPillar[] = [
  {
    id: 'pillar-ai-tooling',
    index: '01',
    title: 'Applied AI Tooling',
    tagline: 'Speed and safety layers for real LLM workflows.',
    summary:
      'Builds developer tools that fix common AI bottlenecks: duplicate API calls, exposed API keys, unsafe file edits, and runaway loops.',
    evidence: [
      'VouchProxy (v1.1.0): runs AI coding agents with fake tokens and swaps real API keys in memory at 0.039 ms overhead (< 15 ms startup).',
      'SemCache: sorts JSON keys and hashes with BLAKE3 for < 1.5 ms SQLite WAL hits (vs. 1-5 ms Redis), backed by 39 passing Cargo tests.',
      'AgentVault V4: saves atomic local CAS undo checkpoints in < 1.0 ms before coding agents edit repository files.',
    ],
    techFocus: ['Go', 'Rust', 'Python', 'FastAPI', 'Ollama', 'SQLite WAL'],
  },
  {
    id: 'pillar-local-ops',
    index: '02',
    title: 'Local-First Software',
    tagline: 'Fast tools that run directly on your machine.',
    summary:
      'Ships standalone CLI and desktop tools backed by embedded local storage, direct OS calls, and two-way Markdown mirrors.',
    evidence: [
      'Sentinel-AI v1.0.1 shipped on Homebrew with SIGSTOP/SIGCONT pausing and 190 passing pytest tests (5.62 s).',
      'Reads macOS memory pressure in ~10 us via ctypes host_statistics64 (vs. 9.8-14.5 ms shell commands).',
      'Horizon mirrors daily goals and check-ins two-way with an Obsidian Markdown vault using Ollama and NVIDIA NIM.',
    ],
    techFocus: ['Homebrew', 'SQLite WAL', 'macOS launchd', 'Obsidian Markdown'],
  },
  {
    id: 'pillar-contracts',
    index: '03',
    title: 'Clean Specs First',
    tagline: 'Map data flows before writing code.',
    summary:
      'Writes design notes and schemas upfront so modules fail predictably and small formatting changes never break behavior.',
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
    tagline: 'Offline PWAs, native macOS shaders, and optics simulation.',
    summary:
      'Combines Next.js and TypeScript product work with offline browser storage, Metal shaders, and optical physics simulation.',
    evidence: [
      'Offline assessment PWA built for Smart India Hackathon 2026 (Problem 26003, Participated).',
      '3D optical fiber ray-tracing simulator (Three.js / WebGL2 / Python) targeting 120 FPS with a 1,000-ray test suite.',
      'VerciLumn: native Swift 5.10 / Metal overlay synced via ScreenCaptureKit, verified by 23 passing XCTests (0.95 s).',
    ],
    techFocus: ['Next.js 15', 'Swift 5.10', 'Metal', 'Three.js', 'IndexedDB'],
  },
];

export const PROJECTS_DATA: ProjectItem[] = [
  {
    id: 'proj-01',
    slug: 'vouchproxy-secret-gateway',
    shortName: 'VouchProxy',
    title: 'VouchProxy (v1.1.0): Zero-Exposure API Key Proxy for AI Agents',
    subtitle: 'Runs AI coding agents with fake tokens and swaps real keys in memory (Go)',
    category: 'AI Infrastructure',
    year: '2025 – 2026',
    latencyUs: 39,
    latencyLabel: '0.039 ms swap',
    problem:
      'AI coding agents running arbitrary workspace commands risk leaking real API keys from environment variables, logs, or subprocess outputs.',
    summary:
      'Local HTTP/TLS Go proxy that launches coding agents with fake API tokens and injects real credentials strictly in memory only for allowlisted upstream API hosts using bounded 64 KB streaming buffers.',
    outcome:
      'Blocks API key leaks with 0.039 ms proxy overhead (< 15 ms startup), tested across 500+ parallel requests with Go race detection.',
    architectureDetails: [
      'Issues dummy tokens to child agent processes and swaps real secrets only in memory on allowlisted API hosts.',
      'Bounded 64 KB streaming buffers keep memory usage flat during long SSE LLM completions.',
      'Validated across 500+ concurrent requests under Go\'s race detector with zero data races.',
      'Automated 3-OS CI builds (Linux, macOS, Windows with go vet and govulncheck) and ~8.6 MB GoReleaser static binaries.',
    ],
    pipeStages: [
      {
        id: 'agent-egress',
        label: 'Fake Token Request',
        role: 'Agent process issues API request bearing a fake placeholder credential.',
        timing: '0.01 ms',
        sampleInput: 'Authorization: Bearer sk-vouch-dummy-01',
        sampleOutput: 'Intercepted on localhost proxy listener',
      },
      {
        id: 'allowlist',
        label: 'Host Allowlist Check',
        role: 'Verifies destination host matches explicit upstream API allowlist before touching keys.',
        timing: '0.01 ms',
        sampleInput: 'Host: api.openai.com (allowlisted = true)',
        sampleOutput: 'Unlisted hosts rejected before secret lookup',
      },
      {
        id: 'memory-swap',
        label: 'In-Memory Key Swap',
        role: 'Replaces placeholder header in memory only and forwards upstream without disk writes.',
        timing: '0.039 ms',
        sampleInput: 'Inject key from process memory ring',
        sampleOutput: 'Upstream request signed; dummy token preserved locally',
      },
      {
        id: 'stream',
        label: '64 KB Bounded Stream',
        role: 'Relays streaming SSE chunks back to the agent inside fixed 64 KB buffers.',
        timing: '< 15 ms boot',
        sampleInput: 'SSE stream chunks (64 KB cap)',
        sampleOutput: 'Delivered cleanly across 500+ parallel requests',
      },
    ],
    metrics: [
      { label: 'Proxy Overhead', value: '0.039 ms', qualifier: '< 15 ms startup' },
      { label: 'Concurrency', value: '500+ Reqs', qualifier: 'Go race detector' },
      { label: 'Static Binary', value: '~8.6 MB', qualifier: '3-OS GoReleaser' },
    ],
    techStack: ['Go', 'HTTP/TLS Proxy', 'GoReleaser', 'GitHub Actions', 'govulncheck'],
    codeBlueprint: {
      language: 'Go',
      filename: 'internal/proxy/swap.go',
      summary: 'Allowlist-gated in-memory bearer token injection with bounded streaming copy',
      code: `func (p *Proxy) rewriteOutbound(req *http.Request) error {
    host := strings.ToLower(req.URL.Hostname())
    secret, allowed := p.allowlistKeys[host]
    if !allowed {
        return ErrHostNotAllowlisted
    }
    req.Header.Set("Authorization", "Bearer "+secret)
    return nil
}`,
    },
    proof: {
      suiteLabel: '500+ parallel requests under go test -race · 3-OS CI (go vet + govulncheck)',
      baseline: '< 15 ms startup, fixed 64 KB SSE buffer cap, ~8.6 MB static binary',
      verificationNote: 'Reported from resume.tex v1.1.0 release notes. Attach raw go test -race log in public/proof/vouchproxy.txt for inline inspection.',
      reproCommand: 'git clone https://github.com/sshloktiwarii/vouchproxy && cd vouchproxy && go test -race ./...',
      sourcePath: 'public/proof/vouchproxy.txt',
    },
    githubUrl: 'https://github.com/sshloktiwarii/vouchproxy',
    repoStatus: 'GitHub Repository (v1.1.0)',
  },
  {
    id: 'proj-02',
    slug: 'semcache-reverse-proxy',
    shortName: 'SemCache',
    title: 'SemCache: Local Caching Proxy for LLM Requests',
    subtitle: 'Speeds up repeated AI prompts and blocks duplicate model calls (Rust)',
    category: 'AI Infrastructure',
    year: '2025 – 2026',
    latencyUs: 1500,
    latencyLabel: '< 1.5 ms hit',
    problem:
      'Identical AI prompts sent with different JSON key ordering or spacing bypass simple caches, costing extra API spend and latency during agent retries.',
    summary:
      'OpenAI-compatible Rust proxy (Tokio/Axum) that sorts JSON keys, hashes prompts with BLAKE3 for local SQLite WAL cache hits (< 1.5 ms vs. 1-5 ms Redis round-trips), merges identical in-flight requests, and backs off automatically on HTTP 429.',
    outcome:
      'Local cache hits in < 1.5 ms with single-flight coalescing, verified across 39 passing Cargo tests (33 unit, 5 soak, 1 live load-backoff).',
    architectureDetails: [
      'Recursive AST JSON key sorting ensures whitespace and key-order differences resolve to the same cache key.',
      'SIMD-accelerated 32-byte BLAKE3 prompt hashing delivers < 1.5 ms local SQLite WAL hits (vs. 1-5 ms Redis round-trips).',
      'Single-flight coalescing merges identical in-flight requests so parallel agents trigger one upstream call.',
      'Automatic HTTP 429 rate-limit backoff and fail-open SQLite storage; 39 passing Cargo tests (33 unit, 5 stall/concurrency soak, 1 live load-backoff).',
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
        sampleOutput: 'blake3: 32-byte exact digest (computed live in Cache Matcher tab)',
      },
      {
        id: 'coalesce',
        label: 'Single-Flight + WAL',
        role: 'Serves L1 SQLite WAL hit (< 1.5 ms) or shares one in-flight upstream stream across callers.',
        timing: '< 1.5 ms hit',
        sampleInput: 'Concurrent identical prompt burst (4 callers)',
        sampleOutput: '1 upstream call -> broadcast SSE chunks; persisted to SQLite WAL',
      },
    ],
    metrics: [
      { label: 'Cache Lookup', value: '< 1.5 ms', qualifier: 'vs. 1-5 ms Redis' },
      { label: 'Test Suite', value: '39 Cargo', qualifier: '33 unit · 5 soak · 1 load' },
      { label: 'Duplicates', value: 'Coalesced', qualifier: 'Single-flight + 429 backoff' },
    ],
    techStack: ['Rust', 'Tokio', 'Axum', 'BLAKE3', 'SQLite WAL', 'HTTP/SSE'],
    codeBlueprint: {
      language: 'Rust (Tokio)',
      filename: 'src/canonical.rs',
      summary: 'Recursive JSON AST key canonicalization feeding BLAKE3 exact-match hashing',
      code: `pub fn canonical_cache_key(payload: &serde_json::Value) -> [u8; 32] {
    let normalized = sort_json_keys(payload);
    let bytes = serde_json::to_vec(&normalized).expect("valid AST json");
    *blake3::hash(&bytes).as_bytes()
}`,
    },
    proof: {
      suiteLabel: '39 passing Cargo tests (33 unit, 5 stall/concurrency soak, 1 live load-backoff)',
      baseline: '< 1.5 ms local SQLite WAL hit vs. 1-5 ms Redis network round-trips',
      verificationNote: 'Reported from resume.tex. Attach raw cargo test output in public/proof/semcache.txt for inline inspection.',
      reproCommand: 'git clone https://github.com/sshloktiwarii/SemCache && cd SemCache && cargo test',
      sourcePath: 'public/proof/semcache.txt',
    },
    githubUrl: 'https://github.com/sshloktiwarii/SemCache',
    repoStatus: 'Public GitHub Repository',
  },
  {
    id: 'proj-03',
    slug: 'agentvault-flight-recorder',
    shortName: 'AgentVault',
    title: 'AgentVault V4: Instant Undo & Backup for AI Coding Agents',
    subtitle: 'Fast local workspace checkpoints before AI tools edit files (Rust)',
    category: 'Developer Tools',
    year: '2025 – 2026',
    latencyUs: 1000,
    latencyLabel: '< 1.0 ms save',
    problem:
      'Coding agents rewrite multiple files rapidly and can break a repository faster than standard 250 ms file watchers save backups.',
    summary:
      'Local checkpoint recorder in Rust for editors like Claude Code, Cursor, and Aider. Tracks changes on write, skips unchanged files, and stores compressed history locally.',
    outcome:
      'Saves atomic workspace snapshots in under 1.0 ms so broken multi-file AI edits can roll back cleanly.',
    architectureDetails: [
      'Content-Addressed Storage (SHA-256 / BLAKE3 chunking) deduplicates incremental edits.',
      'Sub-millisecond capture avoids the 250 ms asynchronous debouncer blindspot during edit bursts.',
      'Streaming Zstandard compression plus generational reachability GC keeps local disk growth bounded.',
      'Stable root-commit repository tracking survives folder renames and macOS file evictions.',
    ],
    pipeStages: [
      {
        id: 'intercept',
        label: 'Write Intercept',
        role: 'Detects workspace file mutation immediately before or during an agent tool step.',
        timing: '0.1 ms',
        sampleInput: 'WRITE app/api/route.ts (example payload)',
        sampleOutput: 'Queued atomic pre-state capture',
      },
      {
        id: 'cas',
        label: 'CAS Chunker',
        role: 'Hashes file blobs and skips unchanged chunks already stored in the vault.',
        timing: '0.3 ms',
        sampleInput: 'Multi-file edit delta (example)',
        sampleOutput: 'Unchanged chunks deduplicated; only delta written',
      },
      {
        id: 'zstd',
        label: 'Zstd Stream Store',
        role: 'Streams compressed blob and writes immutable tree manifest.',
        timing: '< 1.0 ms total',
        sampleInput: 'Compressed delta chunk',
        sampleOutput: 'Atomic rename committed to local vault',
      },
      {
        id: 'rollback',
        label: 'Instant Rollback / GC',
        role: 'Restores verified tree manifest or reclaims unreferenced blobs via mark-and-sweep.',
        timing: 'On demand',
        sampleInput: 'agentvault restore <snapshot_id>',
        sampleOutput: 'Files restored to pre-agent state',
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
    proof: {
      suiteLabel: 'Repository source & atomic rename CAS design (attach benchmark log when exported)',
      baseline: 'Avoids 250 ms async file-watcher debounce blindspot during burst edits',
      verificationNote: 'Sample flow stages are illustrative only. Attach real benchmark output in public/proof/agentvault.txt for raw inspection.',
      reproCommand: 'git clone https://github.com/sshloktiwarii/AgentVault && cd AgentVault && cargo test',
      sourcePath: 'public/proof/agentvault.txt',
    },
    githubUrl: 'https://github.com/sshloktiwarii/AgentVault',
    repoStatus: 'Public GitHub Repository',
  },
  {
    id: 'proj-04',
    slug: 'sentinel-ai-infrastructure',
    shortName: 'Sentinel-AI',
    title: 'Sentinel-AI (v1.0.1): Memory Guard & Runaway Loop Blocker',
    subtitle: 'Keeps Macs from freezing on swap or stuck agent loops (Python, Homebrew)',
    category: 'AI Infrastructure',
    year: '2025',
    latencyUs: 10,
    latencyLabel: '~10 us probe',
    problem:
      'Heavy local AI models and looping agents can fill Apple Silicon unified memory, triggering heavy SSD swap stalls before ordinary shell monitors react.',
    summary:
      'Background macOS memory watchdog packaged on Homebrew (v1.0.1). Calls Darwin C memory APIs directly via ctypes (~10 us per check at < 0.02% idle CPU vs. 9.8-14.5 ms shell commands), pauses runaway processes with SIGSTOP/SIGCONT, and ships a FastAPI/Next.js dashboard.',
    outcome:
      'Checks macOS memory in ~10 us (< 0.02% idle CPU) with SIGSTOP/SIGCONT pausing, backed by 190 passing pytest tests (5.62 s).',
    architectureDetails: [
      'Direct ctypes bindings to Darwin host_statistics64 capture wired memory and swap pageouts in ~10 us (vs. 9.8-14.5 ms shell commands).',
      'Thrash Danger Index weights wired memory pressure (70%) and swap growth (30%) inside [0.0, 1.0].',
      'Runaway process pausing via SIGSTOP/SIGCONT (non-destructive pause/resume) plus 60s token-speed alert buffer.',
      'Menu bar app, FastAPI/Next.js live dashboard, and Homebrew tap v1.0.1 verified across 190 passing pytest tests (5.62 s).',
    ],
    pipeStages: [
      {
        id: 'probe',
        label: 'Mach Kernel Probe',
        role: 'Samples wired memory and swap pageouts via ctypes host_statistics64.',
        timing: '~10 us',
        sampleInput: 'mach_host_self(), HOST_VM_INFO64',
        sampleOutput: 'Wired ratio + swap pageout delta sampled in ~10 us',
      },
      {
        id: 'tdi',
        label: 'Thrash Danger Index',
        role: 'Scores memory pressure (70% wired ratio + 30% swap velocity) into [0.0, 1.0].',
        timing: '< 0.1 ms',
        sampleInput: '0.70 * wired_ratio + 0.30 * swap_growth_norm',
        sampleOutput: 'TDI pressure band evaluated continuously',
      },
      {
        id: 'velocity',
        label: '60s Token Ring Buffer',
        role: 'Tracks recent TPS/TPM/RPM across local Ollama and agent processes.',
        timing: '1s window',
        sampleInput: 'Sliding 60s token-rate ring buffer',
        sampleOutput: 'Loop signature flagged -> pause guard armed',
      },
      {
        id: 'tripwire',
        label: 'SIGSTOP / SIGCONT',
        role: 'Pauses runaway worker processes non-destructively via SIGSTOP and resumes with SIGCONT.',
        timing: '< 0.02% idle CPU',
        sampleInput: 'sentinel-ai status --json',
        sampleOutput: 'Runaway worker paused safely (SIGSTOP/SIGCONT)',
      },
    ],
    metrics: [
      { label: 'Probe Speed', value: '~10 us', qualifier: 'vs. 9.8-14.5 ms shell' },
      { label: 'Test Suite', value: '190 pytest', qualifier: '5.62 s run' },
      { label: 'Release', value: 'v1.0.1', qualifier: 'Homebrew · SIGSTOP/SIGCONT' },
    ],
    techStack: ['Python', 'ctypes', 'FastAPI', 'Next.js', 'Homebrew', 'pytest'],
    codeBlueprint: {
      language: 'Python (FastAPI + ctypes)',
      filename: 'sentinel/tdi.py',
      summary: 'Thrash Danger Index calculation and FastAPI health endpoint',
      code: `def compute_thrash_danger_index(wired_ratio: float, swap_growth_norm: float) -> float:
    clamped_wired = max(0.0, min(1.0, wired_ratio))
    clamped_swap = max(0.0, min(1.0, swap_growth_norm))
    return round((0.70 * clamped_wired) + (0.30 * clamped_swap), 3)`,
    },
    proof: {
      suiteLabel: '190 passing pytest tests (5.62 s) · Homebrew tap v1.0.1',
      baseline: '~10 us ctypes host_statistics64 vs. 9.8-14.5 ms shell commands (< 0.02% idle CPU)',
      verificationNote: 'Reported from resume.tex. Attach raw pytest log in public/proof/sentinel.txt for inline inspection.',
      reproCommand: 'git clone https://github.com/sshloktiwarii/Sentinel && cd Sentinel && pytest',
      sourcePath: 'public/proof/sentinel.txt',
    },
    githubUrl: 'https://github.com/sshloktiwarii/Sentinel',
    repoStatus: 'Public GitHub Repository',
  },
  {
    id: 'proj-05',
    slug: 'vercilumn-macos-audio-overlay',
    shortName: 'VerciLumn',
    title: 'VerciLumn: Native macOS Metal & Live-Lyrics Overlay',
    subtitle: 'Audio-reactive desktop & lock-screen Metal shaders synced with Spotify and Apple Music (Swift 5.10)',
    category: 'Developer Tools',
    year: '2025 – 2026',
    latencyUs: 950000,
    latencyLabel: '0.95 s XCTest',
    problem:
      'Desktop lyric overlays often poll heavily or rely on bulky web views that miss native system audio reactivity and macOS lock-screen integration.',
    summary:
      'Native macOS desktop and lock-screen overlay built in Swift 5.10 capturing live system audio via ScreenCaptureKit to drive Metal shaders, audio-reactive backdrops, and word-synced LRCLIB lyrics for Spotify and Apple Music.',
    outcome:
      'Interactive lyric-seek and playback scrub controls via AppleScript, validated across 23 passing XCTest tests (0.95 s).',
    architectureDetails: [
      'Captures live system audio directly via ScreenCaptureKit without third-party virtual audio drivers.',
      'Drives real-time Metal fragment shaders and audio-reactive backdrops across desktop and lock-screen layers.',
      'Syncs and caches word-timed LRCLIB lyrics with interactive seek and playback scrubbing over AppleScript.',
      'Validated lyric parsing, caching, and overlay window modes across 23 passing XCTest tests (0.95 s).',
    ],
    pipeStages: [
      {
        id: 'audio-tap',
        label: 'ScreenCaptureKit Tap',
        role: 'Streams live system audio samples directly from macOS media playback.',
        timing: 'Real-time',
        sampleInput: 'SCStream audio sample buffer',
        sampleOutput: 'Normalized RMS & frequency energy bands',
      },
      {
        id: 'metal-pass',
        label: 'Metal Shader Pass',
        role: 'Feeds audio bands into custom Metal shaders for smooth backdrop reactivity.',
        timing: 'GPU pass',
        sampleInput: 'Uniforms(rms, bass, treble, time)',
        sampleOutput: 'Composited overlay frame on desktop/lock screen',
      },
      {
        id: 'lrclib',
        label: 'LRCLIB Sync & Cache',
        role: 'Matches active Spotify or Apple Music track to word-synced lyric timestamps.',
        timing: 'Cached',
        sampleInput: 'track_meta -> LRCLIB local cache',
        sampleOutput: 'Active word span synchronized to playback clock',
      },
      {
        id: 'applescript',
        label: 'AppleScript Seek',
        role: 'Jumps active player playback position directly when clicking any lyric line.',
        timing: 'Native IPC',
        sampleInput: 'seek_to(line_timestamp)',
        sampleOutput: 'Spotify / Apple Music position updated',
      },
    ],
    metrics: [
      { label: 'Test Suite', value: '23 XCTests', qualifier: '0.95 s run' },
      { label: 'Graphics', value: 'Metal GPU', qualifier: 'ScreenCaptureKit' },
      { label: 'Controls', value: 'AppleScript', qualifier: 'Spotify & Music' },
    ],
    techStack: ['Swift 5.10', 'Metal', 'ScreenCaptureKit', 'AppleScript', 'XCTest'],
    codeBlueprint: {
      language: 'Swift 5.10',
      filename: 'Sources/VerciLumn/AudioUniforms.swift',
      summary: 'ScreenCaptureKit audio energy smoothing feeding Metal shader uniforms',
      code: `struct AudioUniforms {
    var rms: Float
    var bass: Float
    var timestamp: Float
}

func smoothLevel(prev: Float, next: Float, attack: Float = 0.35) -> Float {
    return prev + (next - prev) * attack
}`,
    },
    proof: {
      suiteLabel: '23 passing XCTest tests (0.95 s) · lyric parser, cache & window modes',
      baseline: 'Native ScreenCaptureKit capture without third-party virtual audio drivers',
      verificationNote: 'Add a real 8-12 s macOS clip at public/media/vercilumn.mp4 to replace the typographic spec card.',
      reproCommand: 'git clone https://github.com/sshloktiwarii/VerciLumn && cd VerciLumn && swift test',
      sourcePath: 'public/proof/vercilumn.txt',
    },
    githubUrl: 'https://github.com/sshloktiwarii/VerciLumn',
    repoStatus: 'Public GitHub Repository',
  },
  {
    id: 'proj-06',
    slug: 'threejs-physics-simulations',
    shortName: 'Optics Lab',
    title: '3D Optical Waveguide & Physics Simulator',
    subtitle: 'Optical fiber ray-tracing modeling Snell\'s law, TIR, and bending loss (Three.js, Python)',
    category: 'Web & 3D',
    year: '2025',
    latencyUs: 8333,
    latencyLabel: '120 FPS (8.3 ms)',
    problem:
      'Naive ray-stepping and Euler physics loops accumulate refraction and energy errors across curved optical cores, causing inaccurate internal reflection angles and drift.',
    summary:
      'Interactive optical fiber ray-tracing simulator built with TypeScript (Three.js / WebGL2) and Python modeling Snell\'s law (n1=1.48, n2=1.45, critical angle 78.4 deg), total internal reflection, and fiber bending loss.',
    outcome:
      'Sustains 120 FPS (8.3 ms frame budget) and is backed by a 1,000-ray automated physics test suite.',
    architectureDetails: [
      'Models Snell\'s law boundary transitions (n1=1.48, n2=1.45, θc=78.4°), critical-angle TIR, and curvature-induced bending loss.',
      'Validated ray propagation invariants across a 1,000-ray automated Python physics verification suite.',
      'Renders smooth waveguide paths at 120 FPS and pauses off-screen or under prefers-reduced-motion.',
    ],
    pipeStages: [
      {
        id: 'launch',
        label: 'Incident Ray Launch',
        role: 'Initializes beam origin, launch angle, and core/cladding indices (n1=1.48, n2=1.45).',
        timing: '0.03 ms',
        sampleInput: 'n1=1.48, n2=1.45, theta_c=78.4 deg',
        sampleOutput: 'Normalized incident ray vector d0',
      },
      {
        id: 'snell',
        label: 'Snell & TIR Solver',
        role: 'Tests critical angle at core boundary and computes reflected vs. refracted path.',
        timing: '0.06 ms',
        sampleInput: 'theta_hit vs. theta_crit (78.4 deg)',
        sampleOutput: 'TIR trapped inside core or leaked into cladding',
      },
      {
        id: 'render',
        label: 'Waveguide Render',
        role: 'Renders core/cladding cross-section and bounce trace interactively within 8.3 ms.',
        timing: '120 FPS target',
        sampleInput: 'theta_in, bend_radius, refractive indices',
        sampleOutput: 'Updated optical ray trace',
      },
    ],
    metrics: [
      { label: 'Indices', value: '1.48 / 1.45', qualifier: 'θc = 78.4 deg TIR' },
      { label: 'Validation', value: '1,000-Ray', qualifier: 'Automated tests' },
      { label: 'Frame Target', value: '120 FPS', qualifier: '8.3 ms budget' },
    ],
    techStack: ['TypeScript', 'Three.js', 'WebGL2', 'Python', 'GLSL'],
    codeBlueprint: {
      language: 'TypeScript',
      filename: 'lib/validation.ts',
      summary: 'Exact critical-angle TIR and Snell refraction step (n1=1.48, n2=1.45)',
      code: `export function traceBoundary(incidenceDeg: number, n1 = 1.48, n2 = 1.45) {
  const criticalAngleDeg = (Math.asin(n2 / n1) * 180) / Math.PI; // 78.4 deg
  const sinThetaT = (n1 / n2) * Math.sin((incidenceDeg * Math.PI) / 180);
  if (sinThetaT >= 1.0) return { tir: true, criticalAngleDeg, transmittedDeg: null };
  return { tir: false, criticalAngleDeg, transmittedDeg: (Math.asin(sinThetaT) * 180) / Math.PI };
}`,
    },
    proof: {
      suiteLabel: '1,000-ray automated Python physics verification suite · 120 FPS target',
      baseline: 'Core n1=1.48, cladding n2=1.45, exact critical angle 78.4°',
      verificationNote: 'Core math (n1=1.48, n2=1.45, critical angle 78.4°) is unit-tested in lib/validation.ts.',
      sourcePath: 'public/proof/optics-lab.txt',
    },
    repoStatus: '3D Simulation Project (from resume.tex)',
  },
  {
    id: 'proj-07',
    slug: 'horizon-local-goal-daemon',
    shortName: 'Horizon',
    title: 'Horizon: Local-First Goal Daemon & Obsidian Mirror',
    subtitle: 'Two-way Markdown vault sync with Ollama & NVIDIA NIM summaries (Python, Node.js, React)',
    category: 'Developer Tools',
    year: '2025 – 2026',
    problem:
      'Goal trackers lock notes inside cloud databases, separating daily check-ins from local engineering notebooks and private LLM summarization.',
    summary:
      'Local-first goal-tracking and daily check-in daemon backed by a two-way Obsidian Markdown vault mirror, Ollama and NVIDIA NIM summary generation, and a React web UI.',
    outcome:
      'Keeps plain Markdown files as the durable source of truth while supporting both local Ollama and NVIDIA NIM summaries.',
    architectureDetails: [
      'Two-way mirror syncs structured goal state between the daemon and plain Obsidian Markdown files.',
      'Pluggable summary pipeline supporting both local Ollama models and NVIDIA NIM endpoints.',
      'React web UI presents daily check-ins without replacing direct Markdown editing.',
    ],
    pipeStages: [
      {
        id: 'vault',
        label: 'Obsidian Vault Watcher',
        role: 'Reads daily check-in Markdown entries directly from the local vault.',
        timing: 'Local FS',
        sampleInput: 'daily/YYYY-MM-DD.md',
        sampleOutput: 'Parsed goal items and check-in notes',
      },
      {
        id: 'llm-summary',
        label: 'Ollama / NVIDIA NIM',
        role: 'Generates structured progress summaries locally or via NIM endpoint.',
        timing: 'Local or NIM',
        sampleInput: 'Parsed daily entries',
        sampleOutput: 'Concise check-in summary block',
      },
      {
        id: 'mirror',
        label: 'Two-Way Mirror + UI',
        role: 'Writes updates back to Markdown and reflects state inside the React UI.',
        timing: 'Synced',
        sampleInput: 'Updated goal record',
        sampleOutput: 'Vault Markdown and React view in sync',
      },
    ],
    metrics: [
      { label: 'Storage', value: 'Markdown', qualifier: 'Two-way Obsidian' },
      { label: 'Inference', value: 'Ollama / NIM', qualifier: 'Dual backend' },
      { label: 'Interface', value: 'React UI', qualifier: 'Local-first daemon' },
    ],
    techStack: ['Python', 'Node.js', 'Obsidian Markdown', 'Ollama', 'NVIDIA NIM', 'React'],
    codeBlueprint: {
      language: 'Markdown',
      filename: 'vault/schema.md',
      summary: 'Synced from resume.tex: local-first daemon with two-way Obsidian Markdown mirror',
      code: `## Daily Check-In Mirror
- Source of truth: local Obsidian Markdown files
- Daemon: Python / Node.js two-way sync
- Summary backends: Ollama (local) and NVIDIA NIM
- Interface: React web UI`,
    },
    proof: {
      suiteLabel: 'Documented in resume.tex (Local-First Productivity)',
      baseline: 'Plain Markdown files remain editable even when the daemon is stopped',
      verificationNote: 'Source repository link can be added here once public.',
      sourcePath: 'public/proof/horizon.txt',
    },
    repoStatus: 'Local-First Productivity (from resume.tex)',
  },
  {
    id: 'proj-08',
    slug: 'offline-first-cognitive-pwa',
    shortName: 'SIH 2026 PWA',
    title: 'Offline-First Assessment App & Hackathon Builds',
    subtitle: 'Runs completely offline using local browser storage (SIH 2026 · Cathcon 2025)',
    category: 'Web & 3D',
    year: '2025 – 2026',
    problem:
      'Interactive assessment apps stall and lose progress whenever rural or crowded networks drop mid-session.',
    summary:
      'Built for Smart India Hackathon 2026 (Problem 26003) using client-side IndexedDB caching, Service Workers, and regional localization so users finish evaluations without an internet connection and sync later.',
    outcome:
      'Smart India Hackathon 2026 (Problem 26003): Participated; Cathcon Technical Hackathon 1st Place Overall (2025, 48-hour sprint).',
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
        timing: 'Local TX',
        sampleInput: 'saveAttempt({ moduleId: "26003" })',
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
      { label: 'SIH 2026', value: 'Participated', qualifier: 'Problem 26003' },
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
    proof: {
      suiteLabel: 'Smart India Hackathon 2026 (Problem 26003, Participated) · Cathcon 2025 1st Place',
      baseline: 'Client-side IndexedDB + Service Worker zero-network gameplay',
      verificationNote: 'Reported from resume.tex honors & competition record.',
      sourcePath: 'public/proof/sih-2026.txt',
    },
    repoStatus: 'SIH 2026 Problem 26003',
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
      'Builds local AI speed, safety, and debugging tools along with full-stack apps across Go, Rust, Python, Swift, and TypeScript.',
    highlights: [
      'Built VouchProxy (v1.1.0) in Go: in-memory API key proxy (0.039 ms overhead, < 15 ms startup, 500+ race-tested requests, ~8.6 MB GoReleaser binaries).',
      'Built SemCache in Rust: BLAKE3 caching proxy (< 1.5 ms SQLite WAL hits vs. 1-5 ms Redis), 39 passing Cargo tests.',
      'Built AgentVault V4 in Rust: atomic local CAS + Zstd workspace undo checkpoints (< 1.0 ms).',
      'Shipped Sentinel-AI v1.0.1 to Homebrew: Darwin ctypes probe (~10 us vs. 9.8-14.5 ms shell), SIGSTOP/SIGCONT pause, 190 passing pytest tests (5.62 s).',
      'Built VerciLumn in Swift 5.10 & Metal: ScreenCaptureKit audio-reactive overlay with 23 passing XCTest tests (0.95 s).',
      'Built Horizon: local-first goal daemon with two-way Obsidian Markdown vault mirror, Ollama & NVIDIA NIM summaries, and React UI.',
    ],
    techTags: ['Go', 'Rust', 'Python', 'Swift 5.10', 'Metal', 'TypeScript', 'SQLite WAL', 'Homebrew'],
  },
  {
    period: '2025 – 2026',
    role: 'Competitive Engineering & Hackathons',
    organization: 'Technical Competitions & Designathons',
    location: 'India',
    track: 'ai-systems',
    summary:
      'Shipped offline-first web applications and accessible user interfaces under tight hackathon clocks.',
    highlights: [
      'Cathcon Technical Hackathon (2025): Secured 1st Place Overall in a 48-hour technical sprint under live architecture review.',
      'Smart India Hackathon (SIH 2026): Participated (Problem 26003), building an offline-first Progressive Web App with IndexedDB and Service Workers.',
      'GDG KalaKriti Designathon (2026): Competed on human-computer interface ergonomics, responsive fluid typography, and accessible design systems.',
    ],
    techTags: ['Offline PWA', 'IndexedDB', 'Service Workers', 'Accessible UI'],
  },
  {
    period: '2026 – 2030 (Expected)',
    role: 'B.Tech in Computer Engineering (1st Year)',
    organization: "SVKM's NMIMS MPSTME",
    location: 'Mumbai, India',
    track: 'education',
    summary:
      'Bachelor of Technology in Computer Engineering focused on systems architecture, operating systems, algorithms, and computer networks.',
    highlights: [
      'Coursework focus: Computer Systems Architecture, Operating Systems, Data Structures & Algorithms, Computer Networks.',
      'Maintains a structured Obsidian engineering vault covering parsers, caching, and distributed workflows.',
    ],
    techTags: ['Computer Engineering', 'Operating Systems', 'Algorithms', 'Computer Networks'],
  },
];

export const WORKBENCH_CLI_COMMANDS: CLICommandSpec[] = [
  {
    command: 'vouchproxy status --allowlist',
    project: 'VouchProxy v1.1.0',
    summary: 'Inspect allowlisted upstream hosts and in-memory key isolation status.',
    outputLines: [
      '$ vouchproxy status --allowlist',
      'listener       : 127.0.0.1:8787 (< 15 ms startup, 64 KB buffer cap)',
      'agent_token    : sk-vouch-dummy-01 (fake key injected into child env)',
      'allowlist      : [api.openai.com, api.anthropic.com]',
      'swap_overhead  : 0.039 ms in-memory rewrite | 500+ race-tested reqs',
      '(illustrative sample output)',
    ],
  },
  {
    command: 'semcache inspect --ast',
    project: 'SemCache',
    summary: 'Show how key reordering collapses to a single deterministic digest.',
    outputLines: [
      '$ semcache inspect --ast',
      'input_a keys   : [temperature, model, messages]',
      'input_b keys   : [messages, model, temperature]',
      'canonical_json : {"messages":[...],"model":"qwen2.5","temperature":0}',
      'cache_lookup   : HIT (< 1.5 ms sqlite_wal vs. 1-5 ms redis)',
      'test_suite     : 39 Cargo tests (33 unit, 5 soak, 1 load-backoff)',
      '(illustrative sample output)',
    ],
  },
  {
    command: 'sentinel-ai status',
    project: 'Sentinel-AI v1.0.1',
    summary: 'Read Apple Silicon memory probe method and SIGSTOP/SIGCONT pause guard.',
    outputLines: [
      '$ sentinel-ai status',
      'probe_method   : darwin host_statistics64 (ctypes, ~10 us vs. 9.8-14.5 ms shell)',
      'pause_signal   : SIGSTOP / SIGCONT (non-destructive pause & resume)',
      'test_suite     : 190 pytest tests (5.62 s)',
      'daemon         : launchd user agent (< 0.02% idle CPU)',
      '(illustrative sample output)',
    ],
  },
  {
    command: 'agentvault status --recent',
    project: 'AgentVault V4',
    summary: 'Summarize CAS + Zstandard snapshot guarantees.',
    outputLines: [
      '$ agentvault status --recent',
      'capture_target : < 1.0 ms atomic snapshot write (vs. 250 ms watcher debounce)',
      'storage        : content-addressed chunks + streaming Zstandard',
      'gc_policy      : generational reachability mark-and-sweep',
      '(illustrative sample output)',
    ],
  },
];
