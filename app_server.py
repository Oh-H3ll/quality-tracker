from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3

app = Flask(__name__)
CORS(app)

DB_FILE = "quality.db"

def get_db_connection():
    conn = sqlite3.connect(DB_FILE)
    conn.row_factory = sqlite3.Row  # Enables fetching column data by string names
    return conn

# 1. FETCH ALL DATA
@app.route('/api/issues', methods=['GET'])
def get_all_issues():
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT id, timestamp, description, severity, status, responsible FROM issues ORDER BY id DESC")
        rows = cursor.fetchall()
        
        # Format the rows as clean list dictionaries for React UI
        results = [dict(row) for row in rows]
        
        cursor.close()
        conn.close()
        return jsonify(results), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# 2. SUBMIT A NEW ROW
@app.route('/api/issues', methods=['POST'])
def add_issue():
    try:
        data = request.json
        description = data.get("description")
        severity = data.get("severity", "Medium")
        responsible = data.get("responsible", "Unassigned")
        from datetime import datetime
        timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        status = "Open"

        conn = get_db_connection()
        cursor = conn.cursor()
        
        cursor.execute(
            "INSERT INTO issues (timestamp, description, severity, status, responsible) VALUES (?, ?, ?, ?, ?)",
            (timestamp, description, severity, status, responsible)
        )
        conn.commit()
        new_id = cursor.lastrowid
        
        cursor.close()
        conn.close()

        return jsonify({
            "id": new_id,
            "timestamp": timestamp,
            "description": description,
            "severity": severity,
            "status": status,
            "responsible": responsible
        }), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# 3. PIPELINE STATUS UPDATER
@app.route('/api/issues/<int:issue_id>/status', methods=['POST'])
def cycle_status(issue_id):
    try:
        data = request.json
        next_status = data.get("status")

        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("UPDATE issues SET status = ? WHERE id = ?", (next_status, issue_id))
        conn.commit()
        
        cursor.close()
        conn.close()
        return jsonify({"success": True, "id": issue_id, "status": next_status}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    print("🚀 SQLite Live API Web Server online at http://127.0.0.1:5000")
    app.run(port=5000, debug=True)