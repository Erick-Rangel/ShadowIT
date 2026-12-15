## Datos y método

Usa exclusivamente datos sintéticos o públicos de prueba. En **Importar CSV** descarga la plantilla. Conserva los encabezados y usa de 1 a 50 aplicaciones diferentes. Cada fila incluye cantidades contratadas, asignadas, pendientes de revisión dentro de las asignadas y precio mensual unitario en USD con hasta dos decimales. Se admiten archivos de hasta 20 000 bytes con separador de coma.

La disponibilidad es contratadas menos asignadas. El escenario opcional suma las pendientes. La simulación supone licencias intercambiables por aplicación, precios lineales y disponibilidad inmediata. No modifica cuentas, no determina autorizaciones y no representa una reducción real de la factura.

- Desarrollo usa GitHub, Slack, Notion y Jira.
- Diseño usa Figma, Adobe, Slack y Notion.
- Gestión usa Jira, Slack y Notion.

Se calculan combinaciones de hasta 50 incorporaciones con una persona de gestión como mínimo por cada cinco de desarrollo. Se calcula el costo de los faltantes por aplicación. El objetivo es maximizar las incorporaciones respetando el presupuesto y los mínimos y luego reducir el gasto. En empates se priorizan desarrollo y luego diseño. La siguiente plaza puede implicar cambiar la mezcla de perfiles.

## Arquitectura

CloudFormation crea una API HTTP pública en API Gateway conectada a AWS Lambda con Node.js 22. La misma función entrega React y responde a POST /api/solve. El navegador calcula la propuesta y envía los nombres de las aplicaciones, totales, precios y restricciones para recalcular en el servidor con el mismo algoritmo. Solo al guardar una comparación, POST /api/scenarios registra su configuración en DynamoDB y el inventario agregado en S3. El idioma se guarda en el navegador.

## Desarrollo

Node.js 20 o 22 y npm. Ejecuta en la raíz del proyecto.

```sh
npm ci
npm test
npm run build
npm start
```

Abre http://127.0.0.1:4173 y ejecuta en otra terminal `node tests/smoke.mjs` para probar con Edge instalado. Puedes pasar la URL pública como argumento. Para desarrollo usa npm run dev, que incluye la API local y recarga los cambios.

## Publicación

Con AWS CLI, PowerShell y un perfil autorizado en Ohio, configura AWS_PROFILE en tu sesión y ejecuta `.\scripts\publish.ps1`. El script prueba, compila, despliega el entorno ShadowITDemo y actualiza la función con el paquete de la aplicación. La plantilla sola publica una página de comprobación. El servicio público puede generar cargos según el uso.


## Mapa de licencias y cruce de datos

Abre **Importar CSV → Cruzar tres archivos** y pulsa el nombre de cada fuente para descargar su ejemplo. Se incluyen 80 empleados ficticios, seis suscripciones y 265 asignaciones. Selecciona los tres archivos y pulsa **Cruzar archivos**. También puedes importar el ejemplo de un solo archivo desde **Consolidado**.

| Archivo | Clave | Contenido |
| --- | --- | --- |
| Empleados | Empleado | Identificador anónimo alfanumérico y estado activo o baja |
| Suscripciones | Aplicación | Cantidad contratada y precio mensual unitario en USD con hasta dos decimales |
| Uso | Empleado y aplicación | Una fila por licencia asignada, incluso sin actividad, con días sin uso |

Los tres CSV admiten hasta 2 MB cada uno. Usa las plantillas en español o inglés, sin filas vacías. Incluye el inventario completo de asignaciones para evitar sobreestimar la capacidad disponible. La aplicación rechaza duplicados, referencias desconocidas y asignaciones superiores a las contratadas. Se cuentan una sola vez las licencias por revisar, aunque coincidan una baja y 90 días o más de inactividad. No se revocan accesos.

El mapa muestra las necesidades del equipo propuesto y el origen de las asignaciones actuales. Selecciona una aplicación para destacar sus conexiones y consultar las filas de empleados, suscripciones y uso. La animación se puede pausar y respeta la preferencia del dispositivo de reducir movimiento. Los registros individuales se procesan en el navegador. La importación consolidada no incluye ese detalle.

## Moneda e idioma

