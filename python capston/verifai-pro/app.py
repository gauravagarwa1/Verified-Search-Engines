import os
import re
import secrets
import sqlite3

from flask import Flask, abort, flash, jsonify, redirect, render_template, request, session, url_for
from werkzeug.security import check_password_hash, generate_password_hash

from engine import search_documents, get_stats, get_categories, get_countries, FEATURED_SEARCHES
from auth_store import (
    create_user,
    get_user_by_email,
    get_user_by_id,
    get_user_activity,
    initialize_database,
    record_search,
    toggle_saved_source,
)

app = Flask(__name__)
app.config["DATABASE"] = os.path.join(app.instance_path, "verifai.sqlite3")
os.makedirs(app.instance_path, exist_ok=True)
initialize_database(app.config["DATABASE"])
secret_path = os.path.join(app.instance_path, "session_secret")
if os.environ.get("FLASK_SECRET_KEY"):
    app.secret_key = os.environ["FLASK_SECRET_KEY"]
else:
    if not os.path.exists(secret_path):
        with open(secret_path, "w", encoding="utf-8") as secret_file:
            secret_file.write(os.urandom(32).hex())
    with open(secret_path, "r", encoding="utf-8") as secret_file:
        app.secret_key = secret_file.read()
app.config["SESSION_COOKIE_HTTPONLY"] = True
app.config["SESSION_COOKIE_SAMESITE"] = "Lax"
app.config["SESSION_COOKIE_SECURE"] = os.environ.get("FLASK_COOKIE_SECURE", "").lower() in {"1", "true", "yes"}


@app.context_processor
def inject_csrf_token():
    if "_csrf_token" not in session:
        session["_csrf_token"] = secrets.token_urlsafe(32)
    return {"csrf_token": session["_csrf_token"]}


def require_csrf_token():
    submitted_token = request.headers.get("X-CSRF-Token") or request.form.get("csrf_token", "")
    if not secrets.compare_digest(session.get("_csrf_token", ""), submitted_token):
        abort(400)


def authenticated_user():
    user_id = session.get("user_id")
    return get_user_by_id(app.config["DATABASE"], user_id) if user_id else None


@app.route("/login", methods=["GET", "POST"])
def login():
    if authenticated_user():
        return redirect(url_for("home"))
    if request.method == "POST":
        require_csrf_token()
        email = request.form.get("email", "").strip().lower()
        password = request.form.get("password", "")
        user = get_user_by_email(app.config["DATABASE"], email)
        if user and check_password_hash(user["password_hash"], password):
            session.clear()
            session["user_id"] = user["id"]
            return redirect(url_for("home"))
        flash("Email or password is incorrect.", "error")
    return render_template("auth.html", mode="login")


@app.route("/register", methods=["GET", "POST"])
def register():
    if authenticated_user():
        return redirect(url_for("home"))
    if request.method == "POST":
        require_csrf_token()
        name = request.form.get("name", "").strip()
        email = request.form.get("email", "").strip().lower()
        password = request.form.get("password", "")
        if not name or len(name) > 80:
            flash("Enter a name no longer than 80 characters.", "error")
        elif len(email) > 254 or not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email):
            flash("Enter a valid email address.", "error")
        elif len(password) < 8:
            flash("Choose a password with at least 8 characters.", "error")
        else:
            try:
                user_id = create_user(
                    app.config["DATABASE"], name, email, generate_password_hash(password)
                )
            except sqlite3.IntegrityError:
                flash("An account with that email already exists. Please log in.", "error")
            else:
                session.clear()
                session["user_id"] = user_id
                return redirect(url_for("home"))
    return render_template("auth.html", mode="register")


@app.route("/logout", methods=["POST"])
def logout():
    require_csrf_token()
    session.clear()
    return redirect(url_for("login"))


@app.route("/")
def home():
    user = authenticated_user()
    if not user:
        return redirect(url_for("login"))
    return render_template(
        "index.html",
        stats=get_stats(),
        categories=get_categories(),
        countries=get_countries(),
        featured=FEATURED_SEARCHES,
        user=user,
    )

@app.route("/api/search")
def api_search():
    if not authenticated_user():
        return jsonify({"error": "Authentication required."}), 401
    query = request.args.get("q", "").strip()
    category = request.args.get("category", "All")
    country = request.args.get("country", "All")
    sort = request.args.get("sort", "relevance")
    query = query[:160]
    results = search_documents(query, category=category, country=country, sort=sort)
    return jsonify({
        "query": query,
        "count": len(results),
        "results": results,
        "categories": get_categories(),
        "countries": get_countries()
    })


@app.route("/api/activity", methods=["GET", "POST"])
def api_activity():
    user = authenticated_user()
    if not user:
        return jsonify({"error": "Authentication required."}), 401
    database = app.config["DATABASE"]
    if request.method == "POST":
        require_csrf_token()
        payload = request.get_json(silent=True) or {}
        action = payload.get("action")
        if action == "toggle_saved":
            source_id = payload.get("source_id", "")
            source = next((item for item in search_documents("") if item["id"] == source_id), None)
            if source is None:
                return jsonify({"error": "Unknown source."}), 400
            toggle_saved_source(database, user["id"], source_id)
        elif action == "record_search":
            query = str(payload.get("query", "")).strip()[:160]
            if query:
                record_search(database, user["id"], query)
        else:
            return jsonify({"error": "Unsupported activity action."}), 400
    activity = get_user_activity(database, user["id"])
    all_sources = {item["id"]: item for item in search_documents("")}
    return jsonify({
        "saved": [all_sources[source_id] for source_id in activity["saved"] if source_id in all_sources],
        "history": activity["history"],
    })


if __name__ == "__main__":
    app.run(debug=True)
