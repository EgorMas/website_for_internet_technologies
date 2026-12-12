from flask import Flask, request, jsonify, session, send_from_directory
from werkzeug.security import generate_password_hash, check_password_hash
import sqlite3
import os
import re
from datetime import datetime, timedelta
from dotenv import load_dotenv

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

load_dotenv()
app = Flask(__name__, static_folder=None)
app.secret_key = os.environ.get('SECRET_KEY')
if not app.secret_key:
    raise RuntimeError('Не задана переменная окружения SECRET_KEY')

app.config.update(
    SESSION_COOKIE_HTTPONLY=True,
    SESSION_COOKIE_SAMESITE='Lax',
    SESSION_COOKIE_SECURE=False,
)


def load_prices(path):
    with open(path, encoding='utf-8') as f:
        text = f.read()

    m = re.search(r'const\s+products\s*=\s*\{(.*?)\n\};', text, re.S)
    if not m:
        raise RuntimeError('Не найден блок products в data.js')
    body = m.group(1)

    prices = {}
    for item in re.finditer(r'\n\s*(\w+)\s*:\s*\{(.*?)\n\s*\}', body, re.S):
        key, chunk = item.group(1), item.group(2)
        pm = re.search(r'\bprice\s*:\s*([\d.]+)', chunk)
        if not pm:
            raise RuntimeError(f'У блюда {key} нет price')
        prices[key] = float(pm.group(1))

    if not prices:
        raise RuntimeError('Не удалось извлечь цены из data.js')
    return prices


def load_working_hours(path):
    with open(path, encoding='utf-8') as f:
        text = f.read()
    m = re.search(r'const\s+restaurant\s*=\s*\{(.*?)\n\};', text, re.S)
    if m:
        body = m.group(1)
        oh = re.search(r'openHour\s*:\s*(\d+)', body)
        ch = re.search(r'closeHour\s*:\s*(\d+)', body)
        if oh and ch:
            return int(oh.group(1)), int(ch.group(1))
    return 10, 22


PRODUCT_PRICES = load_prices(os.path.join(BASE_DIR, 'data.js'))
OPEN_HOUR, CLOSE_HOUR = load_working_hours(os.path.join(BASE_DIR, 'data.js'))
DB = os.path.join(BASE_DIR, 'db.sqlite3')


def db():
    conn = sqlite3.connect(DB)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    with db() as conn:
        conn.executescript('''
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT UNIQUE NOT NULL,
                password TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS orders (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                address TEXT NOT NULL,
                phone TEXT NOT NULL,
                total REAL NOT NULL,
                comment TEXT NOT NULL DEFAULT '',
                status TEXT NOT NULL DEFAULT 'accepted',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id)
            );
            CREATE TABLE IF NOT EXISTS order_items (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                order_id INTEGER NOT NULL,
                product_id TEXT NOT NULL,
                qty INTEGER NOT NULL,
                price REAL NOT NULL,
                FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
            );
            CREATE TABLE IF NOT EXISTS cart_items (
                user_id INTEGER NOT NULL,
                product_id TEXT NOT NULL,
                qty INTEGER NOT NULL,
                PRIMARY KEY (user_id, product_id),
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );
            CREATE TABLE IF NOT EXISTS login_attempts (
                email TEXT PRIMARY KEY,
                attempts INTEGER NOT NULL DEFAULT 0,
                blocked_until TIMESTAMP,
                last_attempt TIMESTAMP
            );
        ''')


init_db()


def migrate_db():
    with db() as conn:
        cols = {row[1] for row in conn.execute('PRAGMA table_info(orders)')}
        if 'comment' not in cols:
            conn.execute("ALTER TABLE orders ADD COLUMN comment TEXT NOT NULL DEFAULT ''")
        if 'status' not in cols:
            conn.execute("ALTER TABLE orders ADD COLUMN status TEXT NOT NULL DEFAULT 'accepted'")


migrate_db()


def get_session_user():
    uid = session.get('user_id')
    if not uid:
        return None
    with db() as conn:
        user = conn.execute('SELECT id, name, email FROM users WHERE id = ?', (uid,)).fetchone()
    if not user:
        session.clear()
        return None
    return user


EMAIL_RE = re.compile(r'^[^\s@]+@[^\s@]+\.[^\s@]{2,}$')


def validate_email(email):
    if not isinstance(email, str) or not EMAIL_RE.match(email):
        return 'Некорректный email'
    return None


