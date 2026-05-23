from flask import Flask, jsonify, request, g
from flask_cors import CORS
import json
import sqlite3
import os

app = Flask(__name__)
CORS(app)

DATA_DIR = os.path.join(os.path.dirname(__file__), 'data')
DB_PATH = os.path.join(os.path.dirname(__file__), 'progress.db')


def get_db():
    if 'db' not in g:
        g.db = sqlite3.connect(DB_PATH)
        g.db.row_factory = sqlite3.Row
    return g.db


@app.teardown_appcontext
def close_db(exc):
    db = g.pop('db', None)
    if db is not None:
        db.close()


def init_db():
    db = sqlite3.connect(DB_PATH)
    db.execute('''
        CREATE TABLE IF NOT EXISTS progress (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            unit_id INTEGER NOT NULL,
            question_id TEXT NOT NULL,
            correct INTEGER NOT NULL,
            answered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    db.execute('''
        CREATE TABLE IF NOT EXISTS vocab_mastered (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            unit_id INTEGER NOT NULL,
            word TEXT NOT NULL,
            mastered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            UNIQUE(unit_id, word)
        )
    ''')
    db.commit()
    db.close()


def load_json(filename):
    with open(os.path.join(DATA_DIR, filename), 'r', encoding='utf-8') as f:
        return json.load(f)


@app.route('/api/units', methods=['GET'])
def get_units():
    units = load_json('units.json')
    db = get_db()
    result = []
    for u in units:
        unit_id = u['id']
        total_q = 0
        correct_q = 0
        mastered_v = 0
        total_v = len(u.get('vocabulary', []))

        rows = db.execute(
            'SELECT COUNT(*) as total, SUM(correct) as correct FROM progress WHERE unit_id = ?',
            (unit_id,)
        ).fetchone()
        total_q = rows['total'] or 0
        correct_q = rows['correct'] or 0

        mastered = db.execute(
            'SELECT COUNT(*) as cnt FROM vocab_mastered WHERE unit_id = ?',
            (unit_id,)
        ).fetchone()
        mastered_v = mastered['cnt']

        result.append({
            'id': unit_id,
            'title': u['title'],
            'module': u['module'],
            'grammarTopic': u['grammar']['topic'],
            'vocabCount': total_v,
            'quizProgress': {
                'total': total_q,
                'correct': correct_q
            },
            'vocabProgress': {
                'mastered': mastered_v,
                'total': total_v
            }
        })
    return jsonify(result)


@app.route('/api/units/<int:unit_id>', methods=['GET'])
def get_unit(unit_id):
    units = load_json('units.json')
    unit = next((u for u in units if u['id'] == unit_id), None)
    if not unit:
        return jsonify({'error': 'Unit not found'}), 404

    db = get_db()
    mastered_words = set()
    rows = db.execute(
        'SELECT word FROM vocab_mastered WHERE unit_id = ?',
        (unit_id,)
    ).fetchall()
    for r in rows:
        mastered_words.add(r['word'])

    for v in unit.get('vocabulary', []):
        v['mastered'] = v['word'] in mastered_words

    return jsonify(unit)


@app.route('/api/quiz/<int:unit_id>', methods=['GET'])
def get_quiz(unit_id):
    quizzes = load_json('quiz.json')
    quiz = next((q for q in quizzes if q['unitId'] == unit_id), None)
    if not quiz:
        return jsonify({'error': 'Quiz not found'}), 404
    return jsonify(quiz)


@app.route('/api/progress', methods=['POST'])
def save_progress():
    data = request.json
    unit_id = data.get('unit_id')
    question_id = data.get('question_id')
    correct = data.get('correct', 0)

    if not unit_id or not question_id:
        return jsonify({'error': 'unit_id and question_id required'}), 400

    db = get_db()
    db.execute(
        'INSERT INTO progress (unit_id, question_id, correct) VALUES (?, ?, ?)',
        (unit_id, question_id, correct)
    )
    db.commit()
    return jsonify({'status': 'ok'})


@app.route('/api/progress', methods=['GET'])
def get_progress():
    db = get_db()
    unit_id = request.args.get('unit_id', type=int)
    if unit_id:
        rows = db.execute(
            'SELECT question_id, correct, answered_at FROM progress WHERE unit_id = ? ORDER BY answered_at DESC',
            (unit_id,)
        ).fetchall()
    else:
        rows = db.execute(
            'SELECT unit_id, question_id, correct, answered_at FROM progress ORDER BY answered_at DESC'
        ).fetchall()
    return jsonify([dict(r) for r in rows])


@app.route('/api/vocab/master', methods=['POST'])
def mark_vocab():
    data = request.json
    unit_id = data.get('unit_id')
    word = data.get('word')
    mastered = data.get('mastered', True)

    if not unit_id or not word:
        return jsonify({'error': 'unit_id and word required'}), 400

    db = get_db()
    if mastered:
        db.execute(
            'INSERT OR IGNORE INTO vocab_mastered (unit_id, word) VALUES (?, ?)',
            (unit_id, word)
        )
    else:
        db.execute(
            'DELETE FROM vocab_mastered WHERE unit_id = ? AND word = ?',
            (unit_id, word)
        )
    db.commit()
    return jsonify({'status': 'ok'})


@app.route('/api/progress/reset', methods=['POST'])
def reset_progress():
    unit_id = request.json.get('unit_id')
    db = get_db()
    if unit_id:
        db.execute('DELETE FROM progress WHERE unit_id = ?', (unit_id,))
        db.execute('DELETE FROM vocab_mastered WHERE unit_id = ?', (unit_id,))
    else:
        db.execute('DELETE FROM progress')
        db.execute('DELETE FROM vocab_mastered')
    db.commit()
    return jsonify({'status': 'ok'})


if __name__ == '__main__':
    init_db()
    app.run(debug=True, port=5000)