La divisa de entrada y cálculo es USD. Al elegir MXN, la pantalla y los informes convierten los importes con el último FIX publicado por Banxico. La consulta se repite cada 30 minutos en MXN. Si falla, aparece la última tasa guardada con su fecha. Puedes escribir otra tasa para la sesión y volver al modo automático. Para reimportar un inventario exportado elige USD antes de descargarlo. La vista inicia en USD en ambos idiomas. Cambiar el idioma respeta la moneda seleccionada. El navegador conserva la tasa y el idioma. Al recargar se restablecen los datos de prueba.

## Pruebas de integración

Ejecuta `node tests/map-smoke.mjs` con el servidor local activo o indica la URL como argumento. La prueba usa Edge, cambia una suscripción, comprueba el nuevo plan y verifica los importes en pesos en la interfaz en inglés.


## Organización del proyecto

| Ruta | Responsabilidad |
| --- | --- |
| src/views | Simulador, inventario, mapa, hallazgos y comparación |
| src/components | Controles reutilizables, navegación e importación |
| src/hooks | Moneda y verificación remota de escenarios |
| src/styles | Estilos de las vistas |
| shared | Optimización, cruce de archivos y agregación de hallazgos |
| server | API de Node.js y servidor para la compilación local |
| tests | Pruebas de Node.js y recorridos de navegador |
| infra | Plantilla de CloudFormation |
| scripts | Publicación en AWS |

## Interpretación del comparador

A refleja el simulador actual. B comienza con la decisión de recuperar licencias invertida. Edita sus condiciones y compara la capacidad, los perfiles, el gasto adicional y el valor de compras evitadas. Las diferencias se calculan como B menos A. Si cambias la composición de los equipos, la diferencia de compras evitadas también refleja ese cambio. No la sumes al valor de los hallazgos.

El botón de restablecer en B copia las condiciones de A. El botón de aplicar lleva B al simulador. Si cambias A, B se reinicia con la recuperación invertida. Puedes guardar ambos escenarios desde el botón Escenarios antes de cambiar A.

La vista de hallazgos distingue bajas e inactividad. Sin datos individuales muestra el total por revisar sin inferir causas. Los filtros solo afectan a la tabla, su total y su descarga. La simulación de recuperación siempre abarca el inventario completo.

Ejecuta `node tests/analysis-smoke.mjs` para probar ambas vistas con el servidor de producción local en el puerto 4173. Los tres recorridos aceptan como primer argumento la URL de Vite o de AWS.


## Guardar, recuperar y eliminar

En **Escenarios**, elige un nombre ficticio y guarda. Abre de nuevo el panel después de recargar para recuperar la comparación. Al abrir la comparación se conservan el idioma, la divisa y la tasa de la vista actual. Para borrar una comparación pulsa la papelera y confirma.

- La API asocia cada escenario a una clave aleatoria del navegador. No hay cuentas ni sincronización entre dispositivos. Borrar los datos del sitio elimina el acceso. Cualquiera con acceso a ese perfil del navegador podría abrir los escenarios. No uses datos reales.
- DynamoDB guarda el nombre, los nombres de perfiles personalizados, las restricciones, la tasa y las fechas. S3 almacena las filas agregadas de inventario con los nombres de las aplicaciones y sus perfiles requeridos en un objeto privado. Los CSV y los identificadores individuales nunca se incluyen. Para recuperar el detalle de empleados de una importación debes volver a cargar los CSV.
- La aplicación limita cada navegador a 10 comparaciones vigentes y deja de mostrarlas a los 30 días. El ciclo de vida de S3 y el TTL de DynamoDB se encargan de la limpieza física posterior. El plazo de eliminación física no es instantáneo.
- En local el almacenamiento es temporal en memoria. Prueba el recorrido con `node tests/scenarios-smoke.mjs`. En AWS se usa el SDK v3 del entorno de Lambda.

## Operación entre presentaciones

La arquitectura usa Lambda sin capacidad aprovisionada, API Gateway HTTP, DynamoDB bajo demanda y S3 Standard. Evita consultas periódicas y no despliega servidores dedicados. La interfaz carga la lista al abrir el panel. El límite por navegador no impone un techo de facturación.

Para suspender la web y la API temporalmente, desactiva el punto de conexión predeterminado de la API HTTP de ShadowITDemo y vuelve a habilitarlo antes de la evaluación. Comprueba la URL después del cambio. La suspensión no detiene la caducidad ni el almacenamiento. [Instrucciones de API Gateway](https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-disable-default-endpoint.html).

