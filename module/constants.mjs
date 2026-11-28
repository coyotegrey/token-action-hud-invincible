/**
 * Module-based constants
 */
export const MODULE = {
  ID: "token-action-hud-invincible"
};

/**
 * Core module
 */
export const CORE_MODULE = {
  ID: "token-action-hud-core"
};

/**
 * Core module version required by the system module
 */
export const REQUIRED_CORE_MODULE_VERSION = "2";

/**
 * Action types
 */
export const ACTION_TYPE = {
  power: "tokenActionHud.invincible.power",
};

/**
 * Groups
 */
export const GROUP = {
  attribute: { id: "attribute", name: "INVINCIBLE.Actor.base.FIELDS.attributes.label", type: "system" },
  power: { id: "power", name: "tokenActionHud.invincible.powers", type: "system" },
  talent: { id: "talent", name: "tokenActionHud.invincible.talents", type: "system" },
  drawback: { id: "drawback", name: "tokenActionHud.invincible.drawbacks", type: "system" },
  gear: { id: "gear", name: "INVINCIBLE.Actor.Tabs.Gear", type: "system" },
  injury: { id: "injury", name: "INVINCIBLE.Actor.Tabs.Injuries", type: "system" },
  
  combat: { id: "combat", name: "tokenActionHud.combat", type: "system" },
  token: { id: "token", name: "tokenActionHud.token", type: "system" },
  utility: { id: "utility", name: "tokenActionHud.utility", type: "system" }
};
