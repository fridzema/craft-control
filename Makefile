.PHONY: install test init mine scan quality learning report
install:
	bun install
test:
	bun test
init:
	bun run scripts/init.ts
mine:
	bun run tools/mine-history.ts
scan:
	bun run tools/scan-repos.ts
quality:
	bun run tools/mine-quality.ts
learning:
	bun run tools/mine-learning.ts
report: mine scan quality learning
	@echo "reports refreshed in analysis/"
