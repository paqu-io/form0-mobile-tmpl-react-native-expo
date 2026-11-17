/**
 * form0 Mobile Configuration File
 *
 * This is the central configuration for all form0-related settings in your mobile app.
 * Settings defined here are used as defaults throughout the application.
 *
 * Note: This config format is designed to be compatible with form0-cli and mirrors
 * the web configuration (form0-web-tmpl-react-vite/form0.config.js) where applicable.
 */

export default {
  /**
   * Layout Configuration
   *
   * Controls how form fields are laid out and sized.
   */
  layout: {
    /**
     * Position of field labels relative to inputs
     * @type {'side' | 'top'}
     * - 'side': Labels appear to the left of inputs (horizontal layout)
     * - 'top': Labels appear above inputs (vertical layout)
     */
    labelPosition: 'top',

    /**
     * Width percentage for labels when labelPosition is 'side'
     * @type {number}
     * Range: 0-100, recommended 20-40
     * When labels are on the side, this determines how much horizontal space
     * they occupy. The remaining space is used for the input field.
     */
    labelWidthPercent: 30,
  },

  /**
   * Theme Configuration
   *
   * Controls the visual appearance of form0 forms.
   */
  theme: {
    /**
     * Color mode for the form
     * @type {'light' | 'dark' | 'system'}
     * - 'light': Always use light theme
     * - 'dark': Always use dark theme
     * - 'system': Follow system preference
     */
    mode: 'light',

    /**
     * Custom theme overrides
     * @type {Object | null}
     * When set, these values will be merged with the base theme.
     * You can override any color, spacing, or typography value.
     *
     * The default theme is neutral; a brand usually changes only the accent (primary) and the
     * primary action (buttonBg). See src/themes/brand-example.js for a complete example:
     *
     *   import { brandThemeLight } from './src/themes/brand-example.js';
     *   customTheme: brandThemeLight,
     */
    customTheme: null,
  },

  /**
   * Interaction Behavior
   *
   * Controls how forms enter view/edit modes and respond to user actions.
   */
  interaction: {
    /**
     * Default interaction mode when opening an existing record. New records always start in Edit
     * mode, so their schema defaults are filled in (as Reform opens new records).
     * @type {'edit' | 'view' | 'readonly'}
     * - 'edit': Start in Edit mode (user can immediately edit fields)
     * - 'view' | 'readonly': Start in View mode (user must tap Edit to make changes)
     */
    defaultMode: 'view',

    /**
     * Control whether primary actions (Submit) stay visible in View mode.
     * Note: On mobile, Submit button is replaced with Edit button in View mode,
     * so this setting primarily affects whether the action slot is visible.
     * @type {boolean}
     * - true: show action buttons in view mode
     * - false: hide action buttons in view mode
     */
    showPrimaryActionsInViewMode: false,
  },

  /**
   * Keyboard Configuration
   *
   * Controls keyboard behavior and scrolling adjustments.
   */
  keyboard: {
    /**
     * Extra offset (in pixels) when scrolling fields into view above the keyboard.
     * @type {number}
     * Higher values provide more padding between the field and keyboard.
     */
    scrollOffset: 48,
  },

  /**
   * Field Renderer Overrides
   *
   * Map field types to custom renderer implementations.
   * form0-react-native provides basic renderers for all field types, but you can
   * override them with custom implementations.
   *
   * Keys are field type names from form0-core (e.g., 'DateField', 'TextField').
   * Values are renderer identifiers that map to components in src/field-renderers/resolver.js
   */
  fieldRenderers: {
    // Native date and time pickers (src/field-renderers/date-time-pickers.js). Remove these two
    // lines to use form0-react-native's typed fields only.
    DateField: 'date-field-native',
    TimeField: 'time-field-native',
  },

  /**
   * Output Format
   *
   * Controls how form data is serialized on submission.
   */
  output: {
    /**
     * Use schema keys instead of data_name values in output
     * @type {boolean}
     * - false: Use field data_name values (default, human-readable)
     * - true: Use generated or explicit key values
     */
    useKeys: false,
  },

  /**
   * Local Storage (SQLite)
   *
   * Offline-first storage for React Native. Enabled by default.
   */
  storage: {
    /**
     * Toggle local persistence (set to false to disable)
     */
    enabled: true,

    /**
     * SQLite database filename (stored in app sandbox)
     */
    databaseName: 'form0.db',

    /**
     * Main submissions table name
     */
    tableName: 'form0_submissions',

    /**
     * Enable verbose logging for local storage
     */
    debug: true,
  },

  devServer: {
    type: 'app',
    provider: 'expo',
    host: 'lan',
    port: 8081,
    clearCache: true,
    publicUrlEnv: 'FORM0_APP_PUBLIC_URL',
    submitToConnector: false,
    apiBaseUrl: '',
  },
};
