// Read-only page action for the DevicePath Field Desk.
class SiteActions {
  static STATE = {
    site: "DevicePath Field Desk",
    helpsWith: "Turning a plain-language medical-device description into a DevicePath precheck request.",
    partner: {
      name: "DevicePath",
      page: "https://zyf2492313716-cloud.github.io/devicepath/",
      network: "DevicePath Assistant"
    },
    goodDescription: [
      "What the device is",
      "What it is for",
      "Where it touches the body or whether it is implanted",
      "Any diagnostic, treatment or monitoring claim, including software or algorithms"
    ],
    examples: [
      "A home-use blood glucose meter reads a finger-stick test strip and reports the glucose value.",
      "A smart massage gun for sore muscles with no disease claim.",
      "A drug-eluting coronary stent implanted in an artery."
    ]
  };

  static registerActions(actions) {
    actions.register(SiteActions.readStateAction());
  }

  static readStateAction() {
    return {
      name: "get_desk_state",
      description: "Read what DevicePath Field Desk helps with, what makes a useful device description, and the DevicePath page.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: SiteActions.readState
    };
  }

  static readState() {
    return structuredClone(SiteActions.STATE);
  }
}
export const registerActions = SiteActions.registerActions;
