import InvincibleRollDialog from "../../../systems/invincible/system/applications/dialog/roll-dialog.mjs";
import { InvincibleActorSheet } from "../../../systems/invincible/system/sheets/actor-sheet.mjs";

export let RollHandler = null;

Hooks.once("tokenActionHudCoreApiReady", async (coreModule) => {
  /**
   * Extends Token Action HUD Core"s RollHandler class and handles action events triggered when an action is clicked
   */
  RollHandler = class RollHandler extends coreModule.api.RollHandler {
    #characterTypes = ["superhero", "npc", "minions"];

    /**
     * Handle action click
     * Called by Token Action HUD Core when an action is left or right-clicked
     * @override
     * @param {object} event The event
     */
    async handleActionClick(event) {
      const { actionType, actionId } = this.action?.system ?? {};
      if (!actionType) return;

      // If single actor is selected
      if (this.actor) {
        await this.#handleAction(event, this.actor, this.token, actionType, actionId);
        return;
      }

      const controlledTokens = coreModule.api.Utils.getControlledTokens()
        .filter((token) => token.actor?.isOwner && this.#characterTypes.includes(token.actor.type));

      // If multiple actors are selected
      for (const token of controlledTokens) {
        await this.#handleAction(event, token.actor, token, actionType, actionId);
      }
    }

    /**
     * Handle action hover
     * Called by Token Action HUD Core when an action is hovered on or off
     * @override
     * @param {object} event The event
     */
    async handleActionHover(event) { }

    /**
     * Handle group click
     * Called by Token Action HUD Core when a group is right-clicked while the HUD is locked
     * @override
     * @param {object} event The event
     * @param {object} group The group
     */
    async handleGroupClick(event, group) { }

    /**
     * Handle action
     * @private
     * @param {object} event        The event
     * @param {object} actor        The actor
     * @param {object} token        The token
     * @param {string} actionTypeId The action type id
     * @param {string} actionId     The actionId
     */
    async #handleAction(event, actor, token, actionTypeId, actionId) {
      const sheet = new InvincibleActorSheet(actor);

      switch (actionTypeId) {
        case "power":
        case "talent":
        case "drawback":
        case "gear":
        case "criticalInjury":
          const item = actor.items.get(actionId);
          if (!item) return;
          await item.automate(event, null);
          break;
        case "attribute":
          sheet.constructor._onRoll.call(
            sheet, 
            event, 
            { dataset: { rollType: "attribute", attribute: actionId }}
          );
          break;
        case "slugfest":
          sheet._slugfest(event);
          break;
        case "block":
          sheet._block(event);
          break;
        case "dodge":
          sheet._dodge(event);
          break;
        case "utility":
          await this.#handleUtilityAction(actor, token, actionId);
          break;
      }

      Hooks.callAll('forceUpdateTokenActionHud');
    }

    /**
     * Handle utility action
     * @private
     * @param {object} actor    The actor
     * @param {object} token    The token
     * @param {string} actionId The action id
     */
    async #handleUtilityAction(actor, token, actionId) {
      const combat = game.combat;
      const combatant = combat?.getCombatantsByActor(actor)[0];
      if (!combatant) return;

      switch (actionId) {
        case "setTurn":
          if (!combatant.isCurrent && !combatant.isComplete) {
            await combat.setTurn(combatant.id);
          }
          break;
        case "endTurn":
          if (combatant.isCurrent) {
            await combat.setComplete(combatant.id);
          }
          break;
      }
    }
  };
});
