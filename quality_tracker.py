import sqlite3
from datetime import datetime

# 1. DATABASE CONNECTION
# Python will create a file named 'quality.db' automatically
conn = sqlite3.connect("quality.db")
cursor = conn.cursor()

# 2. CREATE TABLE (If it doesn't exist already)
cursor.execute('''
    CREATE TABLE IF NOT EXISTS issues (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        timestamp TEXT,
        description TEXT,
        severity TEXT,
        status TEXT
    )
''')
conn.commit()

# 3. MAIN APPLICATION LOOP
while True:
    print("\nQuality Tracker (SQL Database)")
    print("1. Log Issue")
    print("2. View Issues")
    print("3. Exit")

    choice = input("Select option: ")

    if choice == "1":
        issue = input("Issue description: ")
        severity = input("Severity (Low/Medium/High): ")
        status = input("Status (Open/In Progress/Resolved): ")
        timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

        # Save to the database using SQL
        cursor.execute('''
            INSERT INTO issues (timestamp, description, severity, status)
            VALUES (?, ?, ?, ?)
        ''', (timestamp, issue, severity, status))
        conn.commit()  # Saves changes permanently

        print("Issue saved successfully in SQL Database!")

    elif choice == "2":
        print("\n--- Logged Issues (SQL) ---")
        # Read all data from the table
        cursor.execute("SELECT timestamp, description, severity, status FROM issues")
        rows = cursor.fetchall()

        if not rows:
            print("No issues logged yet.")
        else:
            # Loop through each row and display them cleanly
            for row in rows:
                print(f"{row[0]} | {row[1]} | {row[2]} | {row[3]}")
        print("---------------------------")

    elif choice == "3":
        print("Goodbye!")
        # Close the database connection before exiting
        conn.close()
        break