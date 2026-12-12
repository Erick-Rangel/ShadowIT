# Solo lectura. No crea recursos, cambia el plan ni consulta Cost Explorer.
param([string]$Profile)
$ErrorActionPreference = 'Stop'
$options = @('--region','us-east-1','--output','json','--no-cli-pager')
if ($Profile) { $options += @('--profile',$Profile) }
$plan = aws freetier get-account-plan-state @options | ConvertFrom-Json
if ($LASTEXITCODE -ne 0) { throw 'No se pudo consultar el plan.' }
[PSCustomObject]@{
    Plan = $plan.accountPlanType
    Estado = $plan.accountPlanStatus
    Saldo = $plan.accountPlanRemainingCredits.amount
    Moneda = $plan.accountPlanRemainingCredits.unit
    Vencimiento = $plan.accountPlanExpirationDate
} | Format-List
if ($plan.accountPlanType -ne 'FREE') {
    Write-Warning 'Verifica las tarifas antes de crear recursos. El plan no es gratuito.'
}
$items = aws freetier list-account-activities @options | ConvertFrom-Json
if ($LASTEXITCODE -ne 0) { throw 'No se pudieron consultar las actividades.' }
$items.activities | Select-Object @{Name='Actividad';Expression={$_.title}},@{Name='Estado';Expression={$_.status}},@{Name='USD';Expression={$_.reward.credit.amount}} | Format-Table -Wrap
Write-Output 'Las recompensas tienen un tope conjunto. Verifica el saldo en la consola.'
