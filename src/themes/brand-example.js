/**
 * Brand theme example for form0-react-native
 *
 * form0-react-native ships a neutral default theme. A template or app adds its brand with
 * `theme.customTheme` in form0.config.js (or FormRenderer's `customTheme` prop), which is
 * deep-merged over the default for the current colour mode. Only the brand keys change here:
 * the accent (focus, selection) and the primary action.
 *
 * Use the variant that matches `theme.mode`:
 *   import { brandThemeLight } from './src/themes/brand-example.js';
 *   theme: { mode: 'light', customTheme: brandThemeLight }
 */

export const brandThemeLight = {
  color: {
    primary: '#0b6b58',
    inputFocusBorder: '#0b6b58',
    buttonBg: '#0b6b58',
    buttonBorder: '#0b6b58',
    buttonHoverBg: '#085746',
    buttonFg: '#ffffff',
    editFg: '#0b6b58',
    editBorder: '#0b6b58',
    editHoverBg: '#e3f2ee',
    primarySoft: '#e3f2ee',
    bannerEditBg: '#e3f2ee',
    bannerEditFg: '#0b5a4a',
    bannerEditBorder: '#a9d6cb',
  },
  borderRadius: { md: 10, lg: 14 },
};

export const brandThemeDark = {
  color: {
    primary: '#45d1ad',
    inputFocusBorder: '#45d1ad',
    buttonBg: '#45d1ad',
    buttonBorder: '#45d1ad',
    buttonHoverBg: '#3bb595',
    buttonFg: '#04231b',
    editFg: '#45d1ad',
    editBorder: '#45d1ad',
    editHoverBg: '#123a31',
    primarySoft: '#123a31',
    bannerEditBg: '#123a31',
    bannerEditFg: '#8fe6cf',
    bannerEditBorder: '#24614f',
  },
  borderRadius: { md: 10, lg: 14 },
};
