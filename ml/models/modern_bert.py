import os
import sys
import torch
import numpy as np
import joblib
from typing import List, Dict, Any, Union
from transformers import AutoTokenizer, AutoModel

MODEL_NAME = "answerdotai/ModernBERT-base"
HEADS_REGISTRY_PATH = os.path.join(os.path.dirname(__file__), "..", "model_registry", "modern_bert_heads.joblib")

class ModernBERTFeatureExtractor:
    """
    Feature extractor leveraging ModernBERT (answerdotai/ModernBERT-base).
    Extracts 768-dimensional contextualized dense representations with Rotary Positional Embeddings.
    """
    def __init__(self, model_name: str = MODEL_NAME, device: str = None):
        self.model_name = model_name
        if device is None:
            self.device = "cuda" if torch.cuda.is_available() else "cpu"
        else:
            self.device = device

        print(f"[ModernBERT] Initializing {self.model_name} on device: {self.device}")
        self.tokenizer = AutoTokenizer.from_pretrained(self.model_name)
        self.model = AutoModel.from_pretrained(self.model_name)
        self.model.to(self.device)
        self.model.eval()

    def mean_pooling(self, model_output, attention_mask):
        """Mean pooling - take attention mask into account for correct averaging"""
        token_embeddings = model_output[0]  # First element of model_output contains all token embeddings
        input_mask_expanded = attention_mask.unsqueeze(-1).expand(token_embeddings.size()).float()
        return torch.sum(token_embeddings * input_mask_expanded, 1) / torch.clamp(input_mask_expanded.sum(1), min=1e-9)

    def encode(self, texts: Union[str, List[str]], batch_size: int = 32, max_length: int = 256) -> np.ndarray:
        """
        Encode a list of text complaints into dense ModernBERT embeddings (768-dim).
        """
        if isinstance(texts, str):
            texts = [texts]
        elif isinstance(texts, np.ndarray):
            texts = texts.tolist()
        else:
            texts = list(texts)

        texts = [str(t) for t in texts]

        all_embeddings = []
        total = len(texts)
        with torch.no_grad():
            for i in range(0, total, batch_size):
                batch_texts = texts[i:i + batch_size]
                if (i // batch_size) % 20 == 0 or i + len(batch_texts) >= total:
                    print(f"        [ModernBERT] Encoded {min(i + len(batch_texts), total):,}/{total:,} complaints...")

                encoded_input = self.tokenizer(
                    batch_texts,
                    padding=True,
                    truncation=True,
                    max_length=max_length,
                    return_tensors='pt'
                ).to(self.device)

                model_output = self.model(**encoded_input)
                # ModernBERT representations via mean pooling over active tokens
                embeddings = self.mean_pooling(model_output, encoded_input['attention_mask'])
                # L2 normalize embeddings
                embeddings = torch.nn.functional.normalize(embeddings, p=2, dim=1)
                all_embeddings.append(embeddings.cpu().numpy())

        return np.vstack(all_embeddings)


class ModernBERTMultiTaskModel:
    """
    Multi-Task ModernBERT Classifier.
    Predicts:
      1. Pollution Type (Air vs. Noise)
      2. Source Category (21 Categories)
      3. Environmental Severity (Low, Medium, High)
    """
    def __init__(self, extractor: ModernBERTFeatureExtractor = None, heads_path: str = None):
        self.extractor = extractor
        self.heads_path = heads_path or HEADS_REGISTRY_PATH
        self.bundle = None
        self._load_heads()

    def _load_heads(self):
        if os.path.exists(self.heads_path):
            try:
                self.bundle = joblib.load(self.heads_path)
                print(f"[ModernBERT] Loaded trained classifier heads from: {self.heads_path}")
            except Exception as e:
                print(f"[ModernBERT] Could not load classifier heads: {e}")
                self.bundle = None

    def predict(self, text: str) -> Dict[str, Any]:
        """
        Runs multi-task inference using ModernBERT contextual embeddings.
        """
        if self.bundle is None:
            raise RuntimeError("ModernBERT classifier heads not loaded. Train them first with train_modern_bert.py")

        if self.extractor is None:
            self.extractor = ModernBERTFeatureExtractor()

        # Extract 768-dim dense semantic embedding
        embedding = self.extractor.encode([text])

        head_type = self.bundle['head_type']
        head_cat = self.bundle['head_category']
        head_sev = self.bundle['head_severity']

        # Task 1: Type
        probs_type = head_type.predict_proba(embedding)[0]
        idx_type = np.argmax(probs_type)
        pred_type = head_type.classes_[idx_type]
        conf_type = float(probs_type[idx_type])

        # Task 2: Category
        probs_cat = head_cat.predict_proba(embedding)[0]
        idx_cat = np.argmax(probs_cat)
        pred_cat = head_cat.classes_[idx_cat]
        conf_cat = float(probs_cat[idx_cat])

        # Task 3: Severity
        probs_sev = head_sev.predict_proba(embedding)[0]
        idx_sev = np.argmax(probs_sev)
        pred_sev = head_sev.classes_[idx_sev]
        conf_sev = float(probs_sev[idx_sev])

        return {
            "predicted_type": pred_type,
            "type_confidence": round(conf_type, 4),
            "predicted_category": pred_cat,
            "category_confidence": round(conf_cat, 4),
            "predicted_severity": pred_sev,
            "severity_confidence": round(conf_sev, 4),
            "model_architecture": "ModernBERT-base (answerdotai) + Multi-Task Calibrated Heads",
            "embedding_dim": 768
        }
