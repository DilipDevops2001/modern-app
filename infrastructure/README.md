# NexaCommerce Infrastructure

This workspace currently contains Helm deployment assets for the three independently runnable services discovered in the application repository:

- `auth-service`
- `product-service`
- `frontend`

`user-service`, `order-service`, `notification-service`, and separate customer/admin portals are currently placeholders or not present, so they are intentionally not represented as deployable Helm releases yet.

## Layout

```text
infrastructure/
├── argocd/
│   └── nexacommerce-applicationset.yaml
├── database/
├── helm/
│   ├── charts/
│   │   ├── auth-service/
│   │   ├── product-service/
│   │   └── frontend/
│   └── environments/
│       ├── dev/
│       ├── staging/
│       └── prod/
└── README.md
```

PostgreSQL is deliberately not deployed by Helm. Local Compose owns PostgreSQL; production is expected to use Amazon RDS.

## Helm commands

Run from the repository root:

```powershell
helm lint infrastructure/helm/charts/auth-service
helm lint infrastructure/helm/charts/product-service
helm lint infrastructure/helm/charts/frontend

helm template auth-service infrastructure/helm/charts/auth-service -f infrastructure/helm/environments/dev/auth-service-values.yaml
helm template product-service infrastructure/helm/charts/product-service -f infrastructure/helm/environments/dev/product-service-values.yaml
helm template frontend infrastructure/helm/charts/frontend -f infrastructure/helm/environments/dev/frontend-values.yaml
```

The current environment does not have Helm installed; install Helm before running these validations.

## Release model

Each chart is an independent Helm release and uses immutable image tags in staging/production values. Use `helm history` and `helm rollback` for release rollback. Argo CD consumes the `ApplicationSet` and creates one Application per service/environment pair.

Sensitive values are references to existing Kubernetes Secrets. Production Secret creation should be handled by External Secrets Operator backed by AWS Secrets Manager or SSM Parameter Store.
