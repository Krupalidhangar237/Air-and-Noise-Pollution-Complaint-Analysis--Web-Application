import sqlite3
import json
import os
import sys

# Ensure root directory is on path
ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if ROOT_DIR not in sys.path:
    sys.path.insert(0, ROOT_DIR)

from ml.inference.predictor import predictor
from backend.app.core.config import settings

DB_PATH = os.path.join(ROOT_DIR, "pollution_dev.db")

def recalibrate_database():
    if not os.path.exists(DB_PATH):
        print(f"Database not found at {DB_PATH}")
        return

    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    rows = cursor.execute("""
        SELECT c.id, c.complaint_number, c.description,
               p.id, p.predicted_type, p.type_confidence,
               p.predicted_category, p.category_confidence,
               p.predicted_severity, p.severity_confidence,
               p.requires_manual_review, p.uncertainty_reasons
        FROM complaints c
        LEFT JOIN ml_predictions p ON c.id = p.complaint_id
        ORDER BY c.id ASC
    """).fetchall()

    print(f"Total complaints in database: {len(rows)}")

    flagged_before = sum(1 for r in rows if r[10] == 1)
    print(f"Complaints flagged before recalibration: {flagged_before} / {len(rows)}")

    cat_threshold = settings.ML_UNCERTAINTY_THRESHOLD  # 0.65
    type_threshold = 0.55

    unflagged_count = 0
    flagged_count = 0

    for r in rows:
        c_id, c_num, desc, p_id, p_type, conf_type, p_cat, conf_cat, p_sev, conf_sev, old_flag, old_reasons = r

        # If prediction record was somehow missing, run predictor now
        if p_id is None:
            pred = predictor.predict(desc)
            cursor.execute("""
                INSERT INTO ml_predictions (
                    complaint_id, predicted_type, type_confidence,
                    predicted_category, category_confidence,
                    predicted_severity, severity_confidence,
                    requires_manual_review, uncertainty_reasons, model_version
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                c_id, pred["predicted_type"], pred["type_confidence"],
                pred["predicted_category"], pred["category_confidence"],
                pred["predicted_severity"], pred["severity_confidence"],
                1 if pred["requires_manual_review"] else 0,
                json.dumps(pred["uncertainty_reasons"]),
                pred["model_version"]
            ))
            if pred["requires_manual_review"]:
                flagged_count += 1
            else:
                unflagged_count += 1
            continue

        # Evaluate with corrected logic based on actual prediction confidence
        cleaned_len = len(desc.strip()) if desc else 0
        reasons = []
        new_flag = False

        if cleaned_len < 15:
            new_flag = True
            reasons.append("Complaint text is too short or ambiguous (<15 characters) for reliable classification.")
        else:
            if conf_cat < cat_threshold:
                new_flag = True
                reasons.append(f"Low confidence on Source Category ({conf_cat*100:.1f}% < {cat_threshold*100:.0f}%)")
            elif conf_type < type_threshold:
                new_flag = True
                reasons.append(f"Ambiguous Pollution Type ({conf_type*100:.1f}% < {type_threshold*100:.0f}%)")

        cursor.execute("""
            UPDATE ml_predictions
            SET requires_manual_review = ?, uncertainty_reasons = ?
            WHERE id = ?
        """, (1 if new_flag else 0, json.dumps(reasons), p_id))

        if new_flag:
            flagged_count += 1
        else:
            unflagged_count += 1
            print(f"  [Unflagged High-Confidence] #{c_num} (ID {c_id}): Type={p_type} ({conf_type:.2f}), Cat={p_cat} ({conf_cat:.2f})")

    conn.commit()

    print("\nRecalibration complete:")
    print(f"  Total records: {len(rows)}")
    print(f"  Flagged before: {flagged_before}")
    print(f"  Flagged after:  {flagged_count}")
    print(f"  Unflagged (Standard): {unflagged_count}")

    conn.close()

if __name__ == "__main__":
    recalibrate_database()
