# Activate Together

Personal two-player read-only score and badge comparison. GitHub Pages frontend uses the same configured Activate Scores proxy as the existing Activate tracker, and does not ship any scores, private backups or credentials. Player progress reloads from the browser cache by default. The first uncached venue visit fetches data once; Sync manually refreshes data. There is no background polling. Failed sources retain their last-good records and an explicit stale status. Competitive scores are separate from cooperative completion. No scores are entered or written back.

Player-requested simplification: full avatar scorecards stay visible; Play next lists verified gaps in lowest-level-first order, without a random picker.
