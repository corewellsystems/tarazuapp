const { AndroidConfig, withAndroidStyles } = require("expo/config-plugins");

/** The parts that Android draws itself, such as the calendar and the text cursor: our black, and light on every phone. */
module.exports = (config) =>
  withAndroidStyles(config, (styles) => {
    const parent = AndroidConfig.Styles.getAppThemeGroup();
    styles.modResults = AndroidConfig.Styles.assignStylesValue(styles.modResults, { add: true, parent, name: "colorAccent", value: "#161b1a" });
    styles.modResults.resources.style.find((style) => style.$.name === parent.name).$.parent = "Theme.AppCompat.Light.NoActionBar";
    return styles;
  });