Al retirar el proyecto definitivamente, CloudFormation conserva el bucket y la tabla por protección. Si eliminas la pila, verifica los recursos retenidos en la región de Ohio y decide si debes conservarlos o eliminarlos después de exportar los escenarios necesarios.

## Inventario y capacidad

En Inventario puedes agregar, editar o quitar aplicaciones. El costo mensual suma las cantidades contratadas multiplicadas por el precio unitario. La proyección anual supone precios y cantidades constantes. La entrada usa USD, incluso al visualizar pesos. Guarda un escenario si quieres conservar tus cambios.

### Perfiles profesionales

En **Inventario → Agregar perfil**, escribe el nombre en uno o ambos idiomas (hasta 24 caracteres) y marca las aplicaciones necesarias. Por ejemplo, asigna Slack y Zendesk a Soporte técnico. En el comparador aumenta su mínimo en B para ver si caben las contrataciones. Cada persona consume una licencia por herramienta, compartiendo el inventario con los demás perfiles.

Puedes crear hasta 17 perfiles adicionales (20 en total), editarlos con el lápiz o eliminarlos. Para ajustar las herramientas de los tres perfiles iniciales edita cada aplicación. Guarda la comparación antes de cambiar perfiles, ya que al modificarlos se reinicia B. Importar un nuevo inventario sustituye los perfiles personalizados.

En el CSV consolidado, las columnas desde la sexta indican con 1 o 0 qué perfiles necesitan la aplicación. Las tres primeras corresponden a desarrollo, diseño y gestión. Para las opcionales usa un nombre o dos separados por una barra vertical, por ejemplo `Soporte técnico | Technical support`. Se admiten los antiguos archivos de cinco columnas y el cruce de tres fuentes. Sin esas columnas, las seis aplicaciones originales conservan sus perfiles por defecto. Las nuevas cuentan inicialmente solo en el gasto. Edita la fila para asignar perfiles. Cambiar los conteos de asignaciones o pendientes invalida la evidencia individual de esa aplicación.

El motor de programación dinámica agrupa los equipos parciales por tamaño y licencias disponibles que podrían necesitar los perfiles restantes. Reutiliza hasta ocho curvas recientes al mover el presupuesto. La caché temporal contiene solo valores numéricos y resultados, sin nombres. Con hasta cinco perfiles siempre se conserva el cálculo exacto. Con más perfiles, si una etapa supera 384 estados, se conservan hasta cuatro alternativas por tamaño y se indica **capacidad estimada** en la pantalla y en las exportaciones de resultados. El costo de cada plan se verifica en centavos y se respetan los mínimos, aunque puede existir una combinación mejor. Al superar cinco perfiles, el PDF dedica una página al desglose de A y B.

El motor excluye perfiles sin herramientas asignadas para evitar incorporaciones ficticias a costo cero. Si una aplicación no tiene perfiles, sigue incluida en el gasto global. Se admiten hasta 50 incorporaciones y presupuestos adicionales de 0 a 1 000 USD mensuales. Los cálculos usan centavos. Si varias combinaciones de distinto tamaño cuestan lo mismo, la curva conserva la mayor.

En el simulador, pasa el puntero sobre un punto para explorar o pulsa para aplicar. El control deslizante permite hacerlo con teclado. La curva y el presupuesto corresponden a A. El informe PDF se genera en el navegador en el idioma y la moneda activos, incluye A y B y no incorpora registros individuales. Con más de 12 aplicaciones se prioriza la tabla detallada sobre la gráfica de gasto. El inventario se pagina automáticamente.

Ejecuta `node tests/catalog-smoke.mjs` para probar el alta de Zendesk, el mapa, la gráfica, los PDF y la persistencia. Usa una URL como argumento si el servidor no está en el puerto 4173.

### Catálogo de precios y detector de sobrecostos

En **Inventario** o **Hallazgos**, abre **Catálogo de precios**. Elige el plan del contrato y verifica su plazo y tipo de licencia en la fuente. La selección conserva el precio contratado. Puedes quitarla con **Cambiar plan → Quitar referencia**. El catálogo se distribuye con la aplicación y se revisa manualmente. Cada visita usa la versión publicada, sin consultas automáticas a proveedores.

La revisión del 11 de diciembre de 2026 incluye 20 tarifas de [GitHub](https://github.com/pricing), [Slack](https://slack.com/pricing), [Zendesk](https://www.zendesk.com/pricing/), [Notion](https://www.notion.com/pricing), [Figma](https://www.figma.com/pricing/) y [Adobe](https://www.adobe.com/creativecloud/business/teams/plans.html). Los importes son mensuales por licencia o agente, en USD de Estados Unidos, sin promociones temporales. El precio de planes anuales es su equivalente mensual. La conversión a MXN no representa una cotización local. Al actualizar `shared/prices.mjs` verifica todos los planes antes de modificar la fecha.

El inventario de prueba supone Slack Pro anual, Notion Plus anual, Figma Professional Full anual y Adobe Creative Cloud Pro para equipos. Los CSV importados empiezan sin referencias. Se requiere coincidencia del nombre de la aplicación, sin distinguir mayúsculas. Los planes se guardan por identificador con la comparación en DynamoDB. Al abrirla se utilizan las tarifas de la versión publicada. Para conservar la referencia histórica descarga el PDF.

El exceso mensual suma únicamente las diferencias positivas entre precio contratado y público, multiplicadas por las licencias contratadas. Se calcula en centavos de USD. La proyección usa doce meses al mismo precio y volumen. Revisa impuestos, soporte, región y condiciones antes de negociar. El importe puede coincidir con licencias pendientes de revisión.

### Ejemplos de informes

- [Informe en español y MXN](ejemplo-MXN.pdf)
- [Informe en inglés y USD](ejemplo-USD.pdf)

Ambos usan datos ficticios con 10 licencias de Zendesk a 25.50 USD, nueve asignadas y dos por revisar. Gestión y Soporte técnico comparten Zendesk. En B se exige al menos una incorporación de Soporte técnico. Al seleccionar Zendesk Support Team anual, la diferencia mensual es de 65 USD en Zendesk y 75 USD en Slack. El ejemplo en pesos usa una tasa ilustrativa de 20 MXN por USD.

### Comprobaciones locales

- Ejecuta `node scripts/benchmark.mjs` para medir 15 cálculos por inventario después del calentamiento y 1 000 cambios de presupuesto. Los tiempos corresponden al motor local y excluyen red y presentación.
- Ejecuta `.\scripts\credits.ps1 -Profile nombre-del-perfil` desde PowerShell con AWS CLI para consultar el plan, el crédito restante y las actividades de tu cuenta. Usa solo consultas de lectura de AWS Free Tier. Las actividades dependen de la cuenta y tienen un [límite de recompensas conjunto](https://aws.amazon.com/free/free-tier-faqs/).

### Asistente y plan de acciones

Las consultas se interpretan en el navegador mediante reglas en español e inglés. No requieren Bedrock ni envían el texto a un modelo. Usa las sugerencias, pregunta por un proveedor del inventario o indica cifras antes de cada perfil. Las cantidades solicitadas se interpretan como mínimos. El cálculo busca el equipo más grande que cabe en el presupuesto mensual. Si omites la moneda, se toma la de la vista al enviar la pregunta. Si omites el presupuesto o los mínimos, se conservan los de A. Revisa la distribución y pulsa **Usar como alternativa B** para comparar.

Las acciones se ordenan por potencial mensual. Se supone que se retiran todas las licencias pendientes y se negocia el precio público solo para las restantes. Con el ejemplo inicial, el valor mensual es 219 USD más 72.75 USD de diferencia sobre las licencias restantes. El importe confirmado se introduce manualmente al comprobar la factura. Si solo hubo reasignación, registra cero. Los estados se guardan en Escenarios y se incluyen en el PDF y el CSV del plan. Modificar las cifras de una aplicación o cambiar su referencia reinicia su acción. No se ejecutan bajas ni cambios de contrato.

### Recuperación selectiva

En el comparador se puede ensayar una recuperación parcial con los mínimos y el presupuesto de B. El objetivo es la capacidad que se alcanzaría recuperando todas las licencias pendientes. La sugerencia toma solo las licencias pendientes que utiliza esa distribución. Puede haber otras combinaciones válidas. Los controles permiten simular aprobaciones parciales y descargar el ensayo en CSV. El ensayo es temporal e independiente de A y B. Cambiar el presupuesto o los mínimos de B reinicia la sugerencia.
