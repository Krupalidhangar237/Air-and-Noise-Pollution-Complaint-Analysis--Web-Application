import pytest
from ml.inference.predictor import predictor

def test_high_confidence_generator_not_flagged():
    """Valid high-confidence complaint should NOT be flagged for manual review."""
    text = "A diesel generator operating near commercial buildings releases smoke into the surrounding area."
    res = predictor.predict(text)
    assert res["predicted_type"] == "Air"
    assert res["category_confidence"] >= 0.65
    assert res["type_confidence"] >= 0.60
    assert res["requires_manual_review"] is False
    assert len(res["uncertainty_reasons"]) == 0

def test_high_confidence_traffic_honking_not_flagged():
    """Valid high-confidence noise complaint should NOT be flagged for manual review."""
    text = "Traffic honking and vehicle noise at the intersection continuously creates extreme disturbance."
    res = predictor.predict(text)
    assert res["predicted_type"] == "Noise"
    assert res["predicted_category"] == "Vehicular Noise / Traffic Honking"
    assert res["category_confidence"] >= 0.65
    assert res["requires_manual_review"] is False
    assert len(res["uncertainty_reasons"]) == 0

def test_short_ambiguous_text_flagged():
    """Complaint text under 15 characters must be flagged for manual review."""
    text = "noise near me"
    res = predictor.predict(text)
    assert res["requires_manual_review"] is True
    assert any("too short" in r.lower() or "<15" in r for r in res["uncertainty_reasons"])

def test_low_category_confidence_flagged():
    """Ambiguous complaint where category confidence falls below 65% must be flagged with reason."""
    text = "Dark toxic smoke from boiler chimney entering residential buildings continuously."
    res = predictor.predict(text)
    # This text divides probability across PM2.5, SO2, NO2 (< 65%)
    assert res["category_confidence"] < 0.65
    assert res["requires_manual_review"] is True
    assert any("Source Category" in r for r in res["uncertainty_reasons"])
