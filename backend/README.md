# Backend — Bolsa de prácticas

Express + Prisma + PostgreSQL, con la estructura del README del EE2.

## Levantarlo (la primera vez y después de cada `git pull`)

Necesitas Docker prendido. En la carpeta `backend/`:

```bash
docker compose up -d          # PostgreSQL en el puerto 5434
copy .env.example .env        # solo la primera vez (en Mac/Linux: cp)
npm install
npx prisma migrate dev        # crea o actualiza las tablas con las migraciones del repo
npx prisma generate           # crea el cliente de Prisma en src/generated (Prisma 7 no lo hace solo)
npx prisma db seed            # datos de prueba
npm run dev                   # http://localhost:3000
```

Para borrar todo y empezar de cero: `npx prisma migrate reset`.

## Estructura

```
backend/
├── docker-compose.yml     PostgreSQL local
├── prisma.config.js       ubicación del schema, la URL de la base y el seed
├── prisma/
│   ├── schema.prisma      TODOS los modelos (única fuente de verdad de la base)
│   ├── migrations/        se suben al repo
│   └── seed.js            datos de prueba del mockup
├── src/
│   ├── index.js           rutas: un bloque por historia
│   ├── prisma.js          cliente de Prisma (uno solo para todos)
│   └── services/          consultas a la base: un archivo por historia
└── tests/                 archivos .http (extensión REST Client)
```

## Cómo agregar tu parte

1. **Rutas** en tu bloque de `src/index.js` (`// ===== HU-x =====`). Ahí solo se valida y se responde.
2. **Consultas a la base** en `src/services/<tu-historia>.service.js`, importando `prisma` desde `../prisma.js`.
3. **Pruebas** en `tests/hux.http`.
4. **Datos de prueba** de tu historia al final de `prisma/seed.js`.

Errores con el formato `{ "message": "..." }`: `400` datos inválidos, `404` no encontrado, `409` conflicto.

## Si cambias el `schema.prisma`

1. Solo cambia **tu** modelo. Para tocar el de otra historia, avisa primero.
2. Avisa en el grupo **antes** de crear la migración, para que no haya dos a la vez.
3. `npx prisma migrate dev --name <que-cambiaste>` (por ejemplo `--name agrega-telefono-estudiante`).
4. Sube el `schema.prisma` **y** la carpeta nueva de `prisma/migrations/`.
5. Los demás hacen `git pull`, `npx prisma migrate dev` y `npx prisma generate`.

## Qué NO se sube

`.env`, `node_modules/` y `src/generated/` (ya están en `.gitignore`).
