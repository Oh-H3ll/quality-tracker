import sqlite3
conn = sqlite3.connect("quality.db")
cursor = conn.cursor()
try:
    cursor.execute("ALTER TABLE issues ADD COLUMN responsible TEXT DEFAULT 'Unassigned';")
    conn.commit()
    print("✅ Success! The 'responsible' column has been added to your SQLite table.")
except sqlite3.OperationalError:
    print("ℹ️ Notice: Column already exists.")
conn.close()