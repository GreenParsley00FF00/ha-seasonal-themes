"""Gedeelde toestand en basisentiteit."""

from __future__ import annotations

from collections.abc import Callable, Mapping
from datetime import date
from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import callback
from homeassistant.helpers.device_registry import DeviceEntryType, DeviceInfo
from homeassistant.helpers.entity import Entity

from .const import AUTO, DOMAIN, GEEN, STANDAARD, SUB_VERJAARDAG, VERJAARDAG
from .datums import jarigen, thema_voor


def vul_aan(opties: Mapping[str, Any]) -> dict[str, dict[str, Any]]:
    """Vul niet-ingestelde opties aan met de standaard."""
    return {deel: {**basis, **opties.get(deel, {})} for deel, basis in STANDAARD.items()}


class Seizoen:
    """Houdt de keuzes bij en meldt wijzigingen."""

    def __init__(self, entry: ConfigEntry) -> None:
        self.keuze = AUTO
        self.effect = True
        self.rand = True
        self._luisteraars: list[Callable[[], None]] = []
        self._lees(entry)

    def _lees(self, entry: ConfigEntry) -> None:
        self.opties = vul_aan(entry.options)
        self._mensen = [
            dict(sub.data)
            for sub in entry.subentries.values()
            if sub.subentry_type == SUB_VERJAARDAG
        ]

    def jarigen(self, dag: date) -> list[dict[str, Any]]:
        """Wie is er op deze dag jarig?"""
        return jarigen(dag, self._mensen)

    def actief(self, dag: date) -> str:
        """Geef het thema dat nu getoond moet worden."""
        if self.keuze == GEEN:
            return GEEN
        # Een verjaardag gaat altijd voor, ook als er een vast thema gekozen is.
        if self.jarigen(dag):
            return VERJAARDAG
        return thema_voor(dag, self.opties) if self.keuze == AUTO else self.keuze

    @callback
    def luister(self, functie: Callable[[], None]) -> Callable[[], None]:
        """Meld een luisteraar aan; geeft de afmeldfunctie terug."""
        self._luisteraars.append(functie)
        return lambda: self._luisteraars.remove(functie)

    @callback
    def zet(self, veld: str, waarde: str | bool) -> None:
        """Wijzig een keuze en meld dat."""
        setattr(self, veld, waarde)
        self._meld()

    @callback
    def ververs(self, entry: ConfigEntry) -> None:
        """Neem gewijzigde instellingen over."""
        self._lees(entry)
        self._meld()

    @callback
    def _meld(self) -> None:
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
