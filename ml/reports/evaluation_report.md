# Machine Learning Model Evaluation Report

**Model Version:** `v1.0.0`  
**Evaluation Date:** 2026-10-28T16:15:22.214401+00:00  
**Architecture:** TF-IDF (1-2 ngrams, 15,000 features) + Calibrated Multi-Task Logistic Classifiers  
**Dataset:** `Air_Noise_Pollution_Dataset_New.csv` (5549 total records)  
**Split:** Train = 4439 (80%), Held-Out Test = 1110 (20%, Stratified)  

---

## 1. Executive Summary & Measured Benchmark Metrics

All metrics reported below were computed strictly on the held-out test set (1,110 unseen complaints) that was isolated before any feature fitting or model training.

| Prediction Task | Classes | Test Accuracy | Macro-Precision | Macro-Recall | Macro-F1 Score |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1. Pollution Type** (Air vs Noise) | 2 | **100.00%** | 100.00% | 100.00% | **100.00%** |
| **2. Source Category** | 21 | **94.86%** | 94.46% | 95.16% | **94.70%** |
| **3. Severity Level** (Low/Med/High) | 3 | **95.23%** | 95.37% | 95.22% | **95.27%** |

---

## 2. Uncertainty Handling & Manual Review Trigger

- **Calibrated Confidence Threshold:** `0.65`
- **Proportion Flagged on Test Set:** `4.77%`
- **Policy:** When a live citizen complaint produces a maximum class probability lower than the uncertainty threshold on any of the three outputs, the backend saves the complaint, sets `requires_manual_review = True`, and dispatches it directly to the administrator review queue.

---

## 3. Detailed Per-Class Breakdown

### Task 1: Pollution Type Breakdown

| Class | Precision | Recall | F1-Score | Support |
| :--- | :--- | :--- | :--- | :--- |
| Air | 100.00% | 100.00% | 100.00% | 709.0 |
| Noise | 100.00% | 100.00% | 100.00% | 401.0 |

### Task 2: Source Category Breakdown (21 Classes)

| Source Category | Mapped Physical Source | Precision | Recall | F1-Score | Support |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Air Pollution - CO | Vehicle idling / Incomplete combustion | 92.23% | 94.06% | 93.14% | 101.0 |
| Air Pollution - NH3 | Garbage burning / Waste decomposition | 94.95% | 93.07% | 94.00% | 101.0 |
| Air Pollution - NO2 | Traffic congestion / Vehicle emissions | 91.18% | 92.08% | 91.63% | 101.0 |
| Air Pollution - OZONE | Industrial fumes / Photochemical smog | 100.00% | 97.06% | 98.51% | 102.0 |
| Air Pollution - PM10 | Construction dust / Road dust | 96.00% | 94.12% | 95.05% | 102.0 |
| Air Pollution - PM2.5 | Vehicle exhaust / Diesel emissions | 94.17% | 96.04% | 95.10% | 101.0 |
| Air Pollution - SO2 | Factory or industrial emissions | 93.20% | 95.05% | 94.12% | 101.0 |
| Barking Dogs / Animal Noise | Barking Dogs / Animal Noise | 100.00% | 95.24% | 97.56% | 21.0 |
| Construction Noise | Construction Noise | 97.30% | 94.74% | 96.00% | 38.0 |
| Drilling / Renovation Noise | Drilling / Renovation Noise | 84.62% | 91.67% | 88.00% | 12.0 |
| Firecracker Noise | Firecracker Noise | 100.00% | 89.47% | 94.44% | 19.0 |
| Garbage Collection Vehicle Noise | Garbage Collection Vehicle Noise | 81.25% | 100.00% | 89.66% | 13.0 |
| Generator Noise | Generator Noise | 93.33% | 100.00% | 96.55% | 28.0 |
| Industrial / Factory Noise | Industrial / Factory Noise | 100.00% | 93.75% | 96.77% | 32.0 |
| Late Night Party / Event Noise | Late Night Party / Event Noise | 90.00% | 100.00% | 94.74% | 36.0 |
| Loudspeaker / DJ Noise | Loudspeaker / DJ Noise | 100.00% | 96.30% | 98.11% | 54.0 |
| Public Address System Noise | Public Address System Noise | 85.00% | 89.47% | 87.18% | 19.0 |
| Railway / Metro Construction Noise | Railway / Metro Construction Noise | 100.00% | 100.00% | 100.00% | 13.0 |
| Religious Gathering Noise | Religious Gathering Noise | 94.29% | 91.67% | 92.96% | 36.0 |
| Street Vendor / Market Noise | Street Vendor / Market Noise | 96.15% | 100.00% | 98.04% | 25.0 |
| Vehicular Noise / Traffic Honking | Vehicular Noise / Traffic Honking | 100.00% | 94.55% | 97.20% | 55.0 |

### Task 3: Severity Breakdown

| Severity Level | Precision | Recall | F1-Score | Support |
| :--- | :--- | :--- | :--- | :--- |
| Low | 97.51% | 95.65% | 96.57% | 368.0 |
| Medium | 91.14% | 95.24% | 93.14% | 378.0 |
| High | 97.46% | 94.78% | 96.10% | 364.0 |

---

## 4. Limitations & Failure Mode Analysis

1. **Lexical Overlap in Hybrid Noise Sources:** Complaints describing construction noise versus demolition drilling exhibit partial lexical overlap ('drill', 'heavy machine', 'worker'). The model distinguishes these based on secondary context terms like 'apartment' vs 'piling'.
2. **Pollutant vs. Source Duality:** In Air complaints, the dataset labels are based on pollutant sensors (`Air Pollution - PM2.5`, etc.), but citizen texts describe physical causes ('diesel exhaust', 'smoke from garbage'). Our physical source mapping bridges this gap for departmental routing.
3. **Short Uninformative Complaints:** Extremely brief complaints (< 15 characters, e.g. 'bad smell here') yield low model confidence and are correctly caught by our uncertainty threshold (`requires_manual_review = True`).

## 5. Model Deployment Strategy

- The trained bundle is serialized as `pollution_models.joblib`.
- Fast, thread-safe inference is executed during complaint submission with an average latency under 15ms.
- Live predictions are stored alongside the model version tag `v1.0.0` for full traceability.