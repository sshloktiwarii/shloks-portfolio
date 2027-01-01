# Shlok Tiwari Portfolio — V2 ("The Membrane")

Static Next.js 15 (`output: 'export'`) portfolio variant framing Shlok Sachindra Tiwari's 8 systems around trust and optical boundaries (`n1=1.48`, `n2=1.45`, `θc = 78.4°`).

## Commands

```bash
npm install
npm run dev        # local dev server
npm run lint       # ESLint 9 flat config (core-web-vitals + typescript)
npm run typecheck  # strict tsc --noEmit
npm test           # Vitest unit tests (AST, validation, Snell/TIR, trace ratios)
npm run build      # static export to ./out
```

## Optional Real Evidence Slots

- Drop raw `go test -race`, `cargo test`, `pytest`, or `swift test` logs into `public/proof/<slug>.txt`.
- Add a real 8–12 s macOS clip for VerciLumn at `public/media/vercilumn.mp4`.
- Set `NEXT_PUBLIC_CLARITY_ID` only if you want DNT-respecting analytics enabled.
