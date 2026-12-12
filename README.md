# ShadowIT

Reto 2 · Inteligencia de datos

¿Cuántas personas puede incorporar un equipo con las licencias actuales y qué compra mínima habilita una plaza adicional?

[Probar en AWS](https://p4ldl65le0.execute-api.us-east-2.amazonaws.com)

## Demostración

1. Con el inventario ficticio y sin presupuesto adicional hay capacidad para 11 personas. Se reutilizan licencias equivalentes a 608 USD al mes frente a comprarlas todas nuevas.
2. Pulsa **Probar con $10** para ver cómo una licencia adicional de Jira permite incorporar una persona más.
3. Restablece las condiciones y activa la recuperación de pendientes. La capacidad simulada aumenta a 14. Requiere autorización antes de cualquier reasignación real.
4. Cambia mínimos por perfil, revisa el plan y descarga el CSV. El menú de idioma conserva las cifras en USD.

## Datos y método

Usa exclusivamente datos sintéticos o públicos de prueba. En **Importar CSV** descarga la plantilla. Mantén las seis aplicaciones y los encabezados. Cada fila incluye cantidades contratadas, asignadas, pendientes de revisión dentro de las asignadas y precio mensual unitario en USD enteros. Se admiten archivos de hasta 20 000 bytes con separador de coma.

La disponibilidad es contratadas menos asignadas. El escenario opcional suma las pendientes. La simulación supone licencias intercambiables por aplicación, precios lineales y disponibilidad inmediata. No modifica cuentas, no determina autorizaciones y no representa una reducción real de la factura.

- Desarrollo usa GitHub, Slack, Notion y Jira.
- Diseño usa Figma, Adobe, Slack y Notion.
- Gestión usa Jira, Slack y Notion.

Se enumeran combinaciones de hasta 50 incorporaciones con una persona de gestión como mínimo por cada cinco de desarrollo. Se calcula el costo de los faltantes por aplicación. Se maximiza el tamaño dentro del presupuesto y los mínimos, después se minimiza el gasto. En empates se priorizan desarrollo y luego diseño. La siguiente plaza puede implicar cambiar la mezcla de perfiles.

## Arquitectura

CloudFormation crea una API HTTP pública en API Gateway conectada a AWS Lambda con Node.js 22. La misma función entrega React y responde a POST /api/solve. El navegador calcula la propuesta y envía únicamente los totales, precios y restricciones para recalcular en el servidor con el mismo algoritmo. No hay base de datos ni almacenamiento del archivo. El idioma se guarda en el navegador.

## Desarrollo

Node.js 20 o 22 y npm. Ejecuta en la raíz del proyecto.

```sh
npm ci
npm test
npm run build
npm start
```

Abre http://127.0.0.1:4173 y ejecuta en otra terminal `node smoke.mjs` para probar con Edge instalado. Puedes pasar la URL pública como argumento. Vuelve a compilar y reinicia el servidor tras cambios.

## Publicación

Con AWS CLI, PowerShell y un perfil autorizado en Ohio, configura AWS_PROFILE en tu sesión y ejecuta `.\publish.ps1`. El script prueba, compila, despliega el entorno ShadowITDemo y actualiza la función con el paquete de la aplicación. La plantilla sola publica una página de comprobación. El servicio público puede generar cargos según el uso.


## Mapa de licencias y cruce de datos

Abre **Importar CSV → Cruzar tres archivos** y pulsa el nombre de cada fuente para descargar su ejemplo. Se incluyen 80 empleados ficticios, seis suscripciones y 265 asignaciones. Selecciona los tres archivos y pulsa **Cruzar archivos**. También puedes importar el ejemplo de un solo archivo desde **Consolidado**.

| Archivo | Clave | Contenido |
| --- | --- | --- |
| Empleados | Empleado | Identificador anónimo alfanumérico y estado activo o baja |
| Suscripciones | Aplicación | Cantidad contratada y precio mensual unitario en USD enteros |
| Uso | Empleado y aplicación | Una fila por licencia asignada, incluso sin actividad, con días sin uso |

Los tres CSV admiten hasta 2 MB cada uno. Usa las plantillas en español o inglés, sin filas vacías. Incluye el inventario completo de asignaciones para evitar sobreestimar la capacidad disponible. La aplicación rechaza duplicados, referencias desconocidas y asignaciones superiores a las contratadas. Se cuentan una sola vez las licencias por revisar, aunque coincidan una baja y 90 días o más de inactividad. No se revocan accesos.

El mapa muestra las necesidades del equipo propuesto y el origen de las asignaciones actuales. Selecciona una aplicación para destacar sus conexiones y consultar las filas de empleados, suscripciones y uso. La animación se puede pausar y respeta la preferencia del dispositivo de reducir movimiento. Los registros individuales se procesan en el navegador. La importación consolidada no incluye ese detalle.

## Moneda e idioma

La divisa de entrada y cálculo es USD. Al elegir MXN, la pantalla y los informes convierten los importes mediante una tasa manual de pesos por dólar. El valor inicial de 18 es ilustrativo y no es una cotización de mercado. Para reimportar un inventario exportado elige USD antes de descargarlo. La moneda, la tasa y el idioma se guardan en el navegador. Al recargar se restablecen los datos de prueba.

## Pruebas de integración

Ejecuta `node map-smoke.mjs` con el servidor local activo o indica la URL como argumento. La prueba usa Edge, cambia una suscripción, comprueba el nuevo plan y verifica los importes en pesos en la interfaz en inglés.
