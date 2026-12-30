param([switch]$SkipRecovery)
$ErrorActionPreference = 'Stop'
Set-Location "$PSScriptRoot/.."
New-Item -ItemType Directory -Force build/proof | Out-Null
if ((blood --version) -notmatch '^blood 0\.0\.27 ') { throw 'Use Blood 0.0.27' }
if (!$env:BLOOD_WASM_LD -and !(Get-Command wasm-ld -ErrorAction Ignore)) {
    $root = rustc --print sysroot
    $hostTriple = ((rustc -vV | Select-String '^host: ').Line -split ' ')[1]
    $env:BLOOD_WASM_LD = (Resolve-Path "$root/lib/rustlib/$hostTriple/bin/gcc-ld/wasm-ld.exe").Path
}
Push-Location proof
try {
    blood test --engine vm
    if ($LASTEXITCODE) { throw 'Blood test failed' }
    blood test --offline
    if ($LASTEXITCODE) { throw 'Native tests failed' }
    blood build --offline -o ../build/proof/rhyme.exe
    if ($LASTEXITCODE) { throw 'Native build failed' }
    blood build --offline --target wasm32-unknown-unknown --emit cdylib -o ../build/proof/rhyme.wasm
    if ($LASTEXITCODE) { throw 'WASM build failed' }
} finally { Pop-Location }
. "$PSScriptRoot/offline.ps1"
Invoke-BlockedProof build/proof/rhyme.exe {
    node proof/browser.mjs
    if ($LASTEXITCODE) { throw 'Browser or native proof failed' }
}
if (!$SkipRecovery) { & "$PSScriptRoot/recovery.ps1" }

