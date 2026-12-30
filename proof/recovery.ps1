$ErrorActionPreference = 'Stop'
Set-Location "$PSScriptRoot/.."
$dir = Join-Path (Resolve-Path build/proof) ([guid]::NewGuid().ToString())
New-Item -ItemType Directory $dir | Out-Null
$src = Get-Content apps/desktop/Preview.cs -Raw
$point = 'File.WriteAllText(pendingPath, lyrics.Text);'
if (!$src.Contains($point)) { throw 'Save boundary changed' }
# Inject a crash only into a disposable test build, after write and before replace.
$src.Replace($point, $point + ' Recovery.Interrupt(pendingPath);') | Set-Content "$dir\Preview.cs" -Encoding utf8
& "$env:SystemRoot/Microsoft.NET/Framework64/v4.0.30319/csc.exe" /nologo /codepage:65001 /main:BloodRhymes.Recovery "/out:$dir\check.exe" "$dir\Preview.cs" proof\Recovery.cs
if ($LASTEXITCODE) { throw 'Failed to compile recovery harness' }
. "$PSScriptRoot/offline.ps1"
Invoke-BlockedProof "$dir\check.exe" {
    & "$dir\check.exe" write "$dir\draft.txt"
    if ($LASTEXITCODE -ne -1 -and $LASTEXITCODE -ne 1) { throw "Unexpected crash result $LASTEXITCODE" }
    & "$dir\check.exe" reopen "$dir\draft.txt"
    if ($LASTEXITCODE) { throw "Recovery failed $LASTEXITCODE" }
}
