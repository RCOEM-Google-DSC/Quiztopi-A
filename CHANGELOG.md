# Changelog

Release notes are **generated automatically** for every version from the Conventional Commits merged into `main`
(see the repository's **Releases** page). The deploy workflow tags each release (`vX.Y.Z`) and publishes the same
version to GHCR and Docker Hub.

Version bumps: `fix:` → patch, `feat:` → minor, `feat!:` / `BREAKING CHANGE:` → major.

## Milestones

### v1.0.0 (judged release)
- Full quiz flow with Normal and Hard modes, server-side scoring and timers.
- Live global and per-quiz leaderboards.
- Quiz Builder, admin moderation, profiles with attempt history.
- Automated PR checks, semver releases, rolling deploy to 2 EC2 instances behind an ALB, and rollback.

### v0.1.0
- Project scaffold, design system and shared contracts.
