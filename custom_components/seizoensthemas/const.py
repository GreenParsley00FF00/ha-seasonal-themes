"""Constanten voor Seizoensthemas."""

DOMAIN = "seizoensthemas"
VERSION = "0.5.1"  # gelijk houden met manifest.json; ververst ook de browsercache

URL_BASE = "/seizoensthemas_static"
JS_URL = f"{URL_BASE}/seizoensthemas.js?v={VERSION}"

AUTO = "Automatisch"
GEEN = "Geen"

# Sleutel in de instellingen -> naam in de keuzelijst (en in de JavaScript-laag).
THEMAS = {
    "valentijn": "Valentijn",
    "carnaval": "Carnaval",
    "lente": "Lente",
    "pasen": "Pasen",
    "koningsdag": "Koningsdag",
    "zomer": "Zomer",
    "herfst": "Herfst",
    "halloween": "Halloween",
    "sinterklaas": "Sinterklaas",
    "winter": "Winter",
    "kerst": "Kerst",
    "oud_en_nieuw": "Oud en nieuw",
}
# Feestdagen waarvan de datum wordt uitgerekend: eerste en laatste dag, geteld vanaf
# eerste paasdag of Koningsdag. Carnaval is zondag t/m dinsdag, Pasen beide paasdagen.
BEREKEND = {"carnaval": (-49, -47), "pasen": (0, 1), "koningsdag": (0, 0)}

# Heeft geen periode: gaat aan op de dag dat iemand uit de lijst jarig is.
VERJAARDAG = "Verjaardag"
SUB_VERJAARDAG = "verjaardag"
CONF_NAAM = "naam"
CONF_DATUM = "datum"

OPTIES = [AUTO, GEEN, VERJAARDAG, *THEMAS.values()]

CONF_ALGEMEEN = "algemeen"
CONF_AUTOMATISCH = "automatisch"
CONF_VAN = "van"
CONF_TOT = "tot"
CONF_EERDER = "eerder"
CONF_LATER = "later"
CONF_HOEVEELHEID = "hoeveelheid"
CONF_KLEUREN = "kleuren"
CONF_ACHTERGROND = "achtergrond"
CONF_ONDERRAND = "onderrand"
CONF_RUIMTE = "ruimte"
CONF_RUST_NA = "rust_na"  # minuten zonder aanraking tot de beweging stilstaat; 0 = nooit
HOEVEELHEDEN = ["rustig", "normaal", "druk"]

# Datums zijn dag-maand, elk jaar opnieuw, begin en eind inbegrepen.
STANDAARD = {
    CONF_ALGEMEEN: {
        CONF_HOEVEELHEID: "normaal",
        CONF_KLEUREN: True,
        CONF_ACHTERGROND: True,
        CONF_ONDERRAND: True,
        CONF_RUIMTE: True,
        CONF_RUST_NA: 5,
    },
    "valentijn": {CONF_AUTOMATISCH: True, CONF_VAN: "14-02", CONF_TOT: "14-02"},
    "carnaval": {CONF_AUTOMATISCH: True, CONF_EERDER: 2, CONF_LATER: 0},
    "pasen": {CONF_AUTOMATISCH: True, CONF_EERDER: 7, CONF_LATER: 0},
    "koningsdag": {CONF_AUTOMATISCH: True, CONF_EERDER: 0, CONF_LATER: 0},
    # Seizoenen: twee dagen rond de wisseling.
    "lente": {CONF_AUTOMATISCH: True, CONF_VAN: "20-03", CONF_TOT: "21-03"},
    "zomer": {CONF_AUTOMATISCH: True, CONF_VAN: "21-06", CONF_TOT: "22-06"},
    "herfst": {CONF_AUTOMATISCH: True, CONF_VAN: "22-09", CONF_TOT: "23-09"},
    "winter": {CONF_AUTOMATISCH: True, CONF_VAN: "21-12", CONF_TOT: "22-12"},
    "halloween": {CONF_AUTOMATISCH: True, CONF_VAN: "24-10", CONF_TOT: "31-10"},
    "sinterklaas": {CONF_AUTOMATISCH: True, CONF_VAN: "15-11", CONF_TOT: "05-12"},
    "kerst": {CONF_AUTOMATISCH: True, CONF_VAN: "06-12", CONF_TOT: "06-01"},
    "oud_en_nieuw": {CONF_AUTOMATISCH: True, CONF_VAN: "31-12", CONF_TOT: "01-01"},
}
