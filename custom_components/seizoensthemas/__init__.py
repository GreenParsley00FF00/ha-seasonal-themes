"""Seizoensthemas: versiering over alle dashboards heen."""

from __future__ import annotations

from pathlib import Path

from homeassistant.components.frontend import add_extra_js_url, remove_extra_js_url
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import Platform
from homeassistant.core import HomeAssistant

from .const import DOMAIN, JS_URL, URL_BASE
from .model import Seizoen

PLATFORMS = [Platform.SELECT, Platform.SENSOR, Platform.SWITCH]


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Zet de integratie op."""
    # Een statisch pad kan niet worden afgemeld, dus maar een keer registreren.
    if not hass.data.get(DOMAIN):
        await hass.http.async_register_static_paths(
            [StaticPathConfig(URL_BASE, str(Path(__file__).parent / "www"), False)]
        )
        hass.data[DOMAIN] = True

    entry.runtime_data = Seizoen(entry.options)
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    add_extra_js_url(hass, JS_URL)
    entry.async_on_unload(entry.add_update_listener(_opties_gewijzigd))
    return True


async def _opties_gewijzigd(hass: HomeAssistant, entry: ConfigEntry) -> None:
    """Instellingen gelden meteen, zonder herladen."""
    entry.runtime_data.zet_opties(entry.options)


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Verwijder de integratie."""
    if not await hass.config_entries.async_unload_platforms(entry, PLATFORMS):
        return False
    remove_extra_js_url(hass, JS_URL)
    return True
