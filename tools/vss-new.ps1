$ErrorActionPreference = 'Stop'
try {
  $r = Invoke-CimMethod -ClassName Win32_ShadowCopy -MethodName Create -Arguments @{ Volume = 'C:\'; Context = 'ClientAccessible' }
  Start-Sleep -Seconds 4
  $newest = Get-CimInstance -ClassName Win32_ShadowCopy | Sort-Object InstallDate -Descending | Select-Object -First 1
  Write-Output ("SHADOW=" + $newest.DeviceObject)
} catch {
  Write-Output ("ERR: " + $_.Exception.Message)
}
