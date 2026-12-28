---
title: "Capas y flujo de datos del frontend"
docId: "developer.frontend"
translationKey: "developer.frontend"
locale: "es"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "8187b2ed5b52d7a868d801c730af68501deca651a0f26abc56a74de5f30e9674"
translationRevision: "aeb9429c79913af042a889b40c82dfce92758467132a6583a118c2a1304e12db"
order: 40
---

# Capas y flujo de datos del frontend {#frontend-layers-and-data-flow}

<span id="goal-and-prerequisites"></span>

Crea una pantalla Vue con los almacenes compartidos y `src/web/shared/api`.

[preparación](setup.md)

## Encontrar la capa propietaria {#find-the-owning-layer}

La organización actual de Feature-Sliced Design está en `src/web/`:

| Capa | Responsabilidad | Ejemplo existente |
| --- | --- | --- |
| `app` | Arranque, rutas, contenedor y vida del runtime | `app/model/use-app-runtime.ts` |
| `pages` | Composición de rutas | `pages/automations/ui/AutomationsPage.vue` |
| `widgets` | Paneles compuestos de mayor tamaño | `widgets/live-feed/ui/LiveFeedPanel.vue` |
| `features` | Operaciones del usuario y sus borradores | `features/apply-rule-template/` |
| `entities` | Almacenes y lógica reutilizable del dominio | `entities/rule-template/` |
| `shared` | API, componentes básicos, i18n y utilidades | `shared/api/control-client.ts` |

Compón las capas superiores con las inferiores. Las llamadas al host pasan por el cliente compartido; la selección del transporte pertenece al arranque. Las rutas `src/web/platform` y `src/web/views` de artículos antiguos son históricas.

## Implementar un cambio concreto {#implement-a-focused-change}

<DocSteps>

1. Localiza la ruta en `app/router/routes.ts` y sigue su página hasta la funcionalidad y el almacén de entidad.
2. Usa componentes compartidos existentes para campos, estados y diálogos. Conserva etiquetas, foco y contrato de eventos.
3. Separa los candidatos editables de los registros guardados. `shared/lib/request-scope.ts` permite ignorar respuestas obsoletas; invalidar no cancela una mutación aceptada por el host.
4. Añade claves de idioma mediante `shared/i18n` y libera las suscripciones al terminar su propietario.

</DocSteps>

```sh
bun scripts/task.ts test web rule-profiles
bun scripts/task.ts frontend-lint
bun scripts/task.ts frontend-build
```

## Resultado esperado, estado y recuperación {#expected-result-status-and-recovery}

La ruta muestra datos actuales y conserva los cambios sin guardar ante conflictos. Rankings tiene código y ruta, pero sigue oculto en la navegación normal; la presencia de un componente no demuestra disponibilidad del producto. Los arranques nativo, de navegador local y de demostración pueden proporcionar transportes distintos al mismo código funcional.

Si una respuesta antigua reemplaza una consulta reciente, revisa su generación antes de cambiar el backend. Cuando desaparece una página de plugin, vuelve a los plugins instalados, como hace el runtime. El [runtime de la aplicación](https://github.com/RemakeLive/remakelive-studio/blob/remake/src/web/app/model/use-app-runtime.ts) es la referencia para conexión, resincronización y liberación.

<span id="operational-details"></span>

<details>
<summary>Detalles de operación</summary>

Bootstrap elige ControlClient real/demo; `mountWorkspace({client,locale,target})` instala Pinia, i18n, router y `controlClientKey`; AppShell inicia suscripciones/resync de gaps y presentación con `useAppRuntime`. `useControlClient` falla sin proveedor aunque existan Pinia/i18n. Reusa la fábrica o provee cliente en test; desmonta y detach al terminar. Entidades no eligen transporte.

Antes de await crea ticket y salida de actividad. Aplica respuesta solo si ticket vigente; en finally termina actividad. Invalida al cambiar contexto/desmontar. Cada operación solapada tiene su salida para no ocultar busy de otra. Invalidar ticket no cancela trabajo remoto.

```ts
import { createRequestScope } from '@/shared/lib/request-scope.ts';
import { createActivityCounter } from '@/shared/composables/activity-counter.ts';
const requests = createRequestScope();
const activity = createActivityCounter();
async function refresh() {
  const ticket = requests.begin();
  const leave = activity.enter();
  try {
    const result = await client.call('system.info', {});
    if (ticket.isCurrent()) info.value = result;
  } finally { leave(); }
}
// onBeforeUnmount(() => { requests.invalidate(); activity.reset(); });
```

```ts
import { mountWorkspace } from '@/app/mount-workspace.ts';
const app = await mountWorkspace({ client, locale: 'en', target: '#app' });
// At teardown:
app.unmount();
client.detach();
```

</details>
