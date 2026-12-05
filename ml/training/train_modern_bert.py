import os
import sys
import numpy as np
import pandas as pd
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import seaborn as sns
from datetime import datetime, timezone
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    confusion_matrix, classification_report, accuracy_score, f1_score, precision_recall_fscore_support
)
import joblib

# Reconfigure stdout for UTF-8 in Windows
sys.stdout.reconfigure(encoding='utf-8', errors='replace')

PROJECT_ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, PROJECT_ROOT)

from ml.preprocessing.text_cleaner import clean_text
from ml.models.modern_bert import ModernBERTFeatureExtractor

DATA_PATH = os.path.join(PROJECT_ROOT, "ml", "data", "Air_Noise_Pollution_Dataset_New.csv")
MODEL_REGISTRY_DIR = os.path.join(PROJECT_ROOT, "ml", "model_registry")
HEADS_OUTPUT_PATH = os.path.join(MODEL_REGISTRY_DIR, "modern_bert_heads.joblib")
PLOTS_DIR = os.path.join(PROJECT_ROOT, "ml", "reports", "plots")
REPORT_PATH = os.path.join(PROJECT_ROOT, "ml", "reports", "modernbert_evaluation_report.md")

os.makedirs(PLOTS_DIR, exist_ok=True)
os.makedirs(MODEL_REGISTRY_DIR, exist_ok=True)

