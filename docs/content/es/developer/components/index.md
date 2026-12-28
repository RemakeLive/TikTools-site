---
title: "Componentes compartidos y composición de interfaz"
docId: "developer.components.index"
translationKey: "developer.components.index"
locale: "es"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "bdf9d90189a1c31fa40607bf0fdd6d23dae00aaf25aceb3831a39be431c6fa1a"
translationRevision: "423f288fc3e4b65384c68d4100a767e9f7bc445578248804dcd877a7c306d1f3"
order: 290
---

# Componentes compartidos y composición de interfaz {#shared-ui-components-and-composition}

<span id="goal-and-prerequisites"></span>

Elige una familia y prueba un control antes de copiar el ejemplo en Vue.

[mapa frontend](../frontend.md)

## Referencias interactivas por familia {#families}

- [Botones y acciones](buttons.md)
- [Menús](menus.md)
- [TextField y SpinBox](fields.md)
- [ComboBox y SearchSelect](selects.md)
- [Interruptores](switches.md)
- [Formularios](forms.md)
- [Pestañas y barras](tabs.md)
- [Listas y tablas](collections.md)
- [Filtros y selección](filters.md)
- [Alertas, vacíos y estados](feedback.md)
- [Paneles y diálogos](panels.md)
- [FloatingPanel](floating.md)
- [Splitter y MasterDetail](layouts.md)
- [Vista y diff JSON](json.md)
- [Importación y revisión](import-review.md)
- [Patrones de revisión Cloud](cloud-patterns.md)
- [Patrones de overlays](overlay-patterns.md)

## Encontrar el componente adecuado {#find-the-correct-primitive}

`src/web/shared/ui/` contiene botones, campos de texto/fecha/color, áreas de texto, casillas, interruptores, selectores, pestañas, tablas, formularios, diálogos, estados, alertas y estructura. Los tokens están en `src/web/app/styles/tokens.css`; estilos base y adaptables componen la aplicación. Utilízalos para espaciado, color, tipografía y foco, evitando otro tema por funcionalidad.

<DocSteps>

1. Busca una funcionalidad existente con la interacción necesaria.
2. Lee `defineProps`, slots, valores de modelo/eventos y pruebas antes de envolver el componente.
3. Conserva validación de dominio, estado guardado y llamadas al host en su funcionalidad/entidad.
4. Pasa etiquetas y atributos accesibles mediante el contrato de distribución admitido.

</DocSteps>

Un componente script-setup puede usar la API real del botón:

```vue
<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import BaseButton from '@/shared/ui/button/BaseButton.vue';
const { t } = useI18n();
</script>

<template>
  <BaseButton variant="primary" type="submit">{{ t('common.apply') }}</BaseButton>
</template>
```

El formulario contenedor controla envío y validación. `BaseButton` admite `default`, `primary`, `danger` y `ghost`; un color destructivo no constituye confirmación por sí mismo.

## Resultado esperado y estado {#expected-result-and-status}

Los componentes compartidos implementan comportamiento consistente de teclado, foco y ARIA. La composición necesita revisión: ejemplos de texto no son etiquetas, iconos requieren nombres, deshabilitar debe reflejar la operación actual y los errores asíncronos deben seguir visibles. La ruta de desarrollo del kit demuestra componentes; no es otra funcionalidad del producto ni una prueba de aceptación del backend.

## Verificación y recuperación {#verify-and-recover}

Ejecuta `bun scripts/task.ts test web BaseButton`, la prueba dirigida del componente modificado y `bun scripts/task.ts frontend-lint`. Comprueba anchura estrecha, teclado y etiquetas traducidas. Si un atributo termina en el contenedor en vez del input, revisa `shared/composables/use-split-attrs.ts` y sus pruebas antes de omitir el componente. Consulta [accesibilidad](../i18n-accessibility.md) y el [código de interfaz](https://github.com/RemakeLive/remakelive-studio/tree/remake/src/web/shared/ui) al adaptar ejemplos de familias.

<span id="operational-details"></span>

<details>
<summary>Detalles de operación</summary>

Las familias generadas cubren deliberadamente primitivas públicas. [Formularios](forms.md) incluye SchemaForm/SettingsRow; [campos](fields.md), textarea, slider, radio, tags, fecha, color y archivo único; [menús](menus.md), MenuBar/ContextMenu; [feedback](feedback.md), Notification. Iconos, SchemaFieldRows y piezas internas no son contratos públicos independientes. Lee bindings de slots además de props/modelos. Una firma generada no garantiza validación ni accesibilidad.

</details>
