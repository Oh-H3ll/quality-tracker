import mysql.connector

try:
    # Connect to your local database
    conn = mysql.connector.connect(
        host="localhost",
        user="root",
        password="your_mysql_password",  # 👈 Your MySQL password
        database="your_database_name"    # 👈 Your Database name
    )
    cursor = conn.cursor()
    
    # Run the structural update command
    sql_command = "ALTER TABLE quality_logs ADD COLUMN responsible VARCHAR(100) DEFAULT 'Unassigned';"
    cursor.execute(sql_command)
    conn.commit()
    
    print("✅ Success! The 'responsible' column has been added to your MySQL table.")
    
    cursor.close()
    conn.close()

except Exception as e:
    print(f"❌ Error updating database structure: {e}")