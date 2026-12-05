import sqlite3
import os

DB_PATH = os.path.join(os.path.dirname(__file__), "..", "pollution_dev.db")

def remove_test_complaints():
    if not os.path.exists(DB_PATH):
        print(f"Database not found at {DB_PATH}")
        return

    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()

    # Find test user IDs
    test_users = c.execute("SELECT id, email FROM users WHERE email IN ('verifiedcitizen@test.com', 'othercitizen@test.com')").fetchall()
    print(f"Found test users: {test_users}")
    
    test_user_ids = [u[0] for u in test_users]
    if not test_user_ids:
        print("No test users found.")
        conn.close()
        return

    placeholders = ",".join("?" for _ in test_user_ids)

    # Find all complaints created by test users
    test_complaints = c.execute(f"SELECT id, complaint_number FROM complaints WHERE citizen_id IN ({placeholders})", test_user_ids).fetchall()
    print(f"Found {len(test_complaints)} test complaints to remove.")

    if test_complaints:
        complaint_ids = [comp[0] for comp in test_complaints]
        c_placeholders = ",".join("?" for _ in complaint_ids)

        # 1. Delete ml_predictions
        res_pred = c.execute(f"DELETE FROM ml_predictions WHERE complaint_id IN ({c_placeholders})", complaint_ids)
        print(f"Deleted {res_pred.rowcount} linked ml_predictions.")

        # 2. Delete complaint_status_history
        res_hist = c.execute(f"DELETE FROM complaint_status_history WHERE complaint_id IN ({c_placeholders})", complaint_ids)
        print(f"Deleted {res_hist.rowcount} linked status_history records.")

        # 3. Delete notifications
        res_notif = c.execute(f"DELETE FROM notifications WHERE complaint_id IN ({c_placeholders})", complaint_ids)
        print(f"Deleted {res_notif.rowcount} linked notifications.")

        # 4. Delete citizen_feedback if any
        res_fb = c.execute(f"DELETE FROM citizen_feedback WHERE complaint_id IN ({c_placeholders})", complaint_ids)
        print(f"Deleted {res_fb.rowcount} linked citizen_feedback.")

        # 5. Delete complaints
        res_comp = c.execute(f"DELETE FROM complaints WHERE id IN ({c_placeholders})", complaint_ids)
        print(f"Deleted {res_comp.rowcount} test complaints.")

    # 6. Delete test notifications for test users
    c.execute(f"DELETE FROM notifications WHERE user_id IN ({placeholders})", test_user_ids)

    # 7. Delete test users
    res_users = c.execute(f"DELETE FROM users WHERE id IN ({placeholders})", test_user_ids)
    print(f"Deleted {res_users.rowcount} test users.")

    conn.commit()

    # Remaining real complaints audit
    remaining = c.execute("""
        SELECT c.id, c.complaint_number, u.email, u.full_name, c.district, c.status
        FROM complaints c
        JOIN users u ON c.citizen_id = u.id
        ORDER BY c.id ASC
    """).fetchall()

    print(f"\nRemaining Real Complaints in Database: {len(remaining)}")
    for r in remaining:
        print(f"  ID {r[0]:2d} | #{r[1]} | {r[2]} ({r[3]}) | {r[4]} | Status: {r[5]}")

    conn.close()

if __name__ == "__main__":
    remove_test_complaints()
