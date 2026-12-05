# ModernBERT Multi-Task Evaluation Report & Confusion Matrices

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
| **Task 1: Pollution Type** | 2 (`Air`, `Noise`) | 100.00% | **100.00%** | **1.0000** |
| **Task 2: Source Category** | 21 Source Categories | 94.86% | **86.40%** | **0.8144** |
| **Task 3: Severity Level** | 3 (`Low`, `Medium`, `High`) | 95.23% | **95.14%** | **0.9518** |

![ModernBERT vs Baseline Comparison](plots/modernbert_vs_baseline_comparison.png)

---

## 3. ModernBERT Confusion Matrices

### Task 1: Pollution Type (Air vs. Noise)
- **Accuracy:** 100.00%
- **Macro-F1 Score:** 1.0000

```
              Pred_Air  Pred_Noise
Actual_Air         709           0
Actual_Noise         0         401
```

![ModernBERT Pollution Type Confusion Matrix](plots/modernbert_confusion_matrix_type.png)

---

### Task 3: Environmental Severity (Low, Medium, High)
- **Accuracy:** 95.14%
- **Macro-F1 Score:** 0.9518

```
               Pred_Low  Pred_Medium  Pred_High
Actual_Low          351           17          0
Actual_Medium         9          360          9
Actual_High           0           19        345
```

![ModernBERT Severity Confusion Matrix](plots/modernbert_confusion_matrix_severity.png)

---

### Task 2: Source Category (21 Categories)
- **Accuracy:** 86.40%
- **Macro-F1 Score:** 0.8144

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
