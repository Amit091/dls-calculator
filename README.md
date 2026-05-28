# DLS Calculator

ICC Duckworth–Lewis–Stern target calculator for rain-affected cricket matches, built with React and TypeScript.

## Features

- **DLS Standard Edition** resource model — ICC-compliant, G₅₀ = 245
- Supports T20, ODI, and custom over formats
- Rain interruptions for both innings (multiple stoppages)
- Live par tracking — enter Team 2's current score and overs to see whether they are ahead or behind par in real time
- Over-by-over par score table with powerplay / middle / death over phase filters
- Full resource percentage breakdown (R₁, R₂, R₂/R₁)
- Responsive two-column layout — inputs left, results right, sticky on desktop

## Stack

| Layer | Library |
|-------|---------|
| UI framework | React 19 + TypeScript |
| Component library | Ant Design 6 |
| Styling | Tailwind CSS 4 |
| Build tool | Vite 8 |

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

## Build

```bash
npm run build
npm run preview
```

## How the DLS Method Works

The DLS method calculates a fair target for the team batting second when overs are lost to rain. Each team is assigned a **resource percentage** based on overs remaining and wickets in hand, using the ICC's exponential decay model:

```
Z(u, w) = Z₀(w) × (1 − e^(−b(w) × u))
```

- `u` — overs remaining
- `w` — wickets lost
- `Z₀`, `b` — ICC-fitted parameters per wicket level

The revised target is then:

- **R₂ ≤ R₁** (Team 2 has fewer resources): `Target = Team1Score × (R₂ / R₁) + 1`
- **R₂ > R₁** (Team 2 has more resources): `Target = Team1Score + G₅₀ × (R₂ − R₁) / 100 + 1`

> For official match use, consult ICC-licensed software (ESP DLS).

## Author

[Amit Dhoju](http://www.amitdhoju.com.np)
