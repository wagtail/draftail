module.exports = {
  extends: "@wagtail/stylelint-config-wagtail",
  overrides: [
    {
      files: ["examples/utils/_forms.scss"],
      rules: { "nesting-selector-no-missing-scoping-root": null },
    },
    {
      files: ["src/components/**/{ToolbarTooltip,Tooltip}.scss"],
      rules: { "selector-disallowed-list": null },
    },
  ],
  rules: {
    "property-disallowed-list": [
      // Disallow positioning with physical properties. Use logical ones instead.
      "/left/",
      "/right/",
      "/float/",
      "/clear/",
    ],
    "selector-class-pattern": null,
    "scss/selector-class-pattern": null,
    "scss/selector-no-union-class-name": null,
    "declaration-property-value-allowed-list": {
      // Only allow logical values.
      "text-align": ["start", "end", "center"],
    },
    "scale-unlimited/declaration-strict-value": [
      ["color", "fill", "stroke", "/-color/"],
      {
        ignoreKeywords: [
          "currentColor",
          "inherit",
          "transparent",
          "initial",
          "none",
          "unset",
          "Canvas",
          "CanvasText",
          "LinkText",
          "VisitedText",
          "ActiveText",
          "ButtonFace",
          "ButtonText",
          "ButtonBorder",
          "Field",
          "FieldText",
          "Highlight",
          "HighlightText",
          "SelectedItem",
          "SelectedItemText",
          "Mark",
          "MarkText",
          "GrayText",
          "AccentColor",
          "AccentColorText",
        ],
      },
    ],
    "value-keyword-case": null,
  },
};
