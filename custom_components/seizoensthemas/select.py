"""Keuzelijst voor het thema."""

from __future__ import annotations

from homeassistant.components.select import SelectEntity
from homeassistant.helpers.restore_state import RestoreEntity

from .const import OPTIES
from .model import SeizoenEntiteit


async def async_setup_entry(hass, entry, async_add_entities) -> None:
    """Maak de keuzelijst."""
    async_add_entities([ThemaKeuze(entry)])


class ThemaKeuze(SeizoenEntiteit, SelectEntity, RestoreEntity):
    """Automatisch, Geen of een vast thema."""

    _attr_options = OPTIES

    def __init__(self, entry) -> None:
        super().__init__(entry, "thema", "Thema", "mdi:pine-tree")

    @property
    def current_option(self) -> str:
        return self.seizoen.keuze

    async def async_added_to_hass(self) -> None:
        await super().async_added_to_hass()
        vorige = await self.async_get_last_state()
        if vorige and vorige.state in OPTIES:
            self.seizoen.zet("keuze", vorige.state)

    async def async_select_option(self, option: str) -> None:
        self.seizoen.zet("keuze", option)
        self.async_write_ha_state()
