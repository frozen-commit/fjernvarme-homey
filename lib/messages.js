'use strict';

/**
 * Texts from locales/ for the status, errors and notifications.
 *
 * `homey.__()` only knows the language of the Homey, while the settings view has its
 * own language choice. An error or a status therefore carries the key and the tokens,
 * and becomes text where it is shown. The log always gets the Danish text.
 */

const LOCALES = { da: require('../locales/da.json'), en: require('../locales/en.json') };

const lookup = (language, key) => key.split('.').reduce((node, part) => (node == null ? node : node[part]), LOCALES[language]);

/** Danish for 'da', English for every other language. A token can be a text of its own: { key, tokens }. */
function translate(language, key, tokens) {
  const own = language === 'da' ? 'da' : 'en';
  const text = lookup(own, key) || lookup('en', key) || key;
  return text
    .replace(/__([a-zA-Z]+)__/g, (match, name) => {
      const value = tokens ? tokens[name] : undefined;
      if (value == null) return match;
      return value.key ? translate(language, value.key, value.tokens) : String(value);
    })
    .trim();
}

/** What to keep of an error, so that it can be translated later. */
function messageOf(err) {
  return err.messageKey ? { messageKey: err.messageKey, tokens: err.tokens } : { message: err.message };
}

/** The text of an error or a status. One from outside the app has no key and is shown as it is. */
function describe(language, source) {
  if (!source) return '';
  return source.messageKey ? translate(language, source.messageKey, source.tokens) : String(source.message || '');
}

/** An error with a text from locales/. The rest of the arguments go to the constructor after the message. */
function localized(key, tokens = {}, ErrorClass = Error, ...args) {
  const err = new ErrorClass(translate('da', key, tokens), ...args);
  // Not enumerable, so the log looks the same as before.
  Object.defineProperties(err, { messageKey: { value: key }, tokens: { value: tokens } });
  return err;
}

module.exports = { translate, describe, messageOf, localized };
