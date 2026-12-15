"""Gedeelde toestand en basisentiteit."""

from __future__ import annotations

from collections.abc import Callable
from datetime import date

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import callback
from homeassistant.helpers.device_registry import DeviceEntryType, DeviceInfo
from homeassistant.helpers.entity import Entity

from .const import AUTO, DOMAIN, GEEN, PERIODES


def thema_voor(dag: date) -> str:
    """Geef het thema dat bij een datum hoort."""
    nu = (dag.month, dag.day)
    for thema, (begin, eind) in PERIODES.items():
        if begin <= eind:
            actief = begin <= nu <= eind
        else:  # periode loopt over de jaarwisseling
            actief = nu >= begin or nu <= eind
        if actief:
            return thema
    return GEEN


class Seizoen:
    """Houdt de keuzes bij en meldt wijzigingen."""

    def __init__(self) -> None:
        self.keuze = AUTO
        self.sneeuw = True
        self.lampjes = True
        self._luisteraars: list[Callable[[], None]] = []

    def actief(self, dag: date) -> str:
        """Geef het thema dat nu getoond moet worden."""
        return thema_voor(dag) if self.keuze == AUTO else self.keuze

    @callback
    def luister(self, functie: Callable[[], None]) -> Callable[[], None]:
        """Meld een luisteraar aan; geeft de afmeldfunctie terug."""
        self._luisteraars.append(functie)
        return lambda: self._luisteraars.remove(functie)

    @callback
    def zet(self, veld: str, waarde: str | bool) -> None:
        """Wijzig een keuze en meld dat."""
        setattr(self, veld, waarde)
        for functie in list(self._luisteraars):
            functie()


class SeizoenEntiteit(Entity):
    """Basis voor alle entiteiten van deze integratie."""

    _attr_has_entity_name = True
    _attr_should_poll = False

    def __init__(self, entry: ConfigEntry, sleutel: str, naam: str, icoon: str) -> None:
        self.seizoen: Seizoen = entry.runtime_data
        self._attr_unique_id = f"{entry.entry_id}_{sleutel}"
        self._attr_name = naam
        self._attr_icon = icoon
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, entry.entry_id)},
            name="Seizoensthemas",
            entry_type=DeviceEntryType.SERVICE,
        )
