param(
  [ValidateSet("Debug", "Release")]
  [string]$Variant = "Debug"
)

$projectRoot = Split-Path -Parent $PSScriptRoot
$androidRoot = Join-Path $projectRoot "android"
$gradleWrapper = Join-Path $androidRoot "gradlew.bat"

if (-not (Test-Path $gradleWrapper)) {
  Write-Error "No existe android\\gradlew.bat. Ejecuta npm run cap:sync despues de configurar Capacitor."
  exit 1
}

Push-Location $androidRoot

try {
  & $gradleWrapper ("assemble$Variant")

  if ($LASTEXITCODE -ne 0) {
    exit $LASTEXITCODE
  }

  $apkPath = Join-Path $androidRoot ("app\\build\\outputs\\apk\\{0}\\app-{1}.apk" -f $Variant.ToLowerInvariant(), $Variant.ToLowerInvariant())

  if (Test-Path $apkPath) {
    Write-Host "APK generado en: $apkPath"
  } else {
    Write-Warning "Gradle termino sin error, pero no se encontro el APK esperado en $apkPath"
  }
}
finally {
  Pop-Location
}
