"""Rekenen met periodes: vaste datums (dag-maand) en feestdagen rond Pasen."""

from __future__ import annotations

from collections.abc import Mapping
from datetime import date, timedelta
import re
from typing import Any

from .const import (
    BEREKEND,
    CONF_AUTOMATISCH,
    CONF_EERDER,
    CONF_LATER,
    CONF_TOT,
    CONF_VAN,
    GEEN,
    THEMAS,
)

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


def eerste_paasdag(jaar: int) -> date:
    """Bereken eerste paasdag (gregoriaanse kalender)."""
    a = jaar % 19
    b, c = divmod(jaar, 100)
    d, e = divmod(b, 4)
    g = (8 * b + 13) // 25
    h = (19 * a + b - d - g + 15) % 30
    i, k = divmod(c, 4)
    m = (a + 11 * h) // 319
    r = (2 * e + 2 * i - k - h + m + 32) % 7
    maand = (h - m + r + 90) // 25
    return date(jaar, maand, (h - m + r + maand + 19) % 32)


def berekende_periode(
    thema: str, jaar: int, instelling: Mapping[str, Any]
) -> tuple[date, date]:
    """Eerste en laatste dag van een feest dat met Pasen meeschuift."""
    pasen = eerste_paasdag(jaar)
    begin, eind = BEREKEND[thema]
    return (
        pasen + timedelta(days=begin - int(instelling[CONF_EERDER])),
        pasen + timedelta(days=eind + int(instelling[CONF_LATER])),
    )


def komende_periode(
    thema: str, dag: date, instelling: Mapping[str, Any]
) -> tuple[date, date]:
    """De lopende of eerstvolgende periode van een berekend feest."""
    van, tot = berekende_periode(thema, dag.year, instelling)
    if tot < dag:
        van, tot = berekende_periode(thema, dag.year + 1, instelling)
    return van, tot


def _lengte_als_actief(
    thema: str, dag: date, instelling: Mapping[str, Any]
) -> int | None:
    """Lengte van de periode als de dag erin valt, anders None."""
    if thema in BEREKEND:
        van, tot = berekende_periode(thema, dag.year, instelling)
        return (tot - van).days if van <= dag <= tot else None
    nu = _dagnummer(dag.month, dag.day)
    begin = _dagnummer(*lees_datum(instelling[CONF_VAN]))
    eind = _dagnummer(*lees_datum(instelling[CONF_TOT]))
    lengte = (eind - begin) % 366  # klopt ook over de jaarwisseling heen
    return lengte if (nu - begin) % 366 <= lengte else None


def thema_voor(dag: date, opties: Mapping[str, Mapping[str, Any]]) -> str:
    """Geef het thema voor een datum; bij overlap wint de kortste periode."""
    actief = [
        (lengte, naam)
        for sleutel, naam in THEMAS.items()
        if opties[sleutel][CONF_AUTOMATISCH]
        and (lengte := _lengte_als_actief(sleutel, dag, opties[sleutel])) is not None
    ]
    return min(actief, key=lambda x: x[0])[1] if actief else GEEN
