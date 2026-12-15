"""Schakelaars voor de losse effecten."""

from __future__ import annotations

from typing import Any

from homeassistant.components.switch import SwitchEntity
from homeassistant.const import STATE_OFF, STATE_ON
from homeassistant.helpers.restore_state import RestoreEntity

from .model import SeizoenEntiteit


async def async_setup_entry(hass, entry, async_add_entities) -> None:
    """Maak de schakelaars."""
    async_add_entities(
        [
            EffectSchakelaar(entry, "sneeuw", "sneeuw", "Sneeuw", "mdi:snowflake"),
            # Sleutel "lampjes" komt uit 0.1.0: zo blijft de bestaande entiteit behouden.
            EffectSchakelaar(
                entry, "lampjes", "rand", "Sneeuwrand en hulst", "mdi:fruit-cherries"
            ),
        ]
    )


class EffectSchakelaar(SeizoenEntiteit, SwitchEntity, RestoreEntity):
    """Zet een effect aan of uit."""

    def __init__(self, entry, sleutel: str, veld: str, naam: str, icoon: str) -> None:
        super().__init__(entry, sleutel, naam, icoon)
        self._veld = veld

    @property
    def is_on(self) -> bool:
        return getattr(self.seizoen, self._veld)

    async def async_added_to_hass(self) -> None:
        await super().async_added_to_hass()
        vorige = await self.async_get_last_state()
        if vorige and vorige.state in (STATE_ON, STATE_OFF):
            self.seizoen.zet(self._veld, vorige.state == STATE_ON)

    async def async_turn_on(self, **kwargs: Any) -> None:
        self.seizoen.zet(self._veld, True)
        self.async_write_ha_state()

    async def async_turn_off(self, **kwargs: Any) -> None:
        self.seizoen.zet(self._veld, False)
        self.async_write_ha_state()
