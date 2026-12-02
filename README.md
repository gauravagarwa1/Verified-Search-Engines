# VerifAI — Curated Official-Source Search Portal

![Python](https://img.shields.io/badge/Python-3.10%2B-3776AB?logo=python&logoColor=white)
![Flask](https://img.shields.io/badge/Flask-3.x-000000?logo=flask)
![SQLite](https://img.shields.io/badge/Database-SQLite-003B57?logo=sqlite&logoColor=white)

VerifAI is a Flask web application for discovering a curated directory of government and public-institution portals. It provides a searchable catalogue with country and category filters, account-based saved sources, and recent-search history.

> **Scope:** VerifAI is a curated portal directory, not a live web crawler, general-purpose search engine, or an automated fact-checker. Search results come from the entries maintained in `data.py`.

## Features

- Search a curated list of government and public-institution portals.
- Filter results by **country** and **category**.
- Sort results by relevance, title, or country.
- Relevance scoring uses matching terms in titles, descriptions, publishers, categories, countries, domains, and keywords, with additional title/domain weighting.
- Featured searches for common topics such as Aadhaar, scholarships, datasets, weather, legislation, and space research.
- Email/password registration and login.
- Save or remove sources from a signed-in account.
- Store recent searches for each account.
- Responsive HTML/CSS/JavaScript interface.
- Passwords are stored as Werkzeug password hashes rather than plain text; state-changing form/API actions use CSRF tokens.

## Technology

| Layer | Implementation |
| --- | --- |
| Backend | Python, Flask |
| Search logic | Python matching and relevance scoring |
| Frontend | HTML templates, CSS, browser JavaScript |
| Persistence | SQLite |
| Authentication | Flask sessions and Werkzeug password hashing |

## Application flow

```mermaid
flowchart TD
    A[Browser UI] --> B[Flask routes]
    B --> C[Search engine]
    C --> D[data.py curated portal catalogue]
    B --> E[Account and activity store]
    E --> F[(SQLite database)]
    C --> B
    B --> A
```

## Run locally

**Requirements:** Python 3.10 or newer and pip.

The Flask application is inside `python capston/verifai-pro/` (the directory name contains a space).

### Windows PowerShell

```powershell
cd "python capston/verifai-pro"
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python app.py
```

### macOS / Linux

```bash
cd "python capston/verifai-pro"
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python app.py
```

Open **http://127.0.0.1:5000** and register an account.

## Configuration and data

- The dependency list is in `python capston/verifai-pro/requirements.txt`.
- The app stores account data, saved sources, and search history in `instance/verifai.sqlite3`.
- The local session secret is generated in `instance/session_secret` when `FLASK_SECRET_KEY` is not supplied.
- For a hosted environment, set a long random `FLASK_SECRET_KEY` and set `FLASK_COOKIE_SECURE=true` when HTTPS is enabled.
- Do not commit production secrets or real user data.

## Project structure

```text
python capston/verifai-pro/
├── app.py                 # Flask routes, sessions, and API endpoints
├── auth_store.py          # SQLite account and user-activity persistence
├── data.py                # Curated portal records
├── engine.py              # Search, ranking, filters, and domain classification
├── requirements.txt
├── static/
│   ├── auth.css
│   ├── script.js
│   └── style.css
└── templates/
    ├── auth.html
    └── index.html
```

## How the catalogue works

Each record in `data.py` contains fields such as title, description, URL, domain, country, category, publisher, type, and keywords. `engine.py` tokenizes the query, scores matching catalogue fields, applies the selected filters, and sorts the results.

The “Curated official portal” label is based on a manually maintained directory and a domain allow-list/suffix check. It is **not** proof that every page or every claim on a linked website is correct. Users should verify important information directly with the relevant institution.

## Browser screenshots

These Chromium captures were produced from the Flask app and its actual templates. The search screens use a temporary CI account and the repository's curated source catalogue.

**Login**

![VerifAI login](docs/screenshots/01-verifai-login.png)

**Source search workspace**

![VerifAI source search workspace](docs/screenshots/02-verifai-source-search.png)

**Search results**

![VerifAI search results](docs/screenshots/03-verifai-search-results.png)

## Limitations

- Search covers only the entries in `data.py`; it does not crawl or index all pages on each portal.
- Saved sources and history are account-specific, but the project is an educational application rather than a production identity platform.
- Portal links and domain classification should be reviewed periodically.
- Use secure production configuration, a production WSGI server, HTTPS, and appropriate operational controls before public deployment.

## Repository

[Browse the VerifAI application source](https://github.com/gauravagarwa1/Verified-Search-Engines/tree/main/python%20capston/verifai-pro)
