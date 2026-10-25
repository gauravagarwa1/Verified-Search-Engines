import re
from urllib.parse import urlparse
from data import DOCUMENTS

FEATURED_SEARCHES = [
    {"label":"Aadhaar services","query":"Aadhaar","category":"Identity & Citizen Services"},
    {"label":"Government scholarships","query":"scholarship","category":"Education & Research"},
    {"label":"Official datasets","query":"data statistics","category":"Data & Statistics"},
    {"label":"Weather alerts","query":"weather forecast","category":"Weather & Environment"},
    {"label":"Laws & legislation","query":"law legislation","category":"Law & Justice"},
    {"label":"Space research","query":"space science","category":"Science & Technology"},
]

def tokens(text):
    return [x.lower() for x in re.findall(r"[a-zA-Z0-9]+", text or "") if len(x) > 1]

def official_status(doc):
    # A curated-directory badge means the entry was manually added as an official portal.
    # It is not an automated guarantee about every page or every claim.
    host = (urlparse(doc["url"]).hostname or "").lower()
    known_official_suffixes = (".gov.in", ".nic.in", ".gov", ".gov.uk", ".gov.au", ".govt.nz", ".gov.sg", ".gov.br", ".gov.za", ".gc.ca")
    exact_domains = {"canada.ca", "australia.gov.au", "usa.gov", "gov.uk", "gov.sg", "govt.nz",
                     "nasa.gov", "cdc.gov", "irs.gov", "data.gov", "who.int", "un.org",
                     "european-union.europa.eu", "bundesregierung.de", "service-public.fr",
                     "statcan.gc.ca", "metoffice.gov.uk", "bom.gov.au", "japan.go.jp"}
    is_official = host.endswith(known_official_suffixes) or host in exact_domains or host.endswith(".gov.in")
    return {"is_official": bool(is_official), "status": "Curated official portal" if is_official else "Directory entry"}

def search_documents(query, category="All", country="All", sort="relevance"):
    query_tokens = tokens(query)
    scored = []
    for doc in DOCUMENTS:
        if category != "All" and doc["category"] != category:
            continue
        if country != "All" and doc["country"] != country:
            continue
        haystack = " ".join([doc["title"], doc["description"], doc["category"],
                             doc["publisher"], doc["country"], doc.get("keywords",""), doc["domain"]]).lower()
        if query_tokens:
            matches = sum(1 for word in query_tokens if word in haystack)
            if matches == 0:
                continue
            title_lower = doc["title"].lower()
            exact_bonus = sum(3 for word in query_tokens if word in title_lower)
            domain_bonus = sum(2 for word in query_tokens if word in doc["domain"].lower())
            score = matches * 10 + exact_bonus + domain_bonus
        else:
            score = 0
        status = official_status(doc)
        scored.append({**doc, **status, "score": score})
    if sort == "title":
        scored.sort(key=lambda d: d["title"].lower())
    elif sort == "country":
        scored.sort(key=lambda d: (d["country"], d["title"]))
    else:
        scored.sort(key=lambda d: (-d["score"], d["country"] != "India", d["title"]))
    return scored

def get_stats():
    return {
        "sources": len(DOCUMENTS),
        "countries": len(set(d["country"] for d in DOCUMENTS)),
        "categories": len(set(d["category"] for d in DOCUMENTS)),
        "india_sources": sum(1 for d in DOCUMENTS if d["country"] == "India")
    }

def get_categories():
    return ["All"] + sorted(set(d["category"] for d in DOCUMENTS))

def get_countries():
    return ["All"] + sorted(set(d["country"] for d in DOCUMENTS))
