$ErrorActionPreference = 'Stop'
try {
  $r = Invoke-CimMethod -ClassName Win32_ShadowCopy -MethodName Create -Arguments @{ Volume = 'C:\'; Context = 'ClientAccessible' }
  Write-Output ("ReturnValue=" + $r.ReturnValue)
  Start-Sleep -Seconds 3
  $shadows = Get-CimInstance -ClassName Win32_ShadowCopy
  foreach ($s in $shadows) {
    Write-Output ($s.DeviceObject)
  }
} catch {
  Write-Output ("ERR: " + $_.Exception.Message)
}