def validate_password(password):
    if not isinstance(password, str):
        return 'Некорректный пароль'
    if password != password.strip():
        return 'Пароль не должен начинаться или заканчиваться пробелом'
    if len(password) < 6:
        return 'Пароль минимум 6 символов'
    if password.strip() == '':
        return 'Пароль не может состоять только из пробелов'
    return None


def validate_phone(phone):
    if not isinstance(phone, str):
        return 'Некорректный телефон'
    if not re.fullmatch(r'[\d\s\+\-\(\)]{6,20}', phone):
        return 'Телефон должен содержать только цифры и символы + - ( )'
    if sum(ch.isdigit() for ch in phone) < 6:
        return 'Телефон должен содержать минимум 6 цифр'
    return None


@app.post('/api/register')
def register():
    data = request.get_json(silent=True) or {}
    name = (data.get('name') or '').strip()
    email = (data.get('email') or '').strip().lower()
    password = data.get('password') or ''

    if len(name) < 2:
        return jsonify(error='Введите имя (минимум 2 символа)'), 400

    err = validate_email(email)
    if err:
        return jsonify(error=err), 400

    err = validate_password(password)
    if err:
        return jsonify(error=err), 400

    try:
        with db() as conn:
            cur = conn.execute(
                'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
                (name, email, generate_password_hash(password))
            )
            uid = cur.lastrowid
    except sqlite3.IntegrityError:
        return jsonify(error='Пользователь с таким email уже зарегистрирован'), 409

    session['user_id'] = uid
    session['user_name'] = name
    session['user_email'] = email
    return jsonify(ok=True, user={'id': uid, 'name': name, 'email': email})


@app.post('/api/login')
def login():
    data = request.get_json(silent=True) or {}
    email = (data.get('email') or '').strip().lower()
    password = data.get('password') or ''

    err = validate_email(email)
    if err:
        return jsonify(error='Неверный email или пароль'), 401

    now = datetime.now()
    with db() as conn:
        row = conn.execute('SELECT attempts, blocked_until FROM login_attempts WHERE email = ?', (email,)).fetchone()

        if row:
            if row['blocked_until']:
                blocked = datetime.fromisoformat(row['blocked_until'])
                if now < blocked:
                    return jsonify(
                        error=f'Слишком много попыток. Повторите через {int((blocked - now).total_seconds() / 60) + 1} мин.'), 429
                else:
                    conn.execute('DELETE FROM login_attempts WHERE email = ?', (email,))
                    row = None

    with db() as conn:
        user = conn.execute('SELECT id, name, email, password FROM users WHERE email = ?', (email,)).fetchone()

    if not user or not check_password_hash(user['password'], password):
        with db() as conn:
            row = conn.execute('SELECT attempts FROM login_attempts WHERE email = ?', (email,)).fetchone()
            attempts = (row['attempts'] if row else 0) + 1

            if attempts >= 5:
                blocked_until = (now + timedelta(minutes=15)).isoformat()
                conn.execute(
                    'INSERT INTO login_attempts (email, attempts, blocked_until) VALUES (?, ?, ?) '
                    'ON CONFLICT(email) DO UPDATE SET attempts = excluded.attempts, blocked_until = excluded.blocked_until',
                    (email, attempts, blocked_until)
                )
            else:
                conn.execute(
                    'INSERT INTO login_attempts (email, attempts) VALUES (?, ?) '
                    'ON CONFLICT(email) DO UPDATE SET attempts = excluded.attempts',
                    (email, attempts)
                )
        return jsonify(error='Неверный email или пароль'), 401

    with db() as conn:
        conn.execute('DELETE FROM login_attempts WHERE email = ?', (email,))

    session['user_id'] = user['id']
    session['user_name'] = user['name']
    session['user_email'] = user['email']
    return jsonify(ok=True, user={'id': user['id'], 'name': user['name'], 'email': user['email']})


@app.get('/api/me')
def me():
    user = get_session_user()
    if not user:
        return jsonify(user=None)
    return jsonify(user={'id': user['id'], 'name': user['name'], 'email': user['email']})


@app.post('/api/logout')
def logout():
    session.clear()
    return jsonify(ok=True)


