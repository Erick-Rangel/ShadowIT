$ErrorActionPreference='Stop'
Set-Location (Split-Path $PSScriptRoot -Parent)
$env:AWS_REGION='us-east-2'
$stack='ShadowITDemo'
npm.cmd test
if($LASTEXITCODE){throw 'Pruebas fallidas'}
npm.cmd run build
if($LASTEXITCODE){throw 'Compilación fallida'}
aws cloudformation deploy --stack-name $stack --template-file infra/stack.yml --capabilities CAPABILITY_IAM --no-fail-on-empty-changeset
if($LASTEXITCODE){throw 'Error de infraestructura'}
$outputs=aws cloudformation describe-stacks --stack-name $stack --query 'Stacks[0].Outputs' | ConvertFrom-Json
$name=($outputs | Where-Object OutputKey -eq Function).OutputValue
Compress-Archive -Path dist/index.html,dist/index.mjs,dist/fix.mjs,dist/engine.mjs,dist/optimizer.mjs,dist/prices.mjs,dist/actions.mjs,dist/scenarios.mjs,dist/aws-store.mjs,dist/app.css,dist/app.js,dist/report.js -DestinationPath app.zip -Force
aws lambda update-function-code --function-name $name --zip-file fileb://app.zip --query LastUpdateStatus
if($LASTEXITCODE){throw 'Error de publicación'}
aws lambda wait function-updated --function-name $name
if($LASTEXITCODE){throw 'Error al actualizar'}
($outputs | Where-Object OutputKey -eq Url).OutputValue
