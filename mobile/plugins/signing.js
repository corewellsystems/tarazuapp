const { withAppBuildGradle } = require("expo/config-plugins");

/** Signs the finished app with our own key. The key and its password are in signing/, which never leaves this PC. */
const signing = `
def keyFile = file("../../signing/tarazu.properties")
if (keyFile.exists()) {
    def key = new Properties()
    keyFile.withInputStream { key.load(it) }
    android.signingConfigs.create("tarazu") {
        storeFile file("../../signing/tarazu.keystore")
        storePassword key["password"]
        keyAlias "tarazu"
        keyPassword key["password"]
    }
    android.buildTypes.release.signingConfig = android.signingConfigs.tarazu
}
`;

module.exports = (config) =>
  withAppBuildGradle(config, (gradle) => {
    gradle.modResults.contents += signing;
    return gradle;
  });