@app.post('/api/delete_account')
def delete_account():
    user = get_session_user()
    if not user:
        return jsonify(error='Требуется авторизация'), 401

    user_id = user['id']
    with db() as conn:
        conn.execute('DELETE FROM order_items WHERE order_id IN (SELECT id FROM orders WHERE user_id = ?)', (user_id,))
        conn.execute('DELETE FROM orders WHERE user_id = ?', (user_id,))
        conn.execute('DELETE FROM users WHERE id = ?', (user_id,))

    session.clear()
    return jsonify(ok=True)


@app.post('/api/change_password')
def change_password():
    user = get_session_user()
    if not user:
        return jsonify(error='Требуется авторизация'), 401

    data = request.get_json(silent=True) or {}
    old_password = data.get('old_password') or ''
    new_password = data.get('new_password') or ''
    new_password_confirm = data.get('new_password_confirm') or ''

    err = validate_password(new_password)
    if err:
        return jsonify(error=err), 400

    if new_password != new_password_confirm:
        return jsonify(error='Пароли не совпадают'), 400

    with db() as conn:
        row = conn.execute('SELECT password FROM users WHERE id = ?', (user['id'],)).fetchone()

    if not row or not check_password_hash(row['password'], old_password):
        return jsonify(error='Неверный старый пароль'), 400

    if old_password == new_password:
        return jsonify(error='Новый пароль не должен совпадать со старым'), 400

    with db() as conn:
        conn.execute(
            'UPDATE users SET password = ? WHERE id = ?',
            (generate_password_hash(new_password), user['id'])
        )

    return jsonify(ok=True)


@app.get('/api/cart')
def get_cart():
    user = get_session_user()
    if not user:
        return jsonify(cart=[])

    with db() as conn:
        rows = conn.execute('SELECT product_id, qty FROM cart_items WHERE user_id = ?', (user['id'],)).fetchall()

    cart = []
    for row in rows:
        pid = row['product_id']
        if pid in PRODUCT_PRICES:
            cart.append({'id': pid, 'qty': row['qty']})
    return jsonify(cart=cart)


@app.post('/api/cart')
def update_cart():
    user = get_session_user()
    if not user:
        return jsonify(error='Требуется авторизация'), 401

    data = request.get_json(silent=True) or {}
    pid = data.get('id')
    qty = data.get('qty')

    if pid not in PRODUCT_PRICES:
        return jsonify(error='Неизвестное блюдо'), 400
    if not isinstance(qty, int) or qty < 0:
        return jsonify(error='Некорректное количество'), 400

    with db() as conn:
        if qty == 0:
            conn.execute('DELETE FROM cart_items WHERE user_id = ? AND product_id = ?', (user['id'], pid))
        else:
            conn.execute(
                'INSERT INTO cart_items (user_id, product_id, qty) VALUES (?, ?, ?) ON CONFLICT(user_id, product_id) DO UPDATE SET qty = excluded.qty',
                (user['id'], pid, qty)
            )
    return jsonify(ok=True)


@app.post('/api/cart/clear')
def clear_cart():
    user = get_session_user()
    if not user:
        return jsonify(error='Требуется авторизация'), 401

    with db() as conn:
        conn.execute('DELETE FROM cart_items WHERE user_id = ?', (user['id'],))
    return jsonify(ok=True)


@app.post('/api/order')
def order():
    user = get_session_user()
    if not user:
        return jsonify(error='Требуется авторизация'), 401

    now = datetime.now()
    if now.hour < OPEN_HOUR or now.hour >= CLOSE_HOUR:
        return jsonify(error='Ресторан не принимает заказы в это время'), 400

    data = request.get_json(silent=True) or {}
    address = (data.get('address') or '').strip()
    phone = (data.get('phone') or '').strip()
    comment = (data.get('comment') or '').strip()
    raw_items = data.get('items')

    if len(address) < 5:
        return jsonify(error='Заполните корректно адрес'), 400

    err = validate_phone(phone)
    if err:
        return jsonify(error=err), 400

    if len(comment) > 1000:
        return jsonify(error='Комментарий слишком длинный (максимум 1000 символов)'), 400

    if not isinstance(raw_items, list) or not raw_items:
        return jsonify(error='Корзина пуста или передана неверно'), 400

    items = []
    for entry in raw_items:
        if not isinstance(entry, dict):
            return jsonify(error='Некорректный формат позиции'), 400

        pid = entry.get('id')
        if not isinstance(pid, str) or pid not in PRODUCT_PRICES:
            return jsonify(error=f'Неизвестное блюдо: {pid!r}'), 400

        try:
            qty = int(entry.get('qty'))
        except (TypeError, ValueError):
            return jsonify(error='Некорректное количество'), 400

        if qty <= 0 or qty > 999:
            return jsonify(error='Некорректное количество'), 400

        items.append((pid, qty, PRODUCT_PRICES[pid]))

    total = sum(price * qty for _, qty, price in items)

    with db() as conn:
        cur = conn.execute(
            'INSERT INTO orders (user_id, address, phone, total, comment, status) VALUES (?, ?, ?, ?, ?, ?)',
            (user['id'], address, phone, total, comment, 'accepted')
        )
        oid = cur.lastrowid

        conn.executemany(
            'INSERT INTO order_items (order_id, product_id, qty, price) VALUES (?, ?, ?, ?)',
            [(oid, pid, qty, price) for pid, qty, price in items]
        )

        conn.execute('DELETE FROM cart_items WHERE user_id = ?', (user['id'],))

    return jsonify(ok=True, order_id=oid, total=total, status='accepted')


