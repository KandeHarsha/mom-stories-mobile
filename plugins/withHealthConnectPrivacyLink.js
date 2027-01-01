const { withMainActivity } = require('expo/config-plugins');

const TAG = 'openPrivacyPolicyFromHealthConnect';

/**
 * Health Connect links to the app for its privacy policy. react-native-health-connect registers
 * those intents, but they carry no URL, so the app would open on its start screen. This turns
 * them into a deep link to the in-app privacy policy, which Google Play requires them to show.
 */
module.exports = function withHealthConnectPrivacyLink(config) {
  return withMainActivity(config, (config) => {
    const scheme = Array.isArray(config.scheme) ? config.scheme[0] : config.scheme;
    let { contents, language } = config.modResults;

    if (language !== 'kt' || !scheme) {
      throw new Error('withHealthConnectPrivacyLink needs a Kotlin MainActivity and an app scheme.');
    }
    if (contents.includes(TAG)) return config;

    const onCreate = /(override fun onCreate\(savedInstanceState: Bundle\?\) \{\n)/;
    const classStart = /(class MainActivity : ReactActivity\(\) \{\n)/;
    if (!onCreate.test(contents) || !classStart.test(contents)) {
      throw new Error('withHealthConnectPrivacyLink could not find where to edit MainActivity.');
    }

    contents = contents.replace(onCreate, `$1    setIntent(${TAG}(intent))\n`);
    contents = contents.replace(
      classStart,
      `$1  private fun ${TAG}(intent: android.content.Intent): android.content.Intent =
    when (intent.action) {
      "androidx.health.ACTION_SHOW_PERMISSIONS_RATIONALE",
      "android.intent.action.VIEW_PERMISSION_USAGE" ->
        android.content.Intent(intent)
          .setAction(android.content.Intent.ACTION_VIEW)
          .setData(android.net.Uri.parse("${scheme}://legal/privacy"))
      else -> intent
    }

  override fun onNewIntent(intent: android.content.Intent) {
    super.onNewIntent(${TAG}(intent))
  }

`
    );

    config.modResults.contents = contents;
    return config;
  });
};
