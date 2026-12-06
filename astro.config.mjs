// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import starlight from '@astrojs/starlight';
import { readFileSync } from 'node:fs';
import {
  customShikiLangAlias,
  customShikiLanguages,
  zenWaveDarkCodeTheme,
  zenWaveLightCodeTheme,
} from './src/utils/code-highlighting.ts';
import { remarkPlantUml } from './src/utils/remark-plantuml.ts';

const SITE = 'https://www.zenwave360.io';
// Default social card for Starlight pages (Starlight already emits twitter:card summary_large_image).
const SOCIAL_IMAGE = `${SITE}/images/laptop-buddha.png`;

const redirects = JSON.parse(
  readFileSync(new URL('./src/redirects.json', import.meta.url), 'utf-8'),
);

export default defineConfig({
  site: SITE,
  output: 'static',
  redirects,
  integrations: [
    sitemap(),
    starlight({
      title: 'ZenWave 360',
      logo: {
        src: './public/zenwave-brand/zenwave-logo.svg',
        alt: 'ZenWave Platform',
        replacesTitle: true,
      },
      favicon: '/zenwave-brand/zenwave-logo.svg',
      head: [
        { tag: 'meta', attrs: { property: 'og:image', content: SOCIAL_IMAGE } },
        { tag: 'meta', attrs: { name: 'twitter:image', content: SOCIAL_IMAGE } },
        {
          tag: 'script',
          attrs: {
            'data-goatcounter': 'https://zenwave360.goatcounter.com/count',
            async: true,
            src: '//gc.zgo.at/count.js',
          },
        },
      ],
      customCss: ['./src/styles/zenwave.css'],
      credits: false,
      expressiveCode: false,
      components: {
        Head: './src/components/ZenHead.astro',
        Header: './src/components/ZenHeader.astro',
        Footer: './src/components/StarlightFooter.astro',
        PageSidebar: './src/components/StaticPageSidebar.astro',
        PageTitle: './src/components/EmptyPageTitle.astro',
        Search: './src/components/LazySearch.astro',
        ThemeSelect: './src/components/ZenThemeToggle.astro',
      },
      social: [
        { icon: 'github', label: 'GitHub', href: 'https://github.com/ZenWave360' },
        { icon: 'discord', label: 'Discord', href: 'https://discord.gg/WWMUUdEwr7' },
      ],
      sidebar: [
        {
          label: 'Start',
          collapsed: false,
          items: [
            { label: 'Documentation', link: '/docs/' },
            { label: 'Getting Started', link: '/docs/getting-started/' },
            { label: 'Existing projects', link: '/docs/existing-projects/' },
          ],
        },
        {
          label: 'Model',
          collapsed: false,
          items: [
            { label: 'ZFL Flow Language', link: '/docs/event-driven-design/zenwave-flow-language/' },
            { label: 'ZDL Domain Language', link: '/docs/event-driven-design/zenwave-domain-language/' },
            { label: 'Modeling Aggregates', link: '/docs/zenwave-sdk/modeling-aggregates/' },
            { label: 'REST APIs (OpenAPI)', link: '/docs/zenwave-sdk/exposing-a-rest-api/' },
            { label: 'Events and commands (AsyncAPI)', link: '/docs/event-driven-design/events-and-commands/' },
          ],
        },
        {
          label: 'Build with Agents',
          collapsed: false,
          items: [
            { label: 'Build with agents', link: '/docs/build-with-agents/' },
            { label: 'Spec-Driven Development', link: '/docs/spec-driven-development/' },
          ],
        },
        {
          label: 'Generate: ZenWave SDK',
          collapsed: false,
          items: [
            { label: 'ZenWave SDK', link: '/docs/zenwave-sdk/' },
            { label: 'Generate your first service', link: '/docs/zenwave-sdk/getting-started/' },
            { label: 'Backend Application', link: '/docs/zenwave-sdk/backend-application/' },
            { label: 'Producing Domain Events', link: '/docs/zenwave-sdk/producing-domain-events/' },
            { label: 'Consuming Async Commands', link: '/docs/zenwave-sdk/consuming-async-commands/' },
            { label: 'Persistence: JPA and MongoDB', link: '/docs/zenwave-sdk/persistence/' },
            { label: 'API Testing', link: '/docs/zenwave-sdk/api-testing/' },
            { label: 'API-First with OpenAPI', link: '/API-First/OpenAPI/' },
            { label: 'API-First with AsyncAPI', link: '/API-First/AsyncAPI/' },
            { label: 'Customizing Generated Code', link: '/docs/zenwave-sdk/customizing-code/' },
            { label: 'Build Your Own Customization', link: '/docs/build-your-own-customization/' },
          ],
        },
        {
          label: 'SDK Plugins',
          collapsed: true,
          items: [
            { label: 'Overview', link: '/zenwave-sdk/plugins/' },
            { label: 'AsyncAPI Generator for Java', link: '/zenwave-sdk/plugins/asyncapi-generator/' },
            { label: 'AsyncAPI JsonSchema2Pojo', link: '/zenwave-sdk/plugins/asyncapi-jsonschema2pojo/' },
            { label: '(A Better) Avro Schema Generator', link: '/zenwave-sdk/plugins/avro-schema-compiler/' },
            { label: 'AsyncAPI to Terraform', link: '/zenwave-sdk/plugins/asyncapi-ops/' },
            { label: 'Backend Application Default', link: '/zenwave-sdk/plugins/backend-application-default/' },
            { label: 'Kotlin Backend Application', link: '/zenwave-sdk/plugins/customizations/kotlin-backend-application/' },
            { label: 'OpenAPI Controllers', link: '/zenwave-sdk/plugins/openapi-controllers/' },
            { label: 'OpenAPI Spring WebTestClient', link: '/zenwave-sdk/plugins/openapi-spring-webtestclient/' },
            { label: 'EventCatalog Generator', link: '/zenwave-sdk/plugins/event-catalog-generator/' },
            { label: 'OpenAPI Karate', link: '/zenwave-sdk/plugins/openapi-karate/' },
            { label: 'ZDL to OpenAPI', link: '/zenwave-sdk/plugins/zdl-to-openapi/' },
            { label: 'ZDL to AsyncAPI', link: '/zenwave-sdk/plugins/zdl-to-asyncapi/' },
            { label: 'Maven & Gradle Support', link: '/zenwave-sdk/zenwave-sdk-maven-plugin/' },
          ],
        },
        {
          label: 'Platform',
          collapsed: false,
          items: [
            { label: 'Overview', link: '/zenwave-platform/' },
            { label: 'For modeling', link: '/zenwave-platform/modeling/' },
            { label: 'Architecture world model', link: '/zenwave-platform/architecture-world-model/' },
          ],
        },
        {
          label: 'Examples',
          collapsed: false,
          items: [
            {
              label: 'DDD Examples',
              collapsed: true,
              items: [
                { label: 'Overview', link: '/docs/examples/ddd-examples/' },
                {
                  label: 'Order Fulfillment (Kotlin)',
                  link: '/docs/examples/ddd-examples/order-fullillment-kotlin/',
                },
                {
                  label: 'Transactional Outbox with Spring Modulith (JPA)',
                  link: '/docs/examples/ddd-examples/transactional-outbox-modulith-jpa/',
                },
                {
                  label: 'Kustomer Master Data Service (Kotlin + JPA) (Kotlin)',
                  link: '/docs/examples/ddd-examples/kustomer-address-jpa/',
                },
                {
                  label: 'Clinical Tool - Modulith',
                  link: '/docs/examples/ddd-examples/modulith-clinical-tool-jpa/',
                },
                {
                  label: 'Klinical Tool - Modulith',
                  link: '/docs/examples/ddd-examples/modulith-klinical-tool-jpa/',
                },
              ],
            },
            {
              label: 'EDA: Arcadia Editions',
              collapsed: true,
              items: [
                { label: 'Overview', link: '/docs/examples/eda-examples/' },
                {
                  label: 'Modulith – Spring Boot Java',
                  link: '/docs/examples/eda-examples/arcadia-modulith-java/',
                },
                {
                  label: 'Modulith – Spring Boot Kotlin',
                  link: '/docs/examples/eda-examples/arcadia-modulith-kotlin/',
                },
                {
                  label: 'Modulith – Quarkus (beta)',
                  link: '/docs/examples/eda-examples/arcadia-modulith-quarkus/',
                },
                {
                  label: 'Microservices',
                  link: '/docs/examples/eda-examples/arcadia-microservices/',
                },
              ],
            },
            {
              label: 'EDA Examples',
              collapsed: true,
              items: [
                {
                  label: 'AsyncAPI Shopping Cart',
                  link: '/docs/examples/eda-examples/asyncapi-shopping-cart/',
                },
                {
                  label: 'EDA-TransactionalOutbox-Modulith-JPA',
                  link: '/docs/examples/eda-examples/#eda-transactionaloutbox-modulith-jpa',
                },
              ],
            },
          ],
        },
      ],
    }),
  ],
  markdown: {
    remarkPlugins: [remarkPlantUml],
    shikiConfig: {
      langs: customShikiLanguages,
      langAlias: customShikiLangAlias,
      theme: zenWaveDarkCodeTheme,
    },
  },
});
