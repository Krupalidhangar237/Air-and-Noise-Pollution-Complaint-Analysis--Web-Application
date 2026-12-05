# Model Evaluation & Confusion Matrices

This report details the measured performance, classification reports, and confusion matrices evaluated on the **1,110 held-out test records** (20% stratified sample) from the Maharashtra Pollution Grievance Dataset.

---

## 1. Summary Performance Across Tasks

| Evaluation Task | Target Output Classes | Test Accuracy | Macro-Precision | Macro-Recall | Macro-F1 Score |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Task 1: Pollution Type** | 2 (`Air`, `Noise`) | **100.00%** | 100.00% | 100.00% | **1.0000** |
| **Task 2: Source Category** | 21 Source Categories | **94.86%** | 94.46% | 95.16% | **0.9470** |
| **Task 3: Environmental Severity** | 3 (`Low`, `Medium`, `High`) | **95.23%** | 95.37% | 95.22% | **0.9527** |

![Model Performance Summary](plots/model_performance_summary.png)

---

## 2. Task 1: Pollution Type (Air vs. Noise)

- **Test Accuracy:** 100.00%
- **Macro-F1 Score:** 1.0000

```
              Pred_Air  Pred_Noise
Actual_Air         709           0
Actual_Noise         0         401
```

![Task 1 Confusion Matrix](plots/confusion_matrix_type.png)

---

## 3. Task 3: Environmental Severity (Low, Medium, High)

- **Test Accuracy:** 95.23%
- **Macro-F1 Score:** 0.9527

```
               Pred_Low  Pred_Medium  Pred_High
Actual_Low          352           16          0
Actual_Medium         9          360          9
Actual_High           0           19        345
```

![Task 3 Confusion Matrix](plots/confusion_matrix_severity.png)

---

## 4. Task 2: Source Category (21 Classes)

- **Test Accuracy:** 94.86%
- **Macro-F1 Score:** 0.9470

![Task 2 Confusion Matrix](plots/confusion_matrix_category.png)

---

## 5. Visualizations Saved in VS Code:
- `ml/reports/plots/confusion_matrix_type.png`
- `ml/reports/plots/confusion_matrix_category.png`
- `ml/reports/plots/confusion_matrix_severity.png`
- `ml/reports/plots/model_performance_summary.png`
