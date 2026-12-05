"""
Category taxonomy and physical source mapping module.
Harmonizes chemical pollutant labels with physical environmental sources.
"""

# Grounded Physical Source Mapping for Air Pollution categories
AIR_CATEGORY_SOURCE_MAPPING = {
    "Air Pollution - PM2.5": "Vehicle exhaust / Diesel emissions",
    "Air Pollution - PM10": "Construction dust / Road dust",
    "Air Pollution - SO2": "Factory or industrial emissions",
    "Air Pollution - NO2": "Traffic congestion / Vehicle emissions",
    "Air Pollution - CO": "Vehicle idling / Incomplete combustion",
    "Air Pollution - NH3": "Garbage burning / Waste decomposition",
    "Air Pollution - OZONE": "Industrial fumes / Photochemical smog"
}

# Standard Noise Source Categories (Direct from dataset)
NOISE_CATEGORIES = [
    "Vehicular Noise / Traffic Honking",
    "Loudspeaker / DJ Noise",
    "Construction Noise",
    "Industrial / Factory Noise",
    "Generator Noise",
    "Late Night Party / Event Noise",
    "Drilling / Renovation Noise",
    "Barking Dogs / Animal Noise",
    "Air Conditioner / Cooler Noise",
    "Religious Gathering Noise",
    "Street Vendor / Market Noise",
    "Public Address System Noise",
    "Firecrackers Noise",
    "Railway / Metro Construction Noise"
]

def map_category_to_physical_source(category: str) -> str:
    """Returns the physical environmental source for a given complaint category."""
    if category in AIR_CATEGORY_SOURCE_MAPPING:
        return AIR_CATEGORY_SOURCE_MAPPING[category]
    return category

def get_all_target_categories():
    """Returns the list of 21 canonical categories present in the dataset."""
    return list(AIR_CATEGORY_SOURCE_MAPPING.keys()) + NOISE_CATEGORIES
