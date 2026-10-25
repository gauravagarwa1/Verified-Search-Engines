# VerifAI — Government Source Search

A student-friendly Flask + HTML/CSS/JavaScript project that searches a curated directory of Indian and international government portals.

## Features
- Search curated government and public institution portals.
- Update matching results as you type, with quick searches scoped to their matching category.
- Filter by country and category.
- Sort by relevance, title, or country.
- Direct links to the official website homepages.
- Result cards show publisher, domain, country, category, and directory badge.
- Saved sources and recent searches attached to the signed-in account.
- Email/password accounts with account-specific saved sources and recent search history.
- Responsive dashboard UI.

## Run on Windows
1. Install Python 3.10+.
2. Open a terminal in this folder.
3. Run `python -m pip install -r requirements.txt`
4. Run `python app.py`
5. Open `http://127.0.0.1:5000` and create an account.

## Accounts and stored activity
Accounts, password hashes, saved sources, and the latest 12 searches are stored in `instance/verifai.sqlite3`. Passwords are hashed and are never stored as plain text. The `instance/` directory is local application data and is excluded from Git. Set `FLASK_SECRET_KEY` to a long random value and enable `FLASK_COOKIE_SECURE=true` when serving the app over HTTPS in production.

## Important project limitation
This is a curated directory, not a live web crawler or full search engine. A search only finds entries in `data.py`; it does not search every page inside those websites. Links point to the official portal homepage or its official entry page. The directory is for educational demonstration and should be checked before production use. The “Curated official portal” badge means the source was manually added to the directory; it does not certify the truth of every claim on the site.

## Add a source
Add another dictionary item to `DOCUMENTS` in `data.py` with `title`, `description`, `url`, `domain`, `country`, `category`, `publisher`, `type`, and `keywords`.
