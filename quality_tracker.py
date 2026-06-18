import sqlite3
from datetime import datetime

def init_db():
    """Initializes the database and ensures the schema exists."""
    conn = sqlite3.connect("quality.db")
    cursor = conn.cursor()
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS issues (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            timestamp TEXT NOT NULL,
            description TEXT NOT NULL,
            severity TEXT NOT NULL,
            status TEXT DEFAULT 'Open'
        )
    """)
    conn.commit()
    conn.close()

def log_issue(description, severity):
    """Inserts a new quality issue into the database."""
    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    conn = sqlite3.connect("quality.db")
    cursor = conn.cursor()
    cursor.execute(
        "INSERT INTO issues (timestamp, description, severity) VALUES (?, ?, ?)",
        (timestamp, description, severity)
    )
    conn.commit()
    conn.close()
    print("✅ Issue logged successfully in RDBMS!")

def view_issues():
    """Fetches and cleanly formats all issues from the database."""
    conn = sqlite3.connect("quality.db")
    cursor = conn.cursor()
    cursor.execute("SELECT id, timestamp, description, severity, status FROM issues")
    rows = cursor.fetchall()
    conn.close()

    if not rows:
        print("\n📭 No issues found in the database.")
        return

    print("\n" + "="*60)
    print(f"{'ID':<4} | {'Timestamp':<19} | {'Severity':<8} | {'Status':<11} | {'Description'}")
    print("="*60)
    for row in rows:
        print(f"{row[0]:<4} | {row[1]:<19} | {row[3]:<8} | {row[4]:<11} | {row[2]}")
    print("="*60)

def main():
    init_db()
    while True:
        print("\n=== Enterprise Quality Tracker (RDBMS) ===")
        print("1. Log New Issue")
        print("2. View All Issues")
        print("3. Exit")
        
        choice = input("Select an option: ").strip()
        
        if choice == "1":
            desc = input("Enter issue description: ").strip()
            sev = input("Enter severity (Low/Medium/High): ").strip().capitalize()
            if sev not in ["Low", "Medium", "High"]:
                print("❌ Invalid severity. Defaulting to Low.")
                sev = "Low"
            log_issue(desc, sev)
        elif choice == "2":
            view_issues()
        elif choice == "3":
            print("Shutting down core engine. Goodbye!")
            break
        else:
            print("❌ Invalid entry. Try again.")

if __name__ == "__main__":
    main()