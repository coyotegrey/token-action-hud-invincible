import { GROUP } from "./constants.mjs";

/**
 * Default layout and groups
 */
export let DEFAULTS = null;

Hooks.once("tokenActionHudCoreApiReady", async (coreModule) => {
  const groups = GROUP;
  Object.values(groups).forEach(group => {
    group.name = coreModule.api.Utils.i18n(group.name);
    group.listName = `Group: ${coreModule.api.Utils.i18n(group.listName ?? group.name)}`;
  });
  const groupsArray = Object.values(groups);
  DEFAULTS = {
    layout: [
      {
        nestId: "attributes",
        id: "attributes",
        name: coreModule.api.Utils.i18n("INVINCIBLE.Actor.base.FIELDS.attributes.label"),
        groups: [
          { ...groups.attribute, nestId: "attributes_attribute" }
        ]
      },
      { ...groups.power, nestId: "power" },
      {
        nestId: "talents",
        id: "talents",
        name: coreModule.api.Utils.i18n("INVINCIBLE.Actor.Tabs.Talents"),
        groups: [
          { ...groups.talent, nestId: "talents_talent" },
          { ...groups.drawback, nestId: "talents_drawback" }
        ]
      },
      {
        nestId: "gear",
        id: "gear",
        name: coreModule.api.Utils.i18n("INVINCIBLE.Actor.Tabs.Gear"),
        groups: [
          { ...groups.gear, nestId: "gear_gear" }
        ]
      },
      {
        nestId: "injury",
        id: "injury",
        name: coreModule.api.Utils.i18n("INVINCIBLE.Actor.Tabs.Injuries"),
        groups: [
          { ...groups.injury, nestId: "injury_injury" }
        ]
      },
      {
        nestId: 'utility',
        id: 'utility',
        name: coreModule.api.Utils.i18n('tokenActionHud.utility'),
        groups: [
          { ...groups.combat, nestId: 'utility_combat' },
          { ...groups.token, nestId: 'utility_token' },
          { ...groups.rests, nestId: 'utility_rests' },
          { ...groups.utility, nestId: 'utility_utility' }
        ]
      }
    ],
    groups: groupsArray
  };
});
