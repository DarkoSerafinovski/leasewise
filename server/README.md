# LeaseWise — server (NestJS)

Uputstvo za pokretanje, migracije, Swagger (`/api/docs`), demo naloge i ograničenja modela je u [glavnom README-u](../README.md). Pravila za izmene koda su u [`CLAUDE.md`](../CLAUDE.md).

```bash
npm run start:dev      # :3000 (potreban .env, šablon: .env.example)
npm run build
npx jest               # unit i integracioni testovi
npm run migration:run  # app ih pokreće i sama pri startu
npm run seed           # demo podaci (briše postojeće!)
```
