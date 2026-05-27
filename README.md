
<!-- PROJECT SHIELDS -->

[![Contributors][contributors-shield]][contributors-url]
[![Stargazers][stars-shield]][stars-url]
[![License][license-shield]][license-url]

## Development
Follow our commit naming conventions here:
- [Commit conventions](docs/COMMIT_CONVENTIONS.md)

### Backend
```bash
cd backend
pnpm install
pnpm run dev
```

Create and seed the local MySQL database:

```bash
mysql -u root -p sabi_sabi_db < database/schema.sql
mysql -u root -p sabi_sabi_db < database/seed.sql/seed.sql
```

Seeded development accounts use the password `password123`.

- Admin: `admin@local.dev`
- User: `deasisdejel08@gmail.com`
- User: `rkaindoy@up.edu.ph`
- User: `student2@local.dev`

### Frontend
```bash
cd frontend
pnpm install
pnpm run dev
```

<!-- MARKDOWN LINKS -->
[contributors-shield]: https://img.shields.io/github/contributors/dejely/CMSC127-final-project.svg?style=flat-square&color=FACC15
[contributors-url]: https://github.com/dejely/CMSC127-final-project/graphs/contributors
[stars-shield]: https://img.shields.io/github/stars/dejely/CMSC127-final-project.svg?style=flat-square&color=FACC15
[stars-url]: https://github.com/dejely/CMSC127-final-project/stargazers
[license-shield]: https://img.shields.io/github/license/dejely/CMSC127-final-project.svg?style=flat-square&color=FACC15
[license-url]: https://github.com/dejely/CMSC127-final-project/blob/master/LICENSE.txt
