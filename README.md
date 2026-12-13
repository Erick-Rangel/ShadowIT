# ShadowIT

**¿Cuántas personas puede incorporar tu empresa sin comprar más licencias de software?**

[**Probar la aplicación en AWS**](https://p4ldl65le0.execute-api.us-east-2.amazonaws.com) · [Guía técnica y datos de prueba](docs/guia.md)

**Hackathon Código Facilito · Reto 2 — Inteligencia de datos**

ShadowIT cruza empleados, suscripciones y uso de software para detectar licencias que conviene revisar. Calcula cuántas personas de desarrollo, diseño y gestión pueden incorporarse con el presupuesto disponible. Permite comparar alternativas antes de decidir qué comprar o reasignar.

## Prueba la demo en un minuto

1. Abre **Hallazgos**. El ejemplo identifica 11 licencias por revisar con un valor mensual de 219 USD. En el detector de sobrecostos, compara las 100 licencias de Slack con el plan Pro anual. La diferencia mensual es de 75 USD. No sumes ambos importes porque pueden incluir las mismas licencias.
2. Abre **Comparador**. Con presupuesto adicional de 0 USD, la capacidad pasa de 11 a 14 personas al simular la recuperación. En **Recuperación selectiva**, pulsa **Probar sin recuperar** y luego **Usar sugerencia**. Con una licencia de Jira y dos de Adobe se alcanza esa misma capacidad.
3. En **Inventario** agrega Zendesk u otra herramienta. Crea un perfil de Soporte técnico con Slack y Zendesk. Prueba hasta 20 perfiles, ajusta sus mínimos en el comparador y revisa el gasto. La aplicación avisa cuando la capacidad es estimada.
4. Explora la gráfica del simulador y pulsa **Informe PDF** para descargar la comparación, el inventario y la revisión de precios.
5. Ajusta el presupuesto y los mínimos por perfil. Abre **Escenarios** y guarda la comparación. Puedes recuperarla en el mismo navegador durante 30 días.

6. Abre **Asistente** y pregunta «¿Puedo contratar 5 desarrolladores y 3 diseñadores con 100 USD?». Envía la propuesta al comparador como alternativa B. En el plan de acciones, aprueba una revisión y registra la reducción mensual comprobada.

La demo usa datos ficticios. No modifica suscripciones reales. El valor revisable no equivale a una reducción de la factura. La interfaz funciona en español e inglés con USD o MXN a una tasa manual.

## Ejecutar en local

Con Node.js 20 o 22 y npm, ejecuta desde la raíz del repositorio.

```sh
npm ci
npm run dev
```

Abre la URL que muestra Vite. Ejecuta `npm test` para probar el motor.

**Tecnologías** · React, Vite, JavaScript y Node.js. AWS Lambda y API Gateway sirven la web y verifican los cálculos. S3 almacena inventarios agregados y DynamoDB guarda los escenarios. CloudFormation define el despliegue.

