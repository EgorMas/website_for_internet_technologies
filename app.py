from flask import Flask, request, jsonify, session, send_from_directory
from werkzeug.security import generate_password_hash, check_password_hash
import sqlite3
import os

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

app = Flask(__name__, static_folder=None)
app.secret_key = 'super-secret-key-vkusno-i-zapyataya'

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
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id)
            );
        ''')


init_db()


@app.post('/api/register')
def register():
    data = request.get_json(silent=True) or {}
    name = (data.get('name') or '').strip()
    email = (data.get('email') or '').strip().lower()
    password = data.get('password') or ''

    if len(name) < 2:
        return jsonify(error='Введите имя (минимум 2 символа)'), 400
    if '@' not in email or '.' not in email:
        return jsonify(error='Некорректный email'), 400
    if len(password) < 4:
        return jsonify(error='Пароль минимум 4 символа'), 400

    with db() as conn:
        exists = conn.execute('SELECT id FROM users WHERE email = ?', (email,)).fetchone()
        if exists:
            return jsonify(error='Пользователь с таким email уже зарегистрирован'), 409

        cur = conn.execute(
            'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
            (name, email, generate_password_hash(password))
        )
        uid = cur.lastrowid

    session['user_id'] = uid
    session['user_name'] = name
    session['user_email'] = email
    return jsonify(ok=True, user={'id': uid, 'name': name, 'email': email})


@app.post('/api/login')
def login():
    data = request.get_json(silent=True) or {}
    email = (data.get('email') or '').strip().lower()
    password = data.get('password') or ''

    with db() as conn:
        user = conn.execute(
            'SELECT id, name, email, password FROM users WHERE email = ?',
            (email,)
        ).fetchone()

    if not user or not check_password_hash(user['password'], password):
        return jsonify(error='Неверный email или пароль'), 401

    session['user_id'] = user['id']
    session['user_name'] = user['name']
    session['user_email'] = user['email']
    return jsonify(ok=True, user={
        'id': user['id'],
        'name': user['name'],
        'email': user['email']
    })


@app.get('/api/me')
def me():
    if 'user_id' not in session:
        return jsonify(user=None)
    return jsonify(user={
        'id': session['user_id'],
        'name': session['user_name'],
        'email': session['user_email']
    })


@app.post('/api/logout')
def logout():
    session.clear()
    return jsonify(ok=True)


@app.post('/api/delete_account')
def delete_account():
    if 'user_id' not in session:
        return jsonify(error='Требуется авторизация'), 401

    user_id = session['user_id']

    with db() as conn:
        conn.execute('DELETE FROM orders WHERE user_id = ?', (user_id,))
        conn.execute('DELETE FROM users WHERE id = ?', (user_id,))

    session.clear()
    return jsonify(ok=True)


@app.post('/api/order')
def order():
    if 'user_id' not in session:
        return jsonify(error='Требуется авторизация'), 401

    data = request.get_json(silent=True) or {}
    address = (data.get('address') or '').strip()
    phone = (data.get('phone') or '').strip()

    try:
        total = float(data.get('total') or 0)
    except (TypeError, ValueError):
        total = 0

    if len(address) < 5 or len(phone) < 6 or total <= 0:
        return jsonify(error='Заполните корректно адрес, телефон и корзину'), 400

    with db() as conn:
        cur = conn.execute(
            'INSERT INTO orders (user_id, address, phone, total) VALUES (?, ?, ?, ?)',
            (session['user_id'], address, phone, total)
        )
        oid = cur.lastrowid

    return jsonify(ok=True, order_id=oid)


@app.route('/')
def index():
    return send_from_directory(BASE_DIR, 'index.html')


@app.route('/<path:filename>')
def static_files(filename):
    if filename.startswith('api/'):
        return 'Not found', 404

    full = os.path.normpath(os.path.join(BASE_DIR, filename))
    if not full.startswith(BASE_DIR):
        return 'Not found', 404

    if os.path.isfile(full):
        return send_from_directory(BASE_DIR, filename)

    return 'Not found', 404


if __name__ == '__main__':
    app.run(debug=True, port=8000)