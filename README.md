# ShadowIT

[English](README.en.md) · [Recorrido para el jurado](https://p4ldl65le0.execute-api.us-east-2.amazonaws.com/?tour=1) · [Abrir simulador](https://p4ldl65le0.execute-api.us-east-2.amazonaws.com/) · [Guía técnica](docs/guia.md)

**¿Pueden empezar 14 personas el lunes sin ampliar el presupuesto de software?**

ShadowIT cruza empleados, suscripciones y uso para identificar licencias que conviene revisar. Después simula cuántas personas pueden incorporarse según su perfil. Proyecto para el reto 2 de Código Facilito, Inteligencia de datos.

## Prueba la decisión en cuatro pasos

1. **Mapa.** Selecciona Adobe para ver qué perfiles lo necesitan. La empresa ficticia tiene 80 empleados y seis aplicaciones.
2. **Hallazgos.** Revisa 11 licencias con un valor mensual de 219 USD. Comprueba las bajas y la inactividad antes de actuar.
3. **Recuperación.** Pulsa **Probar sin recuperar** y luego **Usar sugerencia**. Reutilizar una licencia de Jira y dos de Adobe eleva la capacidad de 11 a 14. Esto permitiría evitar compras adicionales por 30 USD al mes. La factura actual se mantiene.
4. **Escala.** Elige un ejemplo de la tabla. Descarga sus tres archivos en USD, sal del recorrido e impórtalos juntos para reproducir el resultado.

![Mapa de licencias y perfiles](docs/capturas/mapa.jpg)

![Tres licencias seleccionadas permiten incorporar a 14 personas](docs/capturas/plan.jpg)

## Pruebas con datos ficticios

| Personas | Asignaciones | Gasto mensual (USD) | Licencias por revisar | Valor mensual (USD) |
|---:|---:|---:|---:|---:|
| 1 | 3 | 50 | 1 | 24 |
| 20 | 60 | 560 | 5 | 48 |
| 200 | 600 | 5600 | 23 | 228 |

Para independientes, el caso útil es revisar suscripciones sin uso antes de renovar. Los equipos pueden comparar escenarios, definir hasta 20 perfiles y exportar un PDF. La simulación no modifica cuentas de proveedores. La vista inicia en USD en ambos idiomas y permite cambiar a MXN con el FIX automático de Banxico o una tasa manual.

## Arquitectura en AWS

```mermaid
flowchart TD
    CSV["Tres archivos CSV"] --> UI["React + Vite"]
    UI -->|Exportación local| PDF["PDF / CSV"]
    UI <-->|HTTPS| API["Amazon API Gateway"]
    API <--> L["AWS Lambda · Node.js 22"]
    L --> M["Motor de cálculo compartido"]
    L <--> S["Amazon S3 · Inventario agregado"]
    L <--> D["DynamoDB · Escenarios y acciones"]
```

[CloudFormation](infra/stack.yml) define la infraestructura. Lambda sirve la web y verifica los cálculos. El navegador cruza los archivos originales y envía a la API nombres de aplicaciones, totales, precios y restricciones. Al guardar un escenario se escribe en S3 y DynamoDB. Puedes recuperarlo durante 30 días desde el mismo navegador. Usa datos ficticios en la demo pública.

## Ejecutar en local

Usa Node.js 22 y npm. Abre la URL que indique Vite.

```sh
npm ci
npm test
npm run dev
```
