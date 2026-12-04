$ErrorActionPreference = "Stop"
$desktop = [Environment]::GetFolderPath("Desktop")
$link = Join-Path $desktop "ORBIT.lnk"
$sh = New-Object -ComObject WScript.Shell
$s = $sh.CreateShortcut($link)
$s.TargetPath = "C:\Users\fezir\orbit\dist\Orbit.exe"
$s.WorkingDirectory = "C:\Users\fezir\orbit\dist"
$s.IconLocation = "C:\Users\fezir\orbit\dist\Orbit.exe,0"
$s.Description = "ORBIT game launcher"
$s.Save()
Write-Output ("desktop=" + $desktop)
Write-Output ("shortcut=" + (Test-Path $link))
