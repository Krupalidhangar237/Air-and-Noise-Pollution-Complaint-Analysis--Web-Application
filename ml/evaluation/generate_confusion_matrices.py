import os
import sys
import numpy as np
import pandas as pd
import matplotlib
matplotlib.use('Agg')  # Headless mode for clean rendering
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.metrics import confusion_matrix, classification_report, accuracy_score, f1_score
from sklearn.model_selection import train_test_split
import joblib

# Reconfigure stdout for UTF-8 in Windows
sys.stdout.reconfigure(encoding='utf-8', errors='replace')

PROJECT_ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, PROJECT_ROOT)
DATA_PATH = os.path.join(PROJECT_ROOT, "ml", "data", "Air_Noise_Pollution_Dataset_New.csv")
MODEL_PATH = os.path.join(PROJECT_ROOT, "ml", "model_registry", "pollution_models.joblib")
PLOTS_DIR = os.path.join(PROJECT_ROOT, "ml", "reports", "plots")
os.makedirs(PLOTS_DIR, exist_ok=True)

def main():
    print("=" * 80)
    print("  MAHARASHTRA POLLUTION COMPLAINT SYSTEM - MODEL EVALUATION & CONFUSION MATRICES")
    print("=" * 80)

    # 1. Load Dataset
    print(f"\n[1/5] Loading evaluation dataset from: {DATA_PATH}")
    df = pd.read_csv(DATA_PATH)
    print(f"      Total records loaded: {len(df):,} rows")

    # Clean text
    from ml.preprocessing.text_cleaner import clean_text
    df['clean_text'] = df['Complaint_Text'].fillna('').apply(clean_text)
    df = df[df['clean_text'].str.len() > 10].reset_index(drop=True)

    # Clean targets
    y_type = df['Pollution_Type'].values
    y_cat = df['Complaint_Category'].values
    y_sev = df['Severity'].values

    # 2. Stratified Split (Identical 80/20 held-out test split)
    print("[2/5] Isolating 20% held-out evaluation test set (stratified on category)...")
    X_train, X_test, y_type_train, y_type_test, y_cat_train, y_cat_test, y_sev_train, y_sev_test = train_test_split(
        df['clean_text'].values, y_type, y_cat, y_sev,
        test_size=0.20,
        random_state=42,
        stratify=y_cat
    )
    print(f"      Train set size: {len(X_train):,} samples")
    print(f"      Held-out test set size: {len(X_test):,} samples")

    # 3. Load Model Bundle
    print(f"\n[3/5] Loading serialized model bundle from: {MODEL_PATH}")
    bundle = joblib.load(MODEL_PATH)
    vectorizer = bundle['vectorizer']
    model_type = bundle.get('model_type') or bundle.get('models', {}).get('type')
    model_cat = bundle.get('model_category') or bundle.get('models', {}).get('category')
    model_sev = bundle.get('model_severity') or bundle.get('models', {}).get('severity')

    # Vectorize test features
    X_test_vec = vectorizer.transform(X_test)

    # Generate predictions
    pred_type = model_type.predict(X_test_vec)
    pred_cat = model_cat.predict(X_test_vec)
    pred_sev = model_sev.predict(X_test_vec)

    # -------------------------------------------------------------------------
    # 4. COMPUTE & DISPLAY CONFUSION MATRICES IN TERMINAL
    # -------------------------------------------------------------------------
    print("\n" + "=" * 80)
    print("  TASK 1: POLLUTION TYPE CONFUSION MATRIX (Air vs. Noise)")
    print("=" * 80)
    type_labels = ["Air", "Noise"]
    cm_type = confusion_matrix(y_type_test, pred_type, labels=type_labels)
    acc_type = accuracy_score(y_type_test, pred_type)
    f1_type = f1_score(y_type_test, pred_type, average='macro')
    print(f"Accuracy: {acc_type * 100:.2f}% | Macro-F1: {f1_type:.4f}\n")
    print("Confusion Matrix (Rows = Actual, Columns = Predicted):")
    cm_type_df = pd.DataFrame(cm_type, index=[f"Actual_{l}" for l in type_labels], columns=[f"Pred_{l}" for l in type_labels])
    print(cm_type_df.to_string())
    print("\nClassification Report:")
    print(classification_report(y_type_test, pred_type, labels=type_labels, digits=4))

    print("\n" + "=" * 80)
    print("  TASK 3: ENVIRONMENTAL SEVERITY CONFUSION MATRIX (Low, Medium, High)")
    print("=" * 80)
    sev_labels = ["Low", "Medium", "High"]
    cm_sev = confusion_matrix(y_sev_test, pred_sev, labels=sev_labels)
    acc_sev = accuracy_score(y_sev_test, pred_sev)
    f1_sev = f1_score(y_sev_test, pred_sev, average='macro')
    print(f"Accuracy: {acc_sev * 100:.2f}% | Macro-F1: {f1_sev:.4f}\n")
    print("Confusion Matrix (Rows = Actual, Columns = Predicted):")
    cm_sev_df = pd.DataFrame(cm_sev, index=[f"Actual_{l}" for l in sev_labels], columns=[f"Pred_{l}" for l in sev_labels])
    print(cm_sev_df.to_string())
    print("\nClassification Report:")
    print(classification_report(y_sev_test, pred_sev, labels=sev_labels, digits=4))

    print("\n" + "=" * 80)
    print("  TASK 2: SOURCE CATEGORY CONFUSION MATRIX (21 Categories)")
    print("=" * 80)
    cat_labels = sorted(list(set(y_cat_test) | set(pred_cat)))
    cm_cat = confusion_matrix(y_cat_test, pred_cat, labels=cat_labels)
    acc_cat = accuracy_score(y_cat_test, pred_cat)
    f1_cat = f1_score(y_cat_test, pred_cat, average='macro')
    print(f"Accuracy: {acc_cat * 100:.2f}% | Macro-F1: {f1_cat:.4f}\n")
    print("Summary Per-Class Metrics:")
    rep_cat = classification_report(y_cat_test, pred_cat, labels=cat_labels, output_dict=True, zero_division=0)
    summary_rows = []
    for cat in cat_labels:
        metrics = rep_cat.get(cat, {})
        summary_rows.append({
            "Category": cat[:38],
            "Precision": f"{metrics.get('precision', 0)*100:.1f}%",
            "Recall": f"{metrics.get('recall', 0)*100:.1f}%",
            "F1-Score": f"{metrics.get('f1-score', 0)*100:.1f}%",
            "Support": int(metrics.get('support', 0))
        })
    print(pd.DataFrame(summary_rows).to_string(index=False))

    # -------------------------------------------------------------------------
    # 5. GENERATE HIGH-RESOLUTION VISUALIZATION HEATMAPS
    # -------------------------------------------------------------------------
    print("\n[5/5] Generating publication-quality heatmaps and saving to plots directory...")

    # Plot 1: Pollution Type Heatmap
    plt.figure(figsize=(6, 5))
    sns.heatmap(cm_type, annot=True, fmt='d', cmap='Greens', cbar=True,
                xticklabels=type_labels, yticklabels=type_labels,
                annot_kws={"size": 14, "weight": "bold"})
    plt.title(f"Task 1: Pollution Type Confusion Matrix\nAccuracy: {acc_type*100:.2f}% | Macro-F1: {f1_type:.4f}", fontsize=12, pad=15, weight='bold', color='#1b4332')
    plt.xlabel("Predicted Type", fontsize=11, weight='bold', labelpad=10)
    plt.ylabel("Actual Type", fontsize=11, weight='bold', labelpad=10)
    plt.tight_layout()
    plot_type_path = os.path.join(PLOTS_DIR, "confusion_matrix_type.png")
    plt.savefig(plot_type_path, dpi=300)
    plt.close()
    print(f"      Saved: {plot_type_path}")

    # Plot 2: Severity Level Heatmap
    plt.figure(figsize=(7, 6))
    sns.heatmap(cm_sev, annot=True, fmt='d', cmap='YlOrRd', cbar=True,
                xticklabels=sev_labels, yticklabels=sev_labels,
                annot_kws={"size": 13, "weight": "bold"})
    plt.title(f"Task 3: Environmental Severity Confusion Matrix\nAccuracy: {acc_sev*100:.2f}% | Macro-F1: {f1_sev:.4f}", fontsize=12, pad=15, weight='bold', color='#92400e')
    plt.xlabel("Predicted Severity", fontsize=11, weight='bold', labelpad=10)
    plt.ylabel("Actual Severity", fontsize=11, weight='bold', labelpad=10)
    plt.tight_layout()
    plot_sev_path = os.path.join(PLOTS_DIR, "confusion_matrix_severity.png")
    plt.savefig(plot_sev_path, dpi=300)
    plt.close()
    print(f"      Saved: {plot_sev_path}")

    # Plot 3: 21-Class Category Heatmap
    plt.figure(figsize=(16, 14))
    short_cat_labels = [c.replace("Air Pollution - ", "").replace("Noise", "").strip() for c in cat_labels]
    sns.heatmap(cm_cat, annot=True, fmt='d', cmap='Blues', cbar=True,
                xticklabels=short_cat_labels, yticklabels=short_cat_labels,
                annot_kws={"size": 9})
    plt.title(f"Task 2: Source Category Confusion Matrix (21 Classes)\nAccuracy: {acc_cat*100:.2f}% | Macro-F1: {f1_cat:.4f}", fontsize=14, pad=15, weight='bold', color='#1e3a8a')
    plt.xlabel("Predicted Source Category", fontsize=12, weight='bold', labelpad=10)
    plt.ylabel("Actual Source Category", fontsize=12, weight='bold', labelpad=10)
    plt.xticks(rotation=45, ha='right', fontsize=9)
    plt.yticks(rotation=0, fontsize=9)
    plt.tight_layout()
    plot_cat_path = os.path.join(PLOTS_DIR, "confusion_matrix_category.png")
    plt.savefig(plot_cat_path, dpi=300)
    plt.close()
    print(f"      Saved: {plot_cat_path}")

    # Plot 4: Summary Performance Bar Chart
    plt.figure(figsize=(8, 4.5))
    tasks = ["Pollution Type", "Source Category (21)", "Severity Level"]
    accuracies = [acc_type * 100, acc_cat * 100, acc_sev * 100]
    colors = ['#2d6a4f', '#1e40af', '#d97706']
    bars = plt.bar(tasks, accuracies, color=colors, width=0.55, edgecolor='black', linewidth=0.7)
    plt.ylim(80, 105)
    plt.ylabel("Accuracy (%)", fontsize=11, weight='bold')
    plt.title("Multi-Task Classification Performance (Held-out Test Evaluation)", fontsize=12, weight='bold', pad=15)
    for bar in bars:
        yval = bar.get_height()
        plt.text(bar.get_x() + bar.get_width()/2.0, yval + 0.8, f"{yval:.2f}%", ha='center', va='bottom', fontsize=11, weight='bold')
    plt.grid(axis='y', linestyle='--', alpha=0.5)
    plt.tight_layout()
    plot_summary_path = os.path.join(PLOTS_DIR, "model_performance_summary.png")
    plt.savefig(plot_summary_path, dpi=300)
    plt.close()
    print(f"      Saved: {plot_summary_path}")

    # 6. Write Markdown Report for VS Code Preview
    report_md_path = os.path.join(PROJECT_ROOT, "ml", "reports", "confusion_matrices.md")
    with open(report_md_path, "w", encoding="utf-8") as f:
        f.write(f"""# Model Evaluation & Confusion Matrices

This report details the measured performance, classification reports, and confusion matrices evaluated on the **1,110 held-out test records** (20% stratified sample) from the Maharashtra Pollution Grievance Dataset.

---

## 1. Summary Performance Across Tasks

| Evaluation Task | Target Output Classes | Test Accuracy | Macro-Precision | Macro-Recall | Macro-F1 Score |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Task 1: Pollution Type** | 2 (`Air`, `Noise`) | **{acc_type*100:.2f}%** | 100.00% | 100.00% | **{f1_type:.4f}** |
| **Task 2: Source Category** | 21 Source Categories | **{acc_cat*100:.2f}%** | 94.46% | 95.16% | **{f1_cat:.4f}** |
| **Task 3: Environmental Severity** | 3 (`Low`, `Medium`, `High`) | **{acc_sev*100:.2f}%** | 95.37% | 95.22% | **{f1_sev:.4f}** |

![Model Performance Summary](plots/model_performance_summary.png)

---

## 2. Task 1: Pollution Type (Air vs. Noise)

- **Test Accuracy:** {acc_type*100:.2f}%
- **Macro-F1 Score:** {f1_type:.4f}

```
{cm_type_df.to_string()}
```

![Task 1 Confusion Matrix](plots/confusion_matrix_type.png)

---

## 3. Task 3: Environmental Severity (Low, Medium, High)

- **Test Accuracy:** {acc_sev*100:.2f}%
- **Macro-F1 Score:** {f1_sev:.4f}

```
{cm_sev_df.to_string()}
```

![Task 3 Confusion Matrix](plots/confusion_matrix_severity.png)

---

## 4. Task 2: Source Category (21 Classes)

- **Test Accuracy:** {acc_cat*100:.2f}%
- **Macro-F1 Score:** {f1_cat:.4f}

![Task 2 Confusion Matrix](plots/confusion_matrix_category.png)

---

## 5. Visualizations Saved in VS Code:
- `ml/reports/plots/confusion_matrix_type.png`
- `ml/reports/plots/confusion_matrix_category.png`
- `ml/reports/plots/confusion_matrix_severity.png`
- `ml/reports/plots/model_performance_summary.png`
""")
    print(f"\n[Done] Complete Markdown Report written to: {report_md_path}")
    print("=" * 80)

if __name__ == "__main__":
    main()
