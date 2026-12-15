"""Constanten voor Seizoensthemas."""

DOMAIN = "seizoensthemas"
VERSION = "0.2.1"  # gelijk houden met manifest.json; ververst ook de browsercache

URL_BASE = "/seizoensthemas_static"
JS_URL = f"{URL_BASE}/seizoensthemas.js?v={VERSION}"

AUTO = "Automatisch"
GEEN = "Geen"
KERST = "Kerst"
OPTIES = [AUTO, GEEN, KERST]

# Thema -> (begin, eind) als (maand, dag), beide inbegrepen.
PERIODES = {KERST: ((12, 6), (1, 6))}
