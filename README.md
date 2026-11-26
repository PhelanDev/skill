# Antigravity Skills Collection (Web Suite Prioritized)

Full collection of **447** Antigravity skills plus shared `.shared` DNA references, structured with `<skill-name>/SKILL.md` at the repository root and prioritizing the **125 Web Development skills**.

## Priority Web Skills Suite

See the full Web catalog with descriptions in [WEB-SKILLS.md](./WEB-SKILLS.md).

- **Frontend, React, Next.js & TypeScript (40)**: `agent-coding-standards`, `agent-frontend-patterns`, `core-components`, `frontend-design`, `frontend-developer`, `frontend-development`, `frontend-dev-guidelines`, `frontend-mobile-development-component-scaffold`, `frontend-mobile-security-xss-scan`, `frontend-security-coder`, `frontend-trends-2026`, `full-stack-orchestration-full-stack-feature`, `full-stack-scaffold`, `generative_ui`, `i18n-localization`, `javascript-mastery`, `javascript-pro`, `javascript-testing-patterns`, `javascript-typescript-typescript-scaffold`, `mcp-app-development`, `modern-javascript-patterns`, `modern-web-architect`, `modern-web-guidance`, `modern-web-performance`, `monorepo-architect`, `monorepo-management`, `nextjs-app-router-patterns`, `nextjs-best-practices`, `nextjs-react-expert`, `nextjs-supabase-auth`, `react-best-practices`, `react-modernization`, `react-patterns`, `react-state-management`, `react-ui-patterns`, `senior-fullstack`, `turborepo-caching`, `typescript-advanced-types`, `typescript-expert`, `typescript-pro`
- **UI/UX, Styling, Motion & 3D (29)**: `3d-web-experience`, `antigravity-animation`, `canvas-design`, `gsap-core`, `gsap-frameworks`, `gsap-performance`, `gsap-plugins`, `gsap-react`, `gsap-scrolltrigger`, `gsap-timeline`, `gsap-utils`, `hallmark`, `remotion`, `remotion-best-practices`, `scroll-experience`, `shader`, `tailwind-design-system`, `tailwind-patterns`, `theme-factory`, `threejs`, `ui-styling`, `ui-ux-designer`, `ui-ux-pro-max`, `ui-ux-pro-max-skill`, `ui-visual-validator`, `understand-dashboard`, `understand-figma`, `web-artifacts-builder`, `web-design-guidelines`
- **Backend, API, Auth, Database & Deploy (39)**: `agent-backend-patterns`, `api-design-principles`, `api-documentation-generator`, `api-documenter`, `api-fuzzing-bug-bounty`, `api-patterns`, `api-security-best-practices`, `api-testing-observability-api-mock`, `auth-implementation-patterns`, `backend-architect`, `backend-development`, `backend-development-feature-development`, `backend-dev-guidelines`, `backend-security-coder`, `better-auth`, `bun-development`, `clerk-auth`, `fastapi-pro`, `fastapi-templates`, `file-uploads`, `firebase`, `gcp-cloud-run`, `graphql`, `graphql-architect`, `neon-postgres`, `nestjs-expert`, `nodejs-backend-patterns`, `nodejs-best-practices`, `openapi-spec-generation`, `payment-integration`, `paypal-integration`, `postgres-best-practices`, `postgresql`, `prisma-expert`, `stripe-integration`, `tavily-web`, `vercel-deploy`, `vercel-deployment`, `web-frameworks`
- **Browser, DevTools & Web Testing (17)**: `a11y-debugging`, `agent-browser`, `chrome-devtools`, `chrome-extensions`, `cookie-debugging`, `debug-optimize-lcp`, `e2e-testing-patterns`, `memory-leak-debugging`, `optimize-web`, `playwright-skill`, `puppeteer-mcp`, `testing-automation-mcp`, `troubleshooting`, `wcag-audit-patterns`, `webapp-testing`, `web-performance-optimization`, `web-testing`

## Quick Install

### Install all skills into Antigravity

```bash
git clone https://github.com/PhelanDev/skill.git ~/.gemini/config/skills
```

### Install only selected Web skills via sparse-checkout

```bash
git clone --filter=blob:none --sparse https://github.com/PhelanDev/skill.git ~/.gemini/config/skills
cd ~/.gemini/config/skills
git sparse-checkout set .shared 3d-web-experience a11y-debugging agent-backend-patterns agent-browser agent-coding-standards agent-frontend-patterns antigravity-animation api-design-principles api-documentation-generator api-documenter api-fuzzing-bug-bounty api-patterns
```

## Repository Summary

| Source / Group | Count |
| --- | --- |
| Priority Web Skills | 125 |
| Other Domain, AI, Mobile, Systems, Built-in & Plugin Skills | 322 |
| **Total Unique Skills** | **447** |

Source breakdown on origin machine:
- Core `.gemini/config/skills`: 366
- Built-in `.gemini/antigravity/builtin/skills`: 16
- Plugin skills `.gemini/config/plugins/*/skills`: 65
