"""Toevoegen via de interface."""

from __future__ import annotations

from typing import Any

from homeassistant.config_entries import ConfigFlow, ConfigFlowResult

from .const import DOMAIN


class SeizoensthemasFlow(ConfigFlow, domain=DOMAIN):
    """Eén bevestiging, verder niets in te vullen."""

    VERSION = 1

    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Vraag om bevestiging."""
        if user_input is None:
            return self.async_show_form(step_id="user")
        return self.async_create_entry(title="Seizoensthemas", data={})
