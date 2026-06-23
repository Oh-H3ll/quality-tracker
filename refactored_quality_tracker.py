import sqlite3
from datetime import datetime
from enum import Enum

# --- Constants ---
DB_NAME = "quality.db"
DEFAULT_STATUS = "Open"

class Severity(Enum):
    LOW = "Low"
    MEDIUM = "Medium"
    HIGH = "High"

    @staticmethod
    def from_string(s):
        try:
            return Severity[s.upper()]
        except KeyError:
            return None

# --- Database Manager ---
class DatabaseManager:
    def __init__(self, db_name=DB_NAME):
        self.db_name = db_name

    def __enter__(self):
        self.conn = sqlite3.connect(self.db_name)
        self.conn.row_factory = sqlite3.Row # Allows accessing columns by name
        self.cursor = self.conn.cursor()
        return self.cursor

    def __exit__(self, exc_type, exc_val, exc_tb):
        if exc_type is None:
            self.conn.commit()
        else:
            self.conn.rollback()
        self.conn.close()

def init_db():
    """Initializes the database and ensures the schema exists."""
    with DatabaseManager() as cursor:
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS issues (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                timestamp TEXT NOT NULL,
                description TEXT NOT NULL,
                severity TEXT NOT NULL,
                status TEXT DEFAULT ?
            )
        """, (DEFAULT_STATUS,))

def log_issue(description: str, severity: Severity):
    """Inserts a new quality issue into the database."""
    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    try:
        with DatabaseManager() as cursor:
            cursor.execute(
                "INSERT INTO issues (timestamp, description, severity) VALUES (?, ?, ?)",
                (timestamp, description, severity.value)
            )
        print("✅ Issue logged successfully in RDBMS!")
    except sqlite3.Error as e:
        print(f"❌ Database error logging issue: {e}")

def view_issues():
    """Fetches and cleanly formats all issues from the database."""
    try:
        with DatabaseManager() as cursor:
            cursor.execute("SELECT id, timestamp, description, severity, status FROM issues")
            rows = cursor.fetchall()

        if not rows:
            print("\n📭 No issues found in the database.")
            return

        print("\n" + "="*60)
        print(f"{'ID':<4} | {'Timestamp':<19} | {'Severity':<8} | {'Status':<11} | {'Description'}")
        print("="*60)
        for row in rows:
            # Access columns by name due to row_factory = sqlite3.Row
            print(f"{row['id']:<4} | {row['timestamp']:<19} | {row['severity']:<8} | {row['status']:<11} | {row['description']}")
        print("="*60)
    except sqlite3.Error as e:
        print(f"❌ Database error viewing issues: {e}")

def _get_user_input(prompt: str) -> str:
    """Helper to get user input and strip whitespace."""
    return input(prompt).strip()

def _handle_log_issue():
    """Handles the logic for logging a new issue."""
    description = _get_user_input("Enter issue description: ")
    if not description:
        print("❌ Description cannot be empty.")
        return

    severity_str = _get_user_input("Enter severity (Low/Medium/High): ")
    severity = Severity.from_string(severity_str)

    if severity is None:
        print("❌ Invalid severity. Defaulting to Low.")
        severity = Severity.LOW
    
    log_issue(description, severity)

def _display_menu():
    """Displays the main menu options."""
    print("\n=== Enterprise Quality Tracker (RDBMS) ===")
    print("1. Log New Issue")
    print("2. View All Issues")
    print("3. Exit")

def main():
    """Main function to run the quality tracker application."""
    init_db()
    while True:
        _display_menu()
        choice = _get_user_input("Select an option: ")
        
        if choice == "1":
            _handle_log_issue()
        elif choice == "2":
            view_issues()
        elif choice == "3":
            print("Shutting down core engine. Goodbye!")
            break
        else:
            print("❌ Invalid entry. Try again.")

if __name__ == "__main__":
    main()
