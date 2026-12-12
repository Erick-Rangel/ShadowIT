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

