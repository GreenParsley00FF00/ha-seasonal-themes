"""Toevoegen en instellen via de interface."""

from __future__ import annotations

from typing import Any

try:
    import probatio as vol
except ImportError:  # oudere Home Assistant
    import voluptuous as vol

from homeassistant.config_entries import (
    ConfigEntry,
    ConfigFlow,
    ConfigFlowResult,
    OptionsFlow,
)
from homeassistant.core import callback
from homeassistant.helpers.selector import (
    BooleanSelector,
    SelectSelector,
    SelectSelectorConfig,
    SelectSelectorMode,
    TextSelector,
)

from .const import (
    CONF_ACHTERGROND,
    CONF_ALGEMEEN,
    CONF_AUTOMATISCH,
    CONF_HOEVEELHEID,
    CONF_KLEUREN,
    CONF_ONDERRAND,
    CONF_TOT,
    CONF_VAN,
    DOMAIN,
    HOEVEELHEDEN,
    THEMAS,
)
from .datums import netjes
from .model import vul_aan


class SeizoensthemasFlow(ConfigFlow, domain=DOMAIN):
    """Eén bevestiging, verder niets in te vullen."""

    VERSION = 1

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> SeizoensthemasOpties:
        """Geef het instelscherm."""
        return SeizoensthemasOpties()

    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Vraag om bevestiging."""
        if user_input is None:
            return self.async_show_form(step_id="user")
        return self.async_create_entry(title="Seizoensthemas", data={})


class SeizoensthemasOpties(OptionsFlow):
    """Algemene instellingen en per thema de periode."""

    async def async_step_init(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Toon het keuzemenu."""
        return self.async_show_menu(
            step_id="init", menu_options=[CONF_ALGEMEEN, *THEMAS]
        )

    async def async_step_algemeen(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Instellingen die voor alle themas gelden."""
        if user_input is not None:
            return self._bewaar(CONF_ALGEMEEN, user_input)
        nu = vul_aan(self.config_entry.options)[CONF_ALGEMEEN]
        schema = {
            vol.Required(
                CONF_HOEVEELHEID, default=nu[CONF_HOEVEELHEID]
            ): SelectSelector(
                SelectSelectorConfig(
                    options=HOEVEELHEDEN,
                    mode=SelectSelectorMode.DROPDOWN,
                    translation_key=CONF_HOEVEELHEID,
                )
            )
        }
        for veld in (CONF_KLEUREN, CONF_ACHTERGROND, CONF_ONDERRAND):
            schema[vol.Required(veld, default=nu[veld])] = BooleanSelector()
        return self.async_show_form(
            step_id=CONF_ALGEMEEN, data_schema=vol.Schema(schema)
        )

    async def async_step_kerst(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Periode van Kerst."""
        return self._periode("kerst", user_input)

    async def async_step_oud_en_nieuw(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Periode van Oud en nieuw."""
        return self._periode("oud_en_nieuw", user_input)

    def _periode(
        self, thema: str, user_input: dict[str, Any] | None
    ) -> ConfigFlowResult:
        """Formulier voor de periode van een thema."""
        fouten: dict[str, str] = {}
        if user_input is not None:
            waarden = dict(user_input)
            for veld in (CONF_VAN, CONF_TOT):
                try:
                    waarden[veld] = netjes(waarden[veld])
                except ValueError:
                    fouten[veld] = "ongeldige_datum"
            if not fouten:
                return self._bewaar(thema, waarden)
        nu = user_input or vul_aan(self.config_entry.options)[thema]
        return self.async_show_form(
            step_id=thema,
            data_schema=vol.Schema(
                {
                    vol.Required(
                        CONF_AUTOMATISCH, default=nu[CONF_AUTOMATISCH]
                    ): BooleanSelector(),
                    vol.Required(CONF_VAN, default=nu[CONF_VAN]): TextSelector(),
                    vol.Required(CONF_TOT, default=nu[CONF_TOT]): TextSelector(),
                }
            ),
            errors=fouten,
        )

    def _bewaar(self, deel: str, waarden: dict[str, Any]) -> ConfigFlowResult:
        """Bewaar een onderdeel en laat de rest staan."""
        return self.async_create_entry(
            data={**self.config_entry.options, deel: waarden}
        )
