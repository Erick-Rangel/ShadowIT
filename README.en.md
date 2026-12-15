# ShadowIT

[Español](README.md) · [Guided tour](https://p4ldl65le0.execute-api.us-east-2.amazonaws.com/?tour=1) · [Open simulator](https://p4ldl65le0.execute-api.us-east-2.amazonaws.com/)

**Can 14 new hires start on Monday with no extra software budget?**

ShadowIT matches employee status, subscriptions and usage to find seats worth reviewing. It then simulates hiring by role. Built for Código Facilito’s data intelligence challenge.

## Try the decision in four steps

1. **Map.** Select Adobe to see which roles use it. The sample company has 80 employees and six apps.
2. **Findings.** Review 11 seats worth USD 219 a month. Check departures and inactivity before taking action.
3. **Recovery.** Try zero recovery, then apply the suggestion. Reusing one Jira and two Adobe seats increases capacity from 11 to 14. This could avoid USD 30 in additional monthly purchases. The current invoice stays the same.
4. **Scale.** Pick a sample below. Download its three USD files, exit the tour and import them together to reproduce the result.

![License map by role](docs/capturas/map.jpg)

![Three seats selected to enable 14 hires](docs/capturas/plan-en.jpg)

## Synthetic test cases

| People | Assignments | Monthly spend (USD) | Seats to review | Monthly value (USD) |
|---:|---:|---:|---:|---:|
| 1 | 3 | 50 | 1 | 24 |
| 20 | 60 | 560 | 5 | 48 |
| 200 | 600 | 5600 | 23 | 228 |

Freelancers can check unused subscriptions before renewal. Teams can compare scenarios, define up to 20 roles and export a PDF. The tool simulates decisions without modifying vendor accounts. USD is the default in both languages. MXN uses Banxico’s automatic FIX rate or a manual override.

## AWS architecture

```mermaid
flowchart TD
    CSV["Three CSV files"] --> UI["React + Vite"]
    UI -->|Local exports| PDF["PDF / CSV"]
    UI <-->|HTTPS| API["Amazon API Gateway"]
    API <--> L["AWS Lambda · Node.js 22"]
    L --> M["Shared calculation engine"]
    L <--> S["Amazon S3 · Aggregate inventory"]
    L <--> D["DynamoDB · Scenarios and actions"]
```

[CloudFormation](infra/stack.yml) provisions the infrastructure. Lambda serves the app and verifies calculations. The browser joins raw files locally and sends app names, totals, prices and constraints to the API. Saving a scenario writes to S3 and DynamoDB. Reopen it in the same browser for 30 days. Use synthetic data in the public demo.

## Run locally

Use Node.js 22 and npm. Open the URL printed by Vite.

```sh
npm ci
npm test
npm run dev
```

