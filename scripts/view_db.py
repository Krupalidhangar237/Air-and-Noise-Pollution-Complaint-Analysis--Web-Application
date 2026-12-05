import sqlite3
import pandas as pd
import sys
import os

# Set UTF-8 encoding for Windows
sys.stdout.reconfigure(encoding='utf-8', errors='replace')

DB_PATH = os.path.join(os.path.dirname(__file__), "..", "pollution_dev.db")

def view_database():
    if not os.path.exists(DB_PATH):
        print(f"Database not found at: {DB_PATH}")
        return

    conn = sqlite3.connect(DB_PATH)
    print("=" * 80)
    print("  MAHARASHTRA POLLUTION SYSTEM - SQLITE DATABASE VIEWER")
    print(f"  Database File: {os.path.abspath(DB_PATH)}")
    print("=" * 80)

    # 1. List all tables and row counts
    cur = conn.cursor()
    cur.execute("SELECT name FROM sqlite_master WHERE type='table';")
    tables = [r[0] for r in cur.fetchall()]

    print("\n[1] TABLES SUMMARY:")
    summary = []
    for t in tables:
        cur.execute(f"SELECT COUNT(*) FROM {t};")
        count = cur.fetchone()[0]
        summary.append({"Table Name": t, "Total Rows": count})
    df_summary = pd.DataFrame(summary)
    print(df_summary.to_string(index=False))

    # 2. View Recent Complaints
    print("\n" + "=" * 80)
    print("  RECENT COMPLAINTS (Top 5)")
    print("=" * 80)
    df_complaints = pd.read_sql_query(
        "SELECT id, complaint_number, citizen_id, district, city, status, created_at FROM complaints ORDER BY id DESC LIMIT 5;",
        conn
    )
    if not df_complaints.empty:
        print(df_complaints.to_string(index=False))
    else:
        print("  No complaints submitted yet.")

    # 3. View Recent ML Predictions
    print("\n" + "=" * 80)
    print("  RECENT ML PREDICTIONS (Top 5)")
    print("=" * 80)
    df_preds = pd.read_sql_query(
        "SELECT id, complaint_id, predicted_type, predicted_category, predicted_severity, type_confidence, requires_manual_review, model_version FROM ml_predictions ORDER BY id DESC LIMIT 5;",
        conn
    )
    if not df_preds.empty:
        print(df_preds.to_string(index=False))
    else:
        print("  No ML predictions recorded yet.")

    # 4. View Registered Users
    print("\n" + "=" * 80)
    print("  REGISTERED USERS (Top 5)")
    print("=" * 80)
    df_users = pd.read_sql_query(
        "SELECT id, full_name, email, role, is_active, is_verified, created_at FROM users ORDER BY id DESC LIMIT 5;",
        conn
    )
    if not df_users.empty:
        print(df_users.to_string(index=False))

    conn.close()
    print("\n" + "=" * 80)
    print("  Tip: In VS Code, install the 'SQLite Viewer' extension to click and open 'pollution_dev.db' as a visual spreadsheet!")
    print("=" * 80)

if __name__ == "__main__":
    view_database()
