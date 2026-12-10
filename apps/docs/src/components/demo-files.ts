/** Demo name -> example file in apps/demo/src/examples. */
export const files = {
  default: "default-example",
  modal: "custom-modal-example",
  apple: "apple-example",
  google: "google-example",
  notion: "notion-example",
  outlook: "outlook-example",
  editorial: "editorial-example",
  heatmap: "heatmap-example",
  retro: "retro-example",
  sports: "sports-example",
  shadcn: "shadcn-example",
  custom: "custom-example",
  business: "business-hours-example",
  resources: "resources-example",
  booking: "booking-example",
  widget: "agenda-widget-example",
  customview: "custom-view-example",
  store: "store-example",
  confirm: "confirm-move-example",
  typed: "typed-data-example",
} as const;

export type DemoName = keyof typeof files;
