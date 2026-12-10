import react from "@astrojs/react";
import starlight from "@astrojs/starlight";
import starlightSidebarTopics from "starlight-sidebar-topics";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";
import { fileURLToPath } from "node:url";

const fromRoot = (path) => fileURLToPath(new URL(path, import.meta.url));

const t = (es) => ({ es });

export default defineConfig({
  integrations: [
    react(),
    starlight({
      title: "@fabianrguez/calendar",
      description: "Event calendar for React: customizable, with the logic separated from the UI.",
      defaultLocale: "root",
      locales: {
        root: { label: "English", lang: "en" },
        es: { label: "Español", lang: "es" },
      },
      customCss: ["./src/styles/custom.css"],
      logo: { src: "./src/assets/logo.svg", alt: "@fabianrguez/calendar" },
      favicon: "/favicon.svg",
      plugins: [
        starlightSidebarTopics([
          {
            label: { en: "React", es: "React" },
            link: "/react/introduction/",
            icon: "seti:react",
            items: [
              {
                label: "Start",
                translations: t("Empezar"),
                items: [
                  { label: "Introduction", translations: t("Introducción"), slug: "react/introduction" },
                  { label: "Installation", translations: t("Instalación"), slug: "react/installation" },
                  { label: "Getting started", translations: t("Primeros pasos"), slug: "react/getting-started" },
                  { label: "Troubleshooting", translations: t("Solución de problemas"), slug: "react/troubleshooting" },
                ],
              },
              {
                label: "Guides",
                translations: t("Guías"),
                items: [
                  { label: "Events", translations: t("Eventos"), slug: "react/guides/events" },
                  { label: "Recurring events", translations: t("Eventos recurrentes"), slug: "react/guides/recurrence" },
                  { label: "Views and navigation", translations: t("Vistas y navegación"), slug: "react/guides/views" },
                  { label: "Interactions", translations: t("Interacciones"), slug: "react/guides/interactions" },
                  { label: "State and storage", translations: t("Estado y almacenamiento"), slug: "react/guides/state" },
                  {
                    label: "Calendars and resources",
                    translations: t("Calendarios y recursos"),
                    slug: "react/guides/calendars-resources",
                  },
                  {
                    label: "Undo, print and mobile",
                    translations: t("Deshacer, imprimir y móvil"),
                    slug: "react/guides/utilities",
                  },
                  { label: "Customization", translations: t("Personalización"), slug: "react/guides/customization" },
                  { label: "Language and labels", translations: t("Idioma y etiquetas"), slug: "react/guides/i18n" },
                  { label: "Accessibility", translations: t("Accesibilidad"), slug: "react/guides/accessibility" },
                ],
              },
              {
                label: "Reference",
                translations: t("Referencia"),
                items: [
                  { label: "<Calendar /> props", translations: t("Props de <Calendar />"), slug: "react/reference/props" },
                  { label: "Types", translations: t("Tipos"), slug: "react/reference/types" },
                  { label: "Imperative API", translations: t("API imperativa"), slug: "react/reference/api" },
                  { label: "classNames slots", translations: t("Slots de classNames"), slug: "react/reference/classnames" },
                ],
              },
              { label: "Examples", translations: t("Ejemplos"), slug: "react/examples" },
              { label: "Development", translations: t("Desarrollo"), slug: "development" },
            ],
          },
          {
            label: { en: "Core", es: "Core" },
            link: "/core/introduction/",
            icon: "setting",
            items: [
              {
                label: "Start",
                translations: t("Empezar"),
                items: [
                  { label: "Introduction", translations: t("Introducción"), slug: "core/introduction" },
                  { label: "Installation", translations: t("Instalación"), slug: "core/installation" },
                  { label: "Getting started", translations: t("Primeros pasos"), slug: "core/getting-started" },
                ],
              },
              {
                label: "API",
                items: [
                  { label: "Dates", translations: t("Fechas"), slug: "core/dates" },
                  { label: "Events", translations: t("Eventos"), slug: "core/events" },
                  { label: "Recurrence", translations: t("Recurrencia"), slug: "core/recurrence" },
                  { label: "Layout", translations: t("Maquetación"), slug: "core/layout" },
                  { label: "Store", slug: "core/store" },
                  { label: "Storage", translations: t("Almacenamiento"), slug: "core/storage" },
                  { label: "iCalendar (.ics)", slug: "core/ics" },
                  { label: "Labels, hours and ids", translations: t("Etiquetas, horario e ids"), slug: "core/utilities" },
                ],
              },
            ],
          },
        ]),
      ],
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
    resolve: {
      alias: {
        "@demo": fromRoot("../demo/src"),
        "@fabianrguez/calendar-core": fromRoot("../../packages/core/src/index.ts"),
        "@fabianrguez/calendar-react": fromRoot("../../packages/react/src/index.ts"),
      },
    },
  },
});
