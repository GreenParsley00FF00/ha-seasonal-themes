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
    ConfigSubentryFlow,
    OptionsFlow,
    SubentryFlowResult,
)
from homeassistant.core import callback
from homeassistant.helpers.selector import (
    BooleanSelector,
    NumberSelector,
    NumberSelectorConfig,
    NumberSelectorMode,
    SelectSelector,
    SelectSelectorConfig,
    SelectSelectorMode,
    TextSelector,
)
from homeassistant.util import dt as dt_util

from .const import (
    BEREKEND,
    CONF_ACHTERGROND,
    CONF_ALGEMEEN,
    CONF_AUTOMATISCH,
    CONF_DATUM,
    CONF_EERDER,
    CONF_HOEVEELHEID,
    CONF_KLEUREN,
    CONF_LATER,
    CONF_NAAM,
    CONF_ONDERRAND,
    CONF_RUIMTE,
    CONF_RUST_NA,
    CONF_TOT,
    CONF_VAN,
    DOMAIN,
    HOEVEELHEDEN,
    SUB_VERJAARDAG,
    THEMAS,
)
from .datums import komende_periode, nette_verjaardag, netjes
from .model import vul_aan


class SeizoensthemasFlow(ConfigFlow, domain=DOMAIN):
    """Eén bevestiging, verder niets in te vullen."""

    VERSION = 1

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> SeizoensthemasOpties:
        """Geef het instelscherm."""
        return SeizoensthemasOpties()

    @classmethod
    @callback
    def async_get_supported_subentry_types(
        cls, config_entry: ConfigEntry
    ) -> dict[str, type[ConfigSubentryFlow]]:
        """Verjaardagen staan als losse regels onder de integratie."""
        return {SUB_VERJAARDAG: VerjaardagFlow}

    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Vraag om bevestiging."""
        if user_input is None:
            return self.async_show_form(step_id="user")
        return self.async_create_entry(title="Seizoensthemas", data={})


class VerjaardagFlow(ConfigSubentryFlow):
    """Een jarige toevoegen of wijzigen."""

    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> SubentryFlowResult:
        """Voeg een jarige toe."""
        fouten: dict[str, str] = {}
        if user_input is not None and (gegevens := _controleer(user_input, fouten)):
            return self.async_create_entry(title=_titel(gegevens), data=gegevens)
        return self._formulier("user", user_input or {}, fouten)

    async def async_step_reconfigure(
        self, user_input: dict[str, Any] | None = None
    ) -> SubentryFlowResult:
        """Wijzig een jarige."""
        fouten: dict[str, str] = {}
        regel = self._get_reconfigure_subentry()
        if user_input is not None and (gegevens := _controleer(user_input, fouten)):
            return self.async_update_and_abort(
                self._get_entry(), regel, title=_titel(gegevens), data=gegevens
            )
        return self._formulier("reconfigure", user_input or regel.data, fouten)

    def _formulier(self, stap, nu, fouten) -> SubentryFlowResult:
        schema = vol.Schema(
            {
                vol.Required(CONF_NAAM): TextSelector(),
                vol.Required(CONF_DATUM): TextSelector(),
            }
        )
        return self.async_show_form(
            step_id=stap,
            data_schema=self.add_suggested_values_to_schema(schema, nu),
            errors=fouten,
        )


def _controleer(
    invoer: dict[str, Any], fouten: dict[str, str]
) -> dict[str, str] | None:
    """Geef nette gegevens terug, of vul fouten."""
    if not (naam := invoer[CONF_NAAM].strip()):
        fouten[CONF_NAAM] = "naam_leeg"
    try:
        datum = nette_verjaardag(invoer[CONF_DATUM])
    except ValueError:
        fouten[CONF_DATUM] = "ongeldige_datum"
    return None if fouten else {CONF_NAAM: naam, CONF_DATUM: datum}


def _titel(gegevens: dict[str, str]) -> str:
    return f"{gegevens[CONF_NAAM]} ({gegevens[CONF_DATUM]})"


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
            user_input[CONF_RUST_NA] = int(user_input[CONF_RUST_NA])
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
        for veld in (CONF_KLEUREN, CONF_ACHTERGROND, CONF_ONDERRAND, CONF_RUIMTE):
            schema[vol.Required(veld, default=nu[veld])] = BooleanSelector()
        schema[vol.Required(CONF_RUST_NA, default=nu[CONF_RUST_NA])] = NumberSelector(
            NumberSelectorConfig(
                min=0, max=240, step=1, mode=NumberSelectorMode.BOX, unit_of_measurement="min"
            )
        )
        return self.async_show_form(
            step_id=CONF_ALGEMEEN, data_schema=vol.Schema(schema)
        )

    def _periode(
        self, thema: str, user_input: dict[str, Any] | None
    ) -> ConfigFlowResult:
        """Formulier voor een thema met vaste datums."""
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

    def _verschuivend(
        self, thema: str, user_input: dict[str, Any] | None
    ) -> ConfigFlowResult:
        """Formulier voor een feest waarvan de datum wordt uitgerekend."""
        if user_input is not None:
            for veld in (CONF_EERDER, CONF_LATER):
                user_input[veld] = int(user_input[veld])
            return self._bewaar(thema, user_input)
        nu = vul_aan(self.config_entry.options)[thema]
        van, tot = komende_periode(thema, dt_util.now().date(), nu)
        dagen = NumberSelector(
            NumberSelectorConfig(min=0, max=30, step=1, mode=NumberSelectorMode.BOX)
        )
        return self.async_show_form(
            step_id=thema,
            data_schema=vol.Schema(
                {
                    vol.Required(
                        CONF_AUTOMATISCH, default=nu[CONF_AUTOMATISCH]
                    ): BooleanSelector(),
                    vol.Required(CONF_EERDER, default=nu[CONF_EERDER]): dagen,
                    vol.Required(CONF_LATER, default=nu[CONF_LATER]): dagen,
                }
            ),
            description_placeholders={
                "van": van.strftime("%d-%m-%Y"),
                "tot": tot.strftime("%d-%m-%Y"),
            },
        )

    def _bewaar(self, deel: str, waarden: dict[str, Any]) -> ConfigFlowResult:
        """Bewaar een onderdeel en laat de rest staan."""
        return self.async_create_entry(
            data={**self.config_entry.options, deel: waarden}
        )


def _maak_stap(thema: str):
    """Maak de stap voor een thema; Home Assistant zoekt async_step_<thema>."""

    async def stap(
        self: SeizoensthemasOpties, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        if thema in BEREKEND:
            return self._verschuivend(thema, user_input)
        return self._periode(thema, user_input)

    return stap


for _thema in THEMAS:
    setattr(SeizoensthemasOpties, f"async_step_{_thema}", _maak_stap(_thema))
