"""
Smart Grocery List & Inventory Manager
Backend: Flask + SQLite + JWT Authentication
Run: python app.py
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3, os, hashlib, hmac, base64, json, datetime, time
from contextlib import contextmanager

app = Flask(__name__)

CORS(app,
     resources={r"/api/*": {"origins": "*"}},
     allow_headers=["Content-Type", "Authorization"],
     methods=["GET","POST","PUT","PATCH","DELETE","OPTIONS"],
     supports_credentials=False)

@app.after_request
def after_request(response):
    response.headers["Access-Control-Allow-Origin"]  = "*"
    response.headers["Access-Control-Allow-Headers"] = "Content-Type, Authorization"
    response.headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, PATCH, DELETE, OPTIONS"
    return response

SECRET_KEY = "smart_grocery_secret_2024_xyz"
DB_PATH    = os.path.join(os.path.dirname(os.path.abspath(__file__)), "smartgrocery.db")


# ─────────────────────────────────────────────────────────────────
# DATABASE
# ─────────────────────────────────────────────────────────────────

@contextmanager
def get_db():
    conn = sqlite3.connect(DB_PATH, check_same_thread=False, timeout=10)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL")
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def init_db():
    with get_db() as conn:
        conn.executescript("""
            CREATE TABLE IF NOT EXISTS users (
                id         INTEGER PRIMARY KEY AUTOINCREMENT,
                name       TEXT    NOT NULL,
                email      TEXT    UNIQUE NOT NULL,
                password   TEXT    NOT NULL,
                created_at TEXT    DEFAULT (datetime('now'))
            );
            CREATE TABLE IF NOT EXISTS grocery_items (
                id          INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id     INTEGER NOT NULL,
                name        TEXT    NOT NULL,
                category    TEXT    DEFAULT 'General',
                quantity    REAL    DEFAULT 0,
                unit        TEXT    DEFAULT 'pcs',
                min_stock   REAL    DEFAULT 1,
                expiry_date TEXT,
                price       REAL    DEFAULT 0,
                notes       TEXT    DEFAULT '',
                created_at  TEXT    DEFAULT (datetime('now')),
                updated_at  TEXT    DEFAULT (datetime('now')),
                FOREIGN KEY(user_id) REFERENCES users(id)
            );
            CREATE TABLE IF NOT EXISTS shopping_list (
                id          INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id     INTEGER NOT NULL,
                item_id     INTEGER,
                custom_name TEXT,
                quantity    REAL    DEFAULT 1,
                unit        TEXT    DEFAULT 'pcs',
                checked     INTEGER DEFAULT 0,
                source      TEXT    DEFAULT 'manual',
                created_at  TEXT    DEFAULT (datetime('now')),
                FOREIGN KEY(user_id) REFERENCES users(id),
                FOREIGN KEY(item_id) REFERENCES grocery_items(id)
            );
        """)
    print("✅  Database ready:", DB_PATH)


# ─────────────────────────────────────────────────────────────────
# JWT
# ─────────────────────────────────────────────────────────────────

def _b64enc(data):
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode()

def _b64dec(s):
    return base64.urlsafe_b64decode(s + "=" * (4 - len(s) % 4))

def make_token(user_id, email):
    h = _b64enc(json.dumps({"alg":"HS256","typ":"JWT"}).encode())
    p = _b64enc(json.dumps({"sub":user_id,"email":email,"exp":int(time.time())+86400*7}).encode())
    s = _b64enc(hmac.new(SECRET_KEY.encode(), f"{h}.{p}".encode(), hashlib.sha256).digest())
    return f"{h}.{p}.{s}"

def verify_token(token):
    try:
        h, p, s = token.split(".")
        exp = _b64enc(hmac.new(SECRET_KEY.encode(), f"{h}.{p}".encode(), hashlib.sha256).digest())
        if not hmac.compare_digest(s, exp): return None
        data = json.loads(_b64dec(p))
        if data.get("exp", 0) < time.time(): return None
        return data
    except: return None

def get_current_user():
    auth = request.headers.get("Authorization", "")
    if not auth.startswith("Bearer "): return None
    return verify_token(auth[7:])

def require_auth(f):
    from functools import wraps
    @wraps(f)
    def decorated(*args, **kwargs):
        user = get_current_user()
        if not user:
            return jsonify({"error": "Unauthorized – please log in"}), 401
        return f(user, *args, **kwargs)
    return decorated

def hash_pw(pw):
    return hashlib.sha256((pw + SECRET_KEY).encode()).hexdigest()

def jdata():
    return request.get_json(force=True, silent=True) or {}


# ─────────────────────────────────────────────────────────────────
# PREFLIGHT
# ─────────────────────────────────────────────────────────────────

@app.route("/api/<path:path>", methods=["OPTIONS"])
def options_handler(path):
    return jsonify({}), 200


# ─────────────────────────────────────────────────────────────────
# AUTH
# ─────────────────────────────────────────────────────────────────

@app.route("/api/auth/register", methods=["POST"])
def register():
    d = jdata()
    name, email, pw = d.get("name","").strip(), d.get("email","").lower().strip(), d.get("password","")
    if not name or not email or not pw:
        return jsonify({"error": "Name, email and password are required"}), 400
    if len(pw) < 6:
        return jsonify({"error": "Password must be at least 6 characters"}), 400
    try:
        with get_db() as conn:
            conn.execute("INSERT INTO users (name,email,password) VALUES (?,?,?)", (name, email, hash_pw(pw)))
            user = conn.execute("SELECT * FROM users WHERE email=?", (email,)).fetchone()
            token = make_token(user["id"], user["email"])
            return jsonify({"token": token, "user": {"id":user["id"],"name":user["name"],"email":user["email"]}}), 201
    except sqlite3.IntegrityError:
        return jsonify({"error": "Email already registered"}), 409
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/api/auth/login", methods=["POST"])
def login():
    d = jdata()
    email, pw = d.get("email","").lower().strip(), hash_pw(d.get("password",""))
    with get_db() as conn:
        user = conn.execute("SELECT * FROM users WHERE email=? AND password=?", (email, pw)).fetchone()
    if not user:
        return jsonify({"error": "Invalid email or password"}), 401
    token = make_token(user["id"], user["email"])
    return jsonify({"token": token, "user": {"id":user["id"],"name":user["name"],"email":user["email"]}})

@app.route("/api/auth/me", methods=["GET"])
@require_auth
def me(user):
    with get_db() as conn:
        u = conn.execute("SELECT id,name,email,created_at FROM users WHERE id=?", (user["sub"],)).fetchone()
    return jsonify(dict(u))


# ─────────────────────────────────────────────────────────────────
# GROCERY ITEMS
# ─────────────────────────────────────────────────────────────────

@app.route("/api/items", methods=["GET"])
@require_auth
def get_items(user):
    category = request.args.get("category","")
    search   = request.args.get("search","")
    q, params = "SELECT * FROM grocery_items WHERE user_id=?", [user["sub"]]
    if category: q += " AND category=?"; params.append(category)
    if search:   q += " AND name LIKE ?"; params.append(f"%{search}%")
    q += " ORDER BY name ASC"
    with get_db() as conn:
        items = [dict(r) for r in conn.execute(q, params).fetchall()]
    return jsonify(items)

@app.route("/api/items", methods=["POST"])
@require_auth
def create_item(user):
    d = jdata()
    if not d.get("name"):
        return jsonify({"error": "Item name is required"}), 400
    with get_db() as conn:
        conn.execute(
            "INSERT INTO grocery_items (user_id,name,category,quantity,unit,min_stock,expiry_date,price,notes) VALUES (?,?,?,?,?,?,?,?,?)",
            (user["sub"], d["name"].strip(), d.get("category","General"),
             float(d.get("quantity",0)), d.get("unit","pcs"),
             float(d.get("min_stock",1)), d.get("expiry_date") or None,
             float(d.get("price",0)), d.get("notes",""))
        )
        new_id = conn.execute("SELECT last_insert_rowid()").fetchone()[0]
        item   = dict(conn.execute("SELECT * FROM grocery_items WHERE id=?", (new_id,)).fetchone())
    return jsonify(item), 201

@app.route("/api/items/<int:item_id>", methods=["PUT"])
@require_auth
def update_item(user, item_id):
    d = jdata()
    with get_db() as conn:
        row = conn.execute("SELECT * FROM grocery_items WHERE id=? AND user_id=?", (item_id, user["sub"])).fetchone()
        if not row: return jsonify({"error": "Item not found"}), 404
        conn.execute(
            "UPDATE grocery_items SET name=?,category=?,quantity=?,unit=?,min_stock=?,expiry_date=?,price=?,notes=?,updated_at=datetime('now') WHERE id=?",
            (d.get("name",row["name"]), d.get("category",row["category"]),
             float(d.get("quantity",row["quantity"])), d.get("unit",row["unit"]),
             float(d.get("min_stock",row["min_stock"])), d.get("expiry_date",row["expiry_date"]) or None,
             float(d.get("price",row["price"])), d.get("notes",row["notes"]), item_id)
        )
        updated = dict(conn.execute("SELECT * FROM grocery_items WHERE id=?", (item_id,)).fetchone())
    return jsonify(updated)

@app.route("/api/items/<int:item_id>/quantity", methods=["PATCH"])
@require_auth
def update_quantity(user, item_id):
    delta = float(jdata().get("delta", 0))
    with get_db() as conn:
        row = conn.execute("SELECT * FROM grocery_items WHERE id=? AND user_id=?", (item_id, user["sub"])).fetchone()
        if not row: return jsonify({"error": "Item not found"}), 404
        new_qty = max(0, row["quantity"] + delta)
        conn.execute("UPDATE grocery_items SET quantity=?,updated_at=datetime('now') WHERE id=?", (new_qty, item_id))
        updated = dict(conn.execute("SELECT * FROM grocery_items WHERE id=?", (item_id,)).fetchone())
    return jsonify(updated)

@app.route("/api/items/<int:item_id>", methods=["DELETE"])
@require_auth
def delete_item(user, item_id):
    with get_db() as conn:
        result = conn.execute("DELETE FROM grocery_items WHERE id=? AND user_id=?", (item_id, user["sub"]))
    if result.rowcount == 0: return jsonify({"error": "Item not found"}), 404
    return jsonify({"message": "Deleted"})


# ─────────────────────────────────────────────────────────────────
# DASHBOARD
# ─────────────────────────────────────────────────────────────────

@app.route("/api/dashboard", methods=["GET"])
@require_auth
def dashboard(user):
    uid   = user["sub"]
    today = datetime.date.today().isoformat()
    in7   = (datetime.date.today() + datetime.timedelta(days=7)).isoformat()
    with get_db() as conn:
        total    = conn.execute("SELECT COUNT(*) FROM grocery_items WHERE user_id=?", (uid,)).fetchone()[0]
        low      = conn.execute("SELECT COUNT(*) FROM grocery_items WHERE user_id=? AND quantity<=min_stock", (uid,)).fetchone()[0]
        expiring = conn.execute("SELECT COUNT(*) FROM grocery_items WHERE user_id=? AND expiry_date IS NOT NULL AND expiry_date BETWEEN ? AND ?", (uid,today,in7)).fetchone()[0]
        expired  = conn.execute("SELECT COUNT(*) FROM grocery_items WHERE user_id=? AND expiry_date IS NOT NULL AND expiry_date < ?", (uid,today)).fetchone()[0]
        pending  = conn.execute("SELECT COUNT(*) FROM shopping_list WHERE user_id=? AND checked=0", (uid,)).fetchone()[0]
        cats     = [dict(r) for r in conn.execute("SELECT category, COUNT(*) as count FROM grocery_items WHERE user_id=? GROUP BY category ORDER BY count DESC", (uid,)).fetchall()]
        recent   = [dict(r) for r in conn.execute("SELECT name,quantity,unit,updated_at FROM grocery_items WHERE user_id=? ORDER BY updated_at DESC LIMIT 5", (uid,)).fetchall()]
    return jsonify({"total_items":total,"low_stock":low,"expiring_soon":expiring,"expired":expired,"shopping_pending":pending,"categories":cats,"recent_activity":recent})


# ─────────────────────────────────────────────────────────────────
# ALERTS
# ─────────────────────────────────────────────────────────────────

@app.route("/api/alerts/low-stock", methods=["GET"])
@require_auth
def low_stock(user):
    with get_db() as conn:
        items = [dict(r) for r in conn.execute("SELECT * FROM grocery_items WHERE user_id=? AND quantity<=min_stock ORDER BY quantity ASC", (user["sub"],)).fetchall()]
    return jsonify(items)

@app.route("/api/alerts/expiry", methods=["GET"])
@require_auth
def expiry(user):
    in7 = (datetime.date.today() + datetime.timedelta(days=7)).isoformat()
    with get_db() as conn:
        items = [dict(r) for r in conn.execute("SELECT * FROM grocery_items WHERE user_id=? AND expiry_date IS NOT NULL AND expiry_date<=? ORDER BY expiry_date ASC", (user["sub"], in7)).fetchall()]
    return jsonify(items)


# ─────────────────────────────────────────────────────────────────
# SHOPPING LIST
# ─────────────────────────────────────────────────────────────────

@app.route("/api/shopping", methods=["GET"])
@require_auth
def get_shopping(user):
    with get_db() as conn:
        rows = [dict(r) for r in conn.execute("""
            SELECT sl.*, gi.name AS item_name, gi.category
            FROM shopping_list sl
            LEFT JOIN grocery_items gi ON sl.item_id = gi.id
            WHERE sl.user_id=? ORDER BY sl.checked ASC, sl.created_at DESC
        """, (user["sub"],)).fetchall()]
    return jsonify(rows)

@app.route("/api/shopping", methods=["POST"])
@require_auth
def add_shopping(user):
    d = jdata()
    with get_db() as conn:
        conn.execute("INSERT INTO shopping_list (user_id,item_id,custom_name,quantity,unit,source) VALUES (?,?,?,?,?,?)",
                     (user["sub"], d.get("item_id"), d.get("custom_name"), float(d.get("quantity",1)), d.get("unit","pcs"), d.get("source","manual")))
    return jsonify({"message": "Added"}), 201

@app.route("/api/shopping/generate", methods=["POST"])
@require_auth
def generate_shopping(user):
    with get_db() as conn:
        items = conn.execute("SELECT * FROM grocery_items WHERE user_id=? AND quantity<=min_stock", (user["sub"],)).fetchall()
        added = 0
        for item in items:
            exists = conn.execute("SELECT id FROM shopping_list WHERE user_id=? AND item_id=? AND checked=0", (user["sub"], item["id"])).fetchone()
            if not exists:
                conn.execute("INSERT INTO shopping_list (user_id,item_id,quantity,unit,source) VALUES (?,?,?,?,?)",
                             (user["sub"], item["id"], item["min_stock"], item["unit"], "lowstock"))
                added += 1
    return jsonify({"message": f"Added {added} items to shopping list", "count": added})

@app.route("/api/shopping/<int:entry_id>/check", methods=["PATCH"])
@require_auth
def check_item(user, entry_id):
    d = jdata()
    with get_db() as conn:
        conn.execute("UPDATE shopping_list SET checked=? WHERE id=? AND user_id=?",
                     (1 if d.get("checked") else 0, entry_id, user["sub"]))
    return jsonify({"message": "Updated"})

@app.route("/api/shopping/<int:entry_id>", methods=["DELETE"])
@require_auth
def delete_shopping(user, entry_id):
    with get_db() as conn:
        conn.execute("DELETE FROM shopping_list WHERE id=? AND user_id=?", (entry_id, user["sub"]))
    return jsonify({"message": "Deleted"})

@app.route("/api/shopping/clear-checked", methods=["DELETE"])
@require_auth
def clear_checked(user):
    with get_db() as conn:
        conn.execute("DELETE FROM shopping_list WHERE user_id=? AND checked=1", (user["sub"],))
    return jsonify({"message": "Cleared"})


# ─────────────────────────────────────────────────────────────────
# CATEGORIES
# ─────────────────────────────────────────────────────────────────

@app.route("/api/categories", methods=["GET"])
@require_auth
def categories(user):
    with get_db() as conn:
        rows = conn.execute("SELECT DISTINCT category FROM grocery_items WHERE user_id=? ORDER BY category", (user["sub"],)).fetchall()
    defaults = ["Dairy","Produce","Meat","Bakery","Frozen","Beverages","Snacks","Pantry","Household","General"]
    used = [r["category"] for r in rows]
    for d in defaults:
        if d not in used: used.append(d)
    return jsonify(sorted(used))


# ─────────────────────────────────────────────────────────────────
# RUN
# ─────────────────────────────────────────────────────────────────

if __name__ == "__main__":
    init_db()
    print("\n🛒  Smart Grocery Manager")
    print("   Backend  → http://localhost:5000")
    print("   Frontend → http://localhost:5173\n")
    app.run(debug=True, port=5000, host="0.0.0.0")
