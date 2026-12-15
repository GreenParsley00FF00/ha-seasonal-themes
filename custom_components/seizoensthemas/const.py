"""Constanten voor Seizoensthemas."""

DOMAIN = "seizoensthemas"
VERSION = "0.3.0"  # gelijk houden met manifest.json; ververst ook de browsercache

URL_BASE = "/seizoensthemas_static"
JS_URL = f"{URL_BASE}/seizoensthemas.js?v={VERSION}"

AUTO = "Automatisch"
GEEN = "Geen"

# Sleutel in de instellingen -> naam in de keuzelijst (en in de JavaScript-laag).
THEMAS = {
    "kerst": "Kerst",
    "oud_en_nieuw": "Oud en nieuw",
}
OPTIES = [AUTO, GEEN, *THEMAS.values()]

CONF_ALGEMEEN = "algemeen"
CONF_AUTOMATISCH = "automatisch"
CONF_VAN = "van"
CONF_TOT = "tot"
CONF_HOEVEELHEID = "hoeveelheid"
CONF_KLEUREN = "kleuren"
CONF_ACHTERGROND = "achtergrond"
CONF_ONDERRAND = "onderrand"
HOEVEELHEDEN = ["rustig", "normaal", "druk"]

# Datums zijn dag-maand, elk jaar opnieuw, begin en eind inbegrepen.
STANDAARD = {
    CONF_ALGEMEEN: {
        CONF_HOEVEELHEID: "normaal",
        CONF_KLEUREN: True,
        CONF_ACHTERGROND: True,
        CONF_ONDERRAND: True,
    },
    "kerst": {CONF_AUTOMATISCH: True, CONF_VAN: "06-12", CONF_TOT: "06-01"},
    "oud_en_nieuw": {CONF_AUTOMATISCH: True, CONF_VAN: "31-12", CONF_TOT: "01-01"},
}
