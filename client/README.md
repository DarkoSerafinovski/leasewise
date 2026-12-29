# LeaseWise — client (Next.js 16)

Uputstvo za pokretanje je u [glavnom README-u](../README.md). Next 16 ima breaking izmene, pa pre izmena pročitaj [`AGENTS.md`](AGENTS.md) (npr. `proxy.ts` umesto `middleware.ts`). Pravila (TanStack Query, sesija u httpOnly cookie-ju) su u [`CLAUDE.md`](../CLAUDE.md).

```bash
npm run dev            # :3001 (NEXT_PUBLIC_API_URL, podrazumevano http://localhost:3000)
npx eslint && npx tsc --noEmit && npx next build
```
