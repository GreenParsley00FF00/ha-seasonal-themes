"""Sensor met het actieve thema; de JavaScript-laag leest deze uit."""

from __future__ import annotations

from typing import Any

from homeassistant.components.sensor import SensorEntity
from homeassistant.core import callback
from homeassistant.helpers.event import async_track_time_change
from homeassistant.util import dt as dt_util

from .const import CONF_ALGEMEEN
from .model import SeizoenEntiteit


async def async_setup_entry(hass, entry, async_add_entities) -> None:
    """Maak de sensor."""
    async_add_entities([ActiefThema(entry)])


class ActiefThema(SeizoenEntiteit, SensorEntity):
    """Het thema dat nu op de schermen staat."""

    def __init__(self, entry) -> None:
        super().__init__(entry, "actief", "Actief thema", "mdi:palette")

    @property
    def native_value(self) -> str:
        return self.seizoen.actief(dt_util.now().date())

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        return {
            "seizoensthemas": True,  # herkenningspunt, ook na hernoemen
            "effect": self.seizoen.effect,
            "rand": self.seizoen.rand,
            "jarigen": self.seizoen.jarigen(dt_util.now().date()),
            **self.seizoen.opties[CONF_ALGEMEEN],
        }

    async def async_added_to_hass(self) -> None:
        await super().async_added_to_hass()
        self.async_on_remove(self.seizoen.luister(self.async_write_ha_state))
        self.async_on_remove(
            async_track_time_change(
                self.hass, self._nieuwe_dag, hour=0, minute=0, second=5
            )
        )

    @callback
    def _nieuwe_dag(self, _nu) -> None:
        self.async_write_ha_state()
