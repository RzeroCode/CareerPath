# CareerPath
CareerPath helps university students in Turkey see where a degree leads: graduate outcomes, companies hiring now and the skills employers ask for, each with its source. Django + PostgreSQL serve the API and the screen, a React app in `frontend/`.

![Results for Computer Engineering with the skills Python and SQL: graduate outcomes (employment rate, months to first job, working in their own field) and companies hiring now, each with its source, date and sample size](docs/screenshots/results.png)

| Search ignores Turkish letters: "ornek" finds "Örnek" | Skills that postings for a program ask for more often than others, with the ones you have marked |
|---|---|
| ![University search for "ornek" listing two universities with their English and Turkish names](docs/screenshots/search.png) | ![Skills employers ask for: Machine learning, Kubernetes and Java at 2.73 times as often as in all postings; Python and SQL marked "You have this"](docs/screenshots/skills.png) |
| **Every university, program, company and skill has its own page** | **Turkish and English, on any screen size** |
| ![University page with its city, type, programs and source](docs/screenshots/detail.png) | <img src="docs/screenshots/mobile-tr.png" width="260" alt="The Turkish screen on a phone: Mezunların durumu (graduate outcomes) showing %84,2 and 4,1 ay"> |

*The screenshots use a made-up demo dataset: the universities, companies and numbers are fictional.*

## Data
The repository contains the application code. Newly collected data and the tools that collect it are not published.

Sources: [YÖK Atlas](https://yokatlas.yok.gov.tr), [TÜİK](https://www.tuik.gov.tr), [ISCED-F 2013](https://uis.unesco.org/en/topic/international-standard-classification-education-isced) and the [O\*NET database](https://www.onetcenter.org/database.html).

- Graduate outcome figures: TÜİK (Türkiye İstatistik Kurumu), *Yükseköğretim İstihdam Göstergeleri*.
- This project includes information from the [O\*NET 31.0 Database](https://www.onetcenter.org/database.html) by the U.S. Department of Labor, Employment and Training Administration (USDOL/ETA). Used under the [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) license. O\*NET® is a trademark of USDOL/ETA. CareerPath has modified all or some of this information. USDOL/ETA has not approved, endorsed, or tested these modifications.

**Loading data:** any collector can fill the database by writing one JSON file and running `python manage.py load_dataset <file>`. The format is described at the top of [careers/management/commands/load_dataset.py](careers/management/commands/load_dataset.py), with a made-up example in [tests/fixtures/dataset_example.json](tests/fixtures/dataset_example.json). Rows that fail a check are listed with the reason and left out; the rest are saved, and running the same file again changes nothing. After loading postings, run `python manage.py link_programs` to link each posting to the degree programs its description asks for. It uses each program's names, aliases and degree terms, which you can edit in the admin.

**API:** with the server running, the interactive API docs are at <http://localhost:8000/api/docs>. `POST /api/v1/recommendations` takes any mix of `university`, `program_type`, `field`, `company` (ids) and `skills` (a list of ids). It returns graduate outcomes, companies hiring now, distinctive skills, programs asked for and universities, each with its sources, date and sample size. To find those ids, use `GET /api/v1/search?q=<2+ letters>&type=<university|program_type|field|company|skill>` (type optional). It matches English and Turkish names, ignoring case and Turkish letters ("bogazici" finds Boğaziçi), and tolerates a typo from 4 letters up. `GET /api/v1/universities/{id}`, `/program-types/{id}`, `/companies/{id}` and `/skills/{id}` describe one record (names, links to related records, and its source); the numbers come from `/recommendations` with the same id. Search needs the PostgreSQL `unaccent` and `pg_trgm` extensions; migrations create them, so the database user needs the CREATE privilege on the database. POST requests need a CSRF token from `GET /api/v1/csrf` in the `X-CSRFToken` header. The limit is 60 requests a minute per address. **Behind a reverse proxy, set `NINJA_NUM_PROXIES`** to the number of proxies. Otherwise every visitor shares the proxy's address and one limit.

## Run with Docker
For local development; needs only Docker with Compose. The database is a separate one inside Docker, so it starts empty.

1. Copy `.env.example` to `.env` and set `SECRET_KEY` (any long random string; avoid `$`) and `DB_PASSWORD` (pick one; avoid `$`).
2. Start the app, then open http://localhost:8000 (API docs at http://localhost:8000/api/docs). With `--watch`, code changes are copied into the running container, and a change in `frontend/` rebuilds the image:
   ```
   docker compose up --build --watch
   ```
3. In a second terminal, as needed:
   ```
   docker compose exec web python manage.py createsuperuser   # login for /admin/
   docker compose exec web pytest
   ```

`docker compose down` stops the app and keeps the data; `docker compose down -v` deletes it. `DB_PASSWORD` only takes effect when the database is first created.

## Installation without Docker
Needs Python 3.12, Node.js 26 and PostgreSQL (any recent version).

1. Create a virtual environment and install the pinned dependencies:
   ```
   python -m venv .venv
   .venv\Scripts\activate        # Windows; on macOS/Linux: source .venv/bin/activate
   pip install -r requirements.txt
   ```
2. Copy `.env.example` to `.env`. Generate a `SECRET_KEY` with the command in that file and set `DB_PASSWORD` to your PostgreSQL password. `.env` is ignored by git; never commit it.
3. Create the database. PostgreSQL's `bin` folder must be on your PATH (the Windows installer doesn't add it). These commands assume a `postgres` superuser with a password, as the Windows installer creates. On Linux (apt), first give it one with `sudo -u postgres psql -c "ALTER USER postgres PASSWORD 'yourpw'"`. On macOS (Homebrew), drop `-U postgres` and set `DB_USER` in `.env` to your login name:
   ```
   createdb -h localhost -U postgres careerpathdb
   ```
4. Build the screen:
   ```
   cd frontend
   npm ci
   npm run build
   cd ..
   ```
5. Create Django's own tables and start the server, then open http://localhost:8000:
   ```
   python manage.py migrate
   python manage.py runserver
   ```

## Development
```
pip install -r requirements-dev.txt
ruff check .
pytest
cd frontend
npm run lint
npm test
```
**End-to-end tests** (Playwright, with axe accessibility checks) run against the whole app on a database holding only the made-up example dataset. With PostgreSQL running and `.env` filled in, on a separate database so your data stays untouched:
```
createdb -h localhost -U postgres careerpath_e2e
$env:DB_NAME = "careerpath_e2e"   # Windows PowerShell; macOS/Linux: export DB_NAME=careerpath_e2e
python manage.py migrate
python manage.py load_dataset tests/fixtures/dataset_example.json
npm --prefix frontend run build
python manage.py collectstatic --noinput
python manage.py runserver 127.0.0.1:8001
```
Then, in a second terminal: `cd frontend`, `npx playwright install chromium` (once), `npx playwright test`. CI does the same in its `e2e` job.

After changing the API, regenerate the schema the screen's types come from (a test fails until you do):
```
python manage.py export_openapi_schema --api careers.api.api --output frontend/openapi.json --indent 2 --sorted
cd frontend
npm run api
```

For work on the screen, keep Django running and start `npm run dev` in `frontend/`: http://localhost:5173 reloads on every change and passes `/api` to Django on port 8000.
`pytest` needs the PostgreSQL server from step 3 running. CI (`.github/workflows/ci.yml`) runs these checks, builds the screen, and runs `manage.py check --deploy` and `makemigrations --check` against a Postgres service on every push. It also builds and starts the Docker setup, loads the API docs and the screen, and runs `pytest` inside it.
