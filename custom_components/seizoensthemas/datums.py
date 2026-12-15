"""Rekenen met terugkerende datums (dag-maand)."""

from __future__ import annotations

from collections.abc import Mapping
from datetime import date
import re
from typing import Any

from .const import CONF_AUTOMATISCH, CONF_TOT, CONF_VAN, GEEN, THEMAS

_DATUM = re.compile(r"^\s*(\d{1,2})\s*[-/. ]\s*(\d{1,2})\s*$")
_SCHRIKKELJAAR = 2024  # zodat 29-02 ook geldig is


def lees_datum(tekst: str) -> tuple[int, int]:
    """Maak van "6-12" (maand, dag); ValueError als het geen datum is."""
    if not (gevonden := _DATUM.match(tekst)):
        raise ValueError(tekst)
    dag, maand = int(gevonden[1]), int(gevonden[2])
    date(_SCHRIKKELJAAR, maand, dag)
    return maand, dag


def netjes(tekst: str) -> str:
    """Schrijf een datum altijd als dd-mm."""
    maand, dag = lees_datum(tekst)
    return f"{dag:02d}-{maand:02d}"


def _dagnummer(maand: int, dag: int) -> int:
    return date(_SCHRIKKELJAAR, maand, dag).timetuple().tm_yday


def thema_voor(dag: date, opties: Mapping[str, Mapping[str, Any]]) -> str:
    """Geef het thema voor een datum; bij overlap wint de kortste periode."""
    nu = _dagnummer(dag.month, dag.day)
    beste: tuple[int, str] | None = None
    for sleutel, naam in THEMAS.items():
        if not opties[sleutel][CONF_AUTOMATISCH]:
            continue
        van = _dagnummer(*lees_datum(opties[sleutel][CONF_VAN]))
        tot = _dagnummer(*lees_datum(opties[sleutel][CONF_TOT]))
        lengte = (tot - van) % 366  # klopt ook over de jaarwisseling heen
        if (nu - van) % 366 <= lengte and (beste is None or lengte < beste[0]):
            beste = (lengte, naam)
    return beste[1] if beste else GEEN