@app.get('/api/orders')
def get_orders():
    user = get_session_user()
    if not user:
        return jsonify(error='Требуется авторизация'), 401

    with db() as conn:
        rows = conn.execute(
            'SELECT id, address, phone, total, comment, status, created_at FROM orders WHERE user_id = ? ORDER BY id DESC',
            (user['id'],)
        ).fetchall()

    orders = []
    for row in rows:
        orders.append({
            'id': row['id'],
            'address': row['address'],
            'phone': row['phone'],
            'total': row['total'],
            'comment': row['comment'],
            'status': row['status'],
            'created_at': row['created_at']
        })
    return jsonify(orders=orders)


@app.get('/api/orders/<int:oid>')
def get_order(oid):
    user = get_session_user()
    if not user:
        return jsonify(error='Требуется авторизация'), 401

    with db() as conn:
        order = conn.execute(
            'SELECT id, address, phone, total, comment, status, created_at FROM orders WHERE id = ? AND user_id = ?',
            (oid, user['id'])
        ).fetchone()

        if not order:
            return jsonify(error='Заказ не найден'), 404

        items = conn.execute(
            'SELECT product_id, qty, price FROM order_items WHERE order_id = ?',
            (oid,)
        ).fetchall()

    order_items = []
    for item in items:
        order_items.append({
            'id': item['product_id'],
            'qty': item['qty'],
            'price': item['price']
        })

    return jsonify(order={
        'id': order['id'],
        'address': order['address'],
        'phone': order['phone'],
        'total': order['total'],
        'comment': order['comment'],
        'status': order['status'],
        'created_at': order['created_at'],
        'items': order_items
    })


@app.route('/')
def index():
    return send_from_directory(BASE_DIR, 'index.html')


ALLOWED_STATIC_DIRS = {'images', 'js'}
ALLOWED_STATIC_EXTS = {'.html', '.css', '.js', '.png', '.jpg', '.jpeg', '.gif', '.svg', '.webp', '.ico', '.woff',
                       '.woff2'}
ALLOWED_ROOT_FILES = {'data.js', 'product.js'}


@app.route('/<path:filename>')
def static_files(filename):
    if filename.startswith('api/'):
        return 'Not found', 404

    full = os.path.normpath(os.path.join(BASE_DIR, filename))
    if os.path.commonpath([BASE_DIR, full]) != BASE_DIR:
        return 'Not found', 404

    if not os.path.isfile(full):
        return 'Not found', 404

    rel = os.path.relpath(full, BASE_DIR).replace('\\', '/')
    parts = rel.split('/')
    top = parts[0] if len(parts) > 1 else ''
    ext = os.path.splitext(rel)[1].lower()

    allowed = False
    if top in ALLOWED_STATIC_DIRS and ext in ALLOWED_STATIC_EXTS:
        allowed = True
    elif len(parts) == 1 and rel in ALLOWED_ROOT_FILES:
        allowed = True
    elif len(parts) == 1 and ext in {'.html', '.css'} and rel not in {'app.py', 'db.sqlite3', 'requirements.txt'}:
        allowed = True

    if not allowed:
        return 'Not found', 404

    resp = send_from_directory(BASE_DIR, rel)
    resp.headers['Cache-Control'] = 'no-store'
    return resp


if __name__ == '__main__':
    debug = os.environ.get('FLASK_DEBUG') == '1'
    app.run(debug=debug, port=8000)