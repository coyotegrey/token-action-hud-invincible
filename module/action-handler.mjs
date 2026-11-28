// System Module Imports
import { ACTION_TYPE } from "./constants.mjs";
import { Utils } from "./utils.mjs";
import { addActiveSign } from "../../../systems/invincible/system/helpers/handlebars.mjs";

export let ActionHandler = null;

Hooks.once("tokenActionHudCoreApiReady", async (coreModule) => {
  /**
   * Extends Token Action HUD Core"s ActionHandler class and builds system-defined actions for the HUD
   */
  ActionHandler = class ActionHandler extends coreModule.api.ActionHandler {
    #characterTypes = ["superhero", "npc", "minions"];
    #attributeTypes = ["slugfest", "block", "dodge"];
    #talentTypes = ["talent", "drawback"];

    /**
     * Build system actions
     * Called by Token Action HUD Core
     * @override
     * @param {array} groupIds
     */
    async buildSystemActions(groupIds) {
      this.actorType = this.actor?.type;

      // Settings
      this.displayUnequipped = Utils.getSetting("displayUnequipped");

      // Set items variable
      if (this.actor) {
        this.attributes = this.actor.system.attributes ?? {};
        this.items = [...this.actor.items].sort(Utils.sortAlpha);
        this.powerSources = this.items.filter((i) => i.type === "powerSource");
        this.powers = this.items.filter((i) => i.type === "power");
      }

      if (this.#characterTypes.includes(this.actorType)) {
        await this.#buildCharacterActions();
      } else if (!this.actor) {
        this.#buildMultipleTokenActions();
      }
    }

    /**
     * Build character actions
     * @private
     */
    async #buildCharacterActions() {
      await this.#buildAttributes();
      await this.#buildPowers();
      await this.#buildTalents();
      await this.#buildGear();
      await this.#buildInjuries();
      await this.#buildUtility();
    }

    /**
     * Build multiple token actions
     * @private
     * @returns {object}
     */
    #buildMultipleTokenActions() {}

    /**
     * Build attribute actions
     * @private
     */
    async #buildAttributes() {
      const group = { id: "attribute", type: "system" };
      const actions = [];

      const actionTypeName = coreModule.api.Utils.i18n("INVINCIBLE.Automation.FIELDS.attribute.label");

      Object.entries(this.attributes).forEach(([id, attribute]) => {
        const name = coreModule.api.Utils.i18n(`INVINCIBLE.Actor.base.FIELDS.attributes.${id}.label`);
        const listName = `${actionTypeName}: ${name}`;
        actions.push({
          id,
          name,
          listName,
          system: { actionType: "attribute", actionId: id }
        });
      });

      this.#attributeTypes.forEach(id => {
        const name = id === "slugfest" ?
          coreModule.api.Utils.i18n(`INVINCIBLE.Actor.base.FIELDS.derived.slugfest.label`)
          : coreModule.api.Utils.i18n(`INVINCIBLE.Actor.base.FIELDS.${id}.label`);
        actions.push({
          id,
          name,
          listName: `${actionTypeName}: ${name}`,
          system: { actionType: id, actionId: id }
        });
      });

      await this.addActions(actions, group);
    }

    /**
     * Build power actions
     * @private
     */
    async #buildPowers() {
      const group = {
        id: "power",
        type: "system"
      };

      this.powerSources.forEach(async (ps, index) => {
        const subgroup = {
          id: ps.id,
          name: ps.name,
          type: "system-derived"
        };
        await this.addGroup(subgroup, group);
        const typeMap = new Map(this.powers
          .filter(p => p.system.powerSource === ps.id || (index === 0 && p.system.powerSource === null))
          .map(p => [p.id, p])
        );
        const actions = this.#getItemActions(typeMap, "power");
        await this.addActions(actions, subgroup);
      });
    }

    /**
     * Build talent actions
     * @private
     */
    async #buildTalents() {
      this.#talentTypes.forEach(async (id) => {
        const group = { id, type: "system" };
        const typeMap = new Map(this.items
          .filter(i => i.type === id)
          .map(i => [i.id, i])
        );
        const actions = this.#getItemActions(typeMap, id);
        await this.addActions(actions, group);
      });
    }

    /**
     * Build gear actions
     * @private
     */
    async #buildGear() {
      const group = { id: "gear", type: "system" };
      const typeMap = new Map(this.items
        .filter(i => i.type === "gear")
        .map(i => [i.id, i])
      );
      const actions = this.#getItemActions(typeMap, "gear");
      await this.addActions(actions, group);
    }

    /**
     * Build injury actions
     * @private
     */
    async #buildInjuries() {
      const group = { id: "injury", type: "system" };
      const typeMap = new Map(this.items
        .filter(i => i.type === "criticalInjury")
        .map(i => [i.id, i])
      );
      const actions = this.#getItemActions(typeMap, "criticalInjury");
      await this.addActions(actions, group);
    }
    
    /**
     * Build utility
     * @private
     */
    async #buildUtility() {}

    /**
     * Get actions
     * @private
     */
    #getItemActions(typeMap, actionTypeId) {
      return [...typeMap].map(([itemId, itemData]) => {
        const id = itemId;
        const name = itemData.type === "power" ? 
          `${itemData.system.powerLevel} ${itemData.name}`
          : itemData.name;
        const actionTypeName = coreModule.api.Utils.i18n(ACTION_TYPE[actionTypeId]);
        const listName = `${actionTypeName ? `${actionTypeName}: ` : ""}${name}`;
        const img = coreModule.api.Utils.getImage(itemData.img);

        let cssClass = "";
        if (!!itemData.system.active) {
          cssClass = "toggle active";
        } else if (itemData.system.active === false) {
          cssClass = "toggle";
        }

        const tooltip = { content: itemData.system.description };

        const info1 = !!itemData.system.extraInfo ? { text: itemData.system.extraInfo } : null;

        return {
          id,
          name,
          listName,
          img,
          cssClass,
          tooltip,
          info1,
          system: { actionType: actionTypeId, actionId: id }
        };
      });
    }
  };
});
