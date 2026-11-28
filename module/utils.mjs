import { MODULE } from "./constants.mjs";

export let Utils = null;

Hooks.once("tokenActionHudCoreApiReady", async (coreModule) => {
  /**
   * Utility functions
   */
  Utils = class Utils {
    /**
     * Get setting
     * @param {string} key               The key
     * @param {string=null} defaultValue The default value
     * @returns {string}                 The setting value
     */
    static getSetting(key, defaultValue = null) {
      let value = defaultValue ?? null;
      try {
        value = game.settings.get(MODULE.ID, key);
      } catch {
        coreModule.api.Logger.debug(`Setting "${key}" not found`);
      }
      return value;
    }

    /**
     * Set setting
     * @param {string} key   The key
     * @param {string} value The value
     */
    static async setSetting(key, value) {
      try {
        value = await game.settings.set(MODULE.ID, key, value);
        coreModule.api.Logger.debug(`Setting "${key}" set to "${value}"`);
      } catch {
        coreModule.api.Logger.debug(`Setting "${key}" not found`);
      }
    }

    /**
     * Sort function for alphanumeric
     * @param {string} a 
     * @param {string} b 
     * @returns sort result
     */
    static sortAlpha(a, b) {
      return (a.name > b.name) ? 1 : ((b.name > a.name) ? -1 : 0);
    }
  };
});
