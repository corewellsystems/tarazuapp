const { withAppBuildGradle } = require("expo/config-plugins");

/** Windows allows 260 letters in a path, and the Android tools pass that. This makes them shorten their own file names. */
module.exports = (config) =>
  withAppBuildGradle(config, (gradle) => {
    gradle.modResults.contents += '\nandroid.defaultConfig.externalNativeBuild.cmake.arguments "-DCMAKE_OBJECT_PATH_MAX=230"\n';
    return gradle;
  });