def main():
    print("=" * 80)
    print("  MAHARASHTRA POLLUTION SYSTEM - MODERNBERT MULTI-TASK TRAINING & EVALUATION")
    print("  Architecture: answerdotai/ModernBERT-base (768-dim Contextualized Embeddings)")
    print("=" * 80)

    # 1. Load Dataset
    print(f"\n[1/6] Loading complaint dataset: {DATA_PATH}")
    df = pd.read_csv(DATA_PATH)
    print(f"      Total records loaded: {len(df):,} rows")

    # Clean text
    print("      Cleaning complaint text descriptions...")
    df['clean_text'] = df['Complaint_Text'].fillna('').apply(clean_text)
    df = df[df['clean_text'].str.len() > 10].reset_index(drop=True)
    print(f"      Valid records after filtering: {len(df):,} rows")

    y_type = df['Pollution_Type'].values
    y_cat = df['Complaint_Category'].values
    y_sev = df['Severity'].values

    # 2. Stratified Split (Identical 80/20 train/test split)
    print("\n[2/6] Performing 80/20 Stratified Split (random_state=42)...")
    X_train_text, X_test_text, y_type_train, y_type_test, y_cat_train, y_cat_test, y_sev_train, y_sev_test = train_test_split(
        df['clean_text'].values, y_type, y_cat, y_sev,
        test_size=0.20,
        random_state=42,
        stratify=y_cat
    )
    print(f"      Train Set: {len(X_train_text):,} samples")
    print(f"      Held-Out Test Set: {len(X_test_text):,} samples")

    # 3. ModernBERT Contextualized Feature Extraction (with Disk Caching)
    print("\n[3/6] Initializing ModernBERT Feature Extractor (answerdotai/ModernBERT-base)...")
    train_cache_path = os.path.join(MODEL_REGISTRY_DIR, "train_embeddings_modernbert.npy")
    test_cache_path = os.path.join(MODEL_REGISTRY_DIR, "test_embeddings_modernbert.npy")

    if os.path.exists(train_cache_path) and os.path.exists(test_cache_path):
        print(f"      Loading cached ModernBERT embeddings from disk...")
        X_train_emb = np.load(train_cache_path)
        X_test_emb = np.load(test_cache_path)
        print(f"      Train embeddings loaded: {X_train_emb.shape}")
        print(f"      Test embeddings loaded: {X_test_emb.shape}")
    else:
        extractor = ModernBERTFeatureExtractor()

        print("      Encoding Train Set with ModernBERT (batch_size=48, max_length=128)...")
        X_train_emb = extractor.encode(X_train_text, batch_size=48, max_length=128)
        print(f"      Train embeddings shape: {X_train_emb.shape} (768 features per sample)")
        np.save(train_cache_path, X_train_emb)
        print(f"      Saved train cache to: {train_cache_path}")

        print("      Encoding Test Set with ModernBERT (batch_size=48, max_length=128)...")
        X_test_emb = extractor.encode(X_test_text, batch_size=48, max_length=128)
        print(f"      Test embeddings shape: {X_test_emb.shape}")
        np.save(test_cache_path, X_test_emb)
        print(f"      Saved test cache to: {test_cache_path}")

    # 4. Train Multi-Task Calibrated Heads
    print("\n[4/6] Training Multi-Task Classifier Heads on ModernBERT Embeddings...")

    # Head 1: Pollution Type (Binary)
    print("      Training Head 1: Pollution Type (Air vs. Noise)...")
    head_type = LogisticRegression(C=2.0, max_iter=1000, random_state=42)
    head_type.fit(X_train_emb, y_type_train)
    pred_type = head_type.predict(X_test_emb)
    acc_type = accuracy_score(y_type_test, pred_type)
    f1_type = f1_score(y_type_test, pred_type, average='macro')
    print(f"      -> ModernBERT Type Accuracy: {acc_type * 100:.2f}% | Macro-F1: {f1_type:.4f}")

    # Head 2: Source Category (21 Categories)
    print("      Training Head 2: Source Category (21 Classes)...")
    head_cat = LogisticRegression(C=3.0, max_iter=1000, class_weight='balanced', random_state=42)
    head_cat.fit(X_train_emb, y_cat_train)
    pred_cat = head_cat.predict(X_test_emb)
    acc_cat = accuracy_score(y_cat_test, pred_cat)
    f1_cat = f1_score(y_cat_test, pred_cat, average='macro')
    print(f"      -> ModernBERT Category Accuracy: {acc_cat * 100:.2f}% | Macro-F1: {f1_cat:.4f}")

    # Head 3: Severity (3 Classes)
    print("      Training Head 3: Environmental Severity (Low, Medium, High)...")
    head_sev = LogisticRegression(C=2.0, max_iter=1000, class_weight='balanced', random_state=42)
    head_sev.fit(X_train_emb, y_sev_train)
    pred_sev = head_sev.predict(X_test_emb)
    acc_sev = accuracy_score(y_sev_test, pred_sev)
    f1_sev = f1_score(y_sev_test, pred_sev, average='macro')
    print(f"      -> ModernBERT Severity Accuracy: {acc_sev * 100:.2f}% | Macro-F1: {f1_sev:.4f}")

    # Save Bundle
    bundle = {
        "architecture": "answerdotai/ModernBERT-base",
        "embedding_dim": 768,
        "head_type": head_type,
        "head_category": head_cat,
        "head_severity": head_sev,
        "trained_at": datetime.now(timezone.utc).isoformat(),
        "metrics": {
            "type_accuracy": acc_type,
            "type_f1": f1_type,
            "category_accuracy": acc_cat,
            "category_f1": f1_cat,
            "severity_accuracy": acc_sev,
            "severity_f1": f1_sev
        }
    }
    joblib.dump(bundle, HEADS_OUTPUT_PATH)
    print(f"\n      Saved ModernBERT Multi-Task Heads bundle to: {HEADS_OUTPUT_PATH}")

    # -------------------------------------------------------------------------
    # 5. PRINT CONFUSION MATRICES IN TERMINAL FOR VS CODE
    # -------------------------------------------------------------------------
    print("\n" + "=" * 80)
    print("  MODERNBERT - TASK 1: POLLUTION TYPE CONFUSION MATRIX (Air vs. Noise)")
    print("=" * 80)
    type_labels = ["Air", "Noise"]
    cm_type = confusion_matrix(y_type_test, pred_type, labels=type_labels)
    cm_type_df = pd.DataFrame(cm_type, index=[f"Actual_{l}" for l in type_labels], columns=[f"Pred_{l}" for l in type_labels])
    print(f"Accuracy: {acc_type * 100:.2f}% | Macro-F1: {f1_type:.4f}\n")
    print(cm_type_df.to_string())
    print("\nClassification Report:")
    print(classification_report(y_type_test, pred_type, labels=type_labels, digits=4))

    print("\n" + "=" * 80)
    print("  MODERNBERT - TASK 3: ENVIRONMENTAL SEVERITY CONFUSION MATRIX (Low, Med, High)")
    print("=" * 80)
    sev_labels = ["Low", "Medium", "High"]
    cm_sev = confusion_matrix(y_sev_test, pred_sev, labels=sev_labels)
    cm_sev_df = pd.DataFrame(cm_sev, index=[f"Actual_{l}" for l in sev_labels], columns=[f"Pred_{l}" for l in sev_labels])
    print(f"Accuracy: {acc_sev * 100:.2f}% | Macro-F1: {f1_sev:.4f}\n")
    print(cm_sev_df.to_string())
    print("\nClassification Report:")
    print(classification_report(y_sev_test, pred_sev, labels=sev_labels, digits=4))

    print("\n" + "=" * 80)
    print("  MODERNBERT - TASK 2: SOURCE CATEGORY CONFUSION MATRIX (21 Categories)")
    print("=" * 80)
    cat_labels = sorted(list(set(y_cat_test) | set(pred_cat)))
    cm_cat = confusion_matrix(y_cat_test, pred_cat, labels=cat_labels)
    print(f"Accuracy: {acc_cat * 100:.2f}% | Macro-F1: {f1_cat:.4f}\n")
    print("Summary Per-Class Metrics:")
    rep_cat = classification_report(y_cat_test, pred_cat, labels=cat_labels, output_dict=True, zero_division=0)
    summary_rows = []
    for cat in cat_labels:
        m = rep_cat.get(cat, {})
        summary_rows.append({
            "Category": cat[:38],
            "Precision": f"{m.get('precision', 0)*100:.1f}%",
            "Recall": f"{m.get('recall', 0)*100:.1f}%",
            "F1-Score": f"{m.get('f1-score', 0)*100:.1f}%",
            "Support": int(m.get('support', 0))
        })
    print(pd.DataFrame(summary_rows).to_string(index=False))

    # -------------------------------------------------------------------------
    # 6. GENERATE VISUAL CONFUSION MATRIX PLOTS FOR VS CODE
    # -------------------------------------------------------------------------
    print("\n[5/6] Generating ModernBERT publication-quality heatmaps and charts...")

    # Plot 1: Type Confusion Matrix
    plt.figure(figsize=(6, 5))
    sns.heatmap(cm_type, annot=True, fmt='d', cmap='Greens', cbar=True,
                xticklabels=type_labels, yticklabels=type_labels,
                annot_kws={"size": 14, "weight": "bold"})
    plt.title(f"ModernBERT Task 1: Pollution Type Confusion Matrix\nAccuracy: {acc_type*100:.2f}% | Macro-F1: {f1_type:.4f}",
              fontsize=12, pad=15, weight='bold', color='#1b4332')
    plt.xlabel("Predicted Type", fontsize=11, weight='bold')
    plt.ylabel("Actual Type", fontsize=11, weight='bold')
    plt.tight_layout()
    p_type = os.path.join(PLOTS_DIR, "modernbert_confusion_matrix_type.png")
    plt.savefig(p_type, dpi=300)
    plt.close()
    print(f"      Saved: {p_type}")

    # Plot 2: Severity Confusion Matrix
    plt.figure(figsize=(7, 6))
    sns.heatmap(cm_sev, annot=True, fmt='d', cmap='YlOrRd', cbar=True,
                xticklabels=sev_labels, yticklabels=sev_labels,
                annot_kws={"size": 13, "weight": "bold"})
    plt.title(f"ModernBERT Task 3: Severity Confusion Matrix\nAccuracy: {acc_sev*100:.2f}% | Macro-F1: {f1_sev:.4f}",
              fontsize=12, pad=15, weight='bold', color='#92400e')
    plt.xlabel("Predicted Severity", fontsize=11, weight='bold')
    plt.ylabel("Actual Severity", fontsize=11, weight='bold')
    plt.tight_layout()
    p_sev = os.path.join(PLOTS_DIR, "modernbert_confusion_matrix_severity.png")
    plt.savefig(p_sev, dpi=300)
    plt.close()
    print(f"      Saved: {p_sev}")

    # Plot 3: 21-Class Category Confusion Matrix
    plt.figure(figsize=(16, 14))
    short_cat = [c.replace("Air Pollution - ", "").replace("Noise", "").strip() for c in cat_labels]
    sns.heatmap(cm_cat, annot=True, fmt='d', cmap='Blues', cbar=True,
                xticklabels=short_cat, yticklabels=short_cat,
                annot_kws={"size": 9})
    plt.title(f"ModernBERT Task 2: Source Category Confusion Matrix (21 Classes)\nAccuracy: {acc_cat*100:.2f}% | Macro-F1: {f1_cat:.4f}",
              fontsize=14, pad=15, weight='bold', color='#1e3a8a')
    plt.xlabel("Predicted Source Category", fontsize=12, weight='bold')
    plt.ylabel("Actual Source Category", fontsize=12, weight='bold')
    plt.xticks(rotation=45, ha='right', fontsize=9)
    plt.yticks(rotation=0, fontsize=9)
    plt.tight_layout()
    p_cat = os.path.join(PLOTS_DIR, "modernbert_confusion_matrix_category.png")
    plt.savefig(p_cat, dpi=300)
    plt.close()
    print(f"      Saved: {p_cat}")

    # Plot 4: ModernBERT vs Baseline Model Comparison
    plt.figure(figsize=(9, 5))
    categories = ['Pollution Type', 'Source Category (21)', 'Severity Level']
    baseline_accs = [100.0, 94.86, 95.23]
    modernbert_accs = [acc_type * 100, acc_cat * 100, acc_sev * 100]

    x = np.arange(len(categories))
    width = 0.35

    fig, ax = plt.subplots(figsize=(9, 5))
    rects1 = ax.bar(x - width/2, baseline_accs, width, label='TF-IDF Baseline', color='#64748b')
    rects2 = ax.bar(x + width/2, modernbert_accs, width, label='ModernBERT (answerdotai)', color='#059669')

    ax.set_ylabel('Accuracy (%)', fontsize=11, weight='bold')
    ax.set_title('Comparative Benchmark: ModernBERT vs. Baseline Architecture', fontsize=12, weight='bold', pad=15)
    ax.set_xticks(x)
    ax.set_xticklabels(categories, fontsize=10, weight='bold')
    ax.set_ylim(80, 105)
    ax.legend(fontsize=10, loc='lower right')
    ax.grid(axis='y', linestyle='--', alpha=0.5)

    for rect in rects1:
        h = rect.get_height()
        ax.annotate(f'{h:.2f}%', xy=(rect.get_x() + rect.get_width()/2, h),
                    xytext=(0, 3), textcoords="offset points", ha='center', va='bottom', fontsize=9, weight='bold')
    for rect in rects2:
        h = rect.get_height()
        ax.annotate(f'{h:.2f}%', xy=(rect.get_x() + rect.get_width()/2, h),
                    xytext=(0, 3), textcoords="offset points", ha='center', va='bottom', fontsize=9, weight='bold', color='#065f46')

    plt.tight_layout()
    p_comp = os.path.join(PLOTS_DIR, "modernbert_vs_baseline_comparison.png")
    plt.savefig(p_comp, dpi=300)
    plt.close()
    print(f"      Saved: {p_comp}")

    # 7. Write Markdown Evaluation Report
    print(f"\n[6/6] Generating comprehensive Markdown Report: {REPORT_PATH}")
    with open(REPORT_PATH, "w", encoding="utf-8") as f:
        f.write(f"""# ModernBERT Multi-Task Evaluation Report & Confusion Matrices

This report details the architectural benchmark and confusion matrices for **ModernBERT** (`answerdotai/ModernBERT-base`) evaluated on **1,110 unseen test complaints** (20% held-out test split) from the Maharashtra Pollution Grievance Dataset.

---

## 1. Architectural Highlights of ModernBERT

- **Context Length**: Up to 8,192 tokens (compared to 512 in traditional BERT/RoBERTa).
- **Position Embeddings**: Rotary Positional Embeddings (RoPE) allowing flexible spatial representations.
- **Activation Functions**: GeGLU activations for improved gradient propagation.
- **Embedding Dimension**: 768-dimensional contextualized semantic representations.
- **Speed & Memory**: Highly optimized memory footprint and throughput.

---

## 2. Comparative Benchmark: ModernBERT vs. TF-IDF Baseline

| Evaluation Task | Target Classes | TF-IDF Baseline Acc | ModernBERT Acc | ModernBERT Macro-F1 |
| :--- | :--- | :--- | :--- | :--- |
| **Task 1: Pollution Type** | 2 (`Air`, `Noise`) | 100.00% | **{acc_type*100:.2f}%** | **{f1_type:.4f}** |
| **Task 2: Source Category** | 21 Source Categories | 94.86% | **{acc_cat*100:.2f}%** | **{f1_cat:.4f}** |
| **Task 3: Severity Level** | 3 (`Low`, `Medium`, `High`) | 95.23% | **{acc_sev*100:.2f}%** | **{f1_sev:.4f}** |

![ModernBERT vs Baseline Comparison](plots/modernbert_vs_baseline_comparison.png)

---

## 3. ModernBERT Confusion Matrices

### Task 1: Pollution Type (Air vs. Noise)
- **Accuracy:** {acc_type*100:.2f}%
- **Macro-F1 Score:** {f1_type:.4f}

```
{cm_type_df.to_string()}
```

![ModernBERT Pollution Type Confusion Matrix](plots/modernbert_confusion_matrix_type.png)

---

### Task 3: Environmental Severity (Low, Medium, High)
- **Accuracy:** {acc_sev*100:.2f}%
- **Macro-F1 Score:** {f1_sev:.4f}

```
{cm_sev_df.to_string()}
```

![ModernBERT Severity Confusion Matrix](plots/modernbert_confusion_matrix_severity.png)

---

### Task 2: Source Category (21 Categories)
- **Accuracy:** {acc_cat*100:.2f}%
- **Macro-F1 Score:** {f1_cat:.4f}

![ModernBERT Source Category Confusion Matrix](plots/modernbert_confusion_matrix_category.png)

---

## 4. Visualizations Viewable in VS Code:
- `ml/reports/plots/modernbert_confusion_matrix_type.png`
- `ml/reports/plots/modernbert_confusion_matrix_severity.png`
- `ml/reports/plots/modernbert_confusion_matrix_category.png`
- `ml/reports/plots/modernbert_vs_baseline_comparison.png`
- `ml/reports/plots/confusion_matrix_type.png`
- `ml/reports/plots/confusion_matrix_severity.png`
- `ml/reports/plots/confusion_matrix_category.png`
- `ml/reports/plots/model_performance_summary.png`
""")
    print(f"      Markdown Report successfully written to: {REPORT_PATH}")
    print("=" * 80)
    print("  MODERNBERT TRAINING AND EVALUATION COMPLETED SUCCESSFULLY!")
    print("=" * 80)

if __name__ == "__main__":
    main()
