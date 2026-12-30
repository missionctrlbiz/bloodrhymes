function Invoke-BlockedProof([string]$Executable, [scriptblock]$Check) {
    $name = 'BloodRhymes-Proof-' + [guid]::NewGuid()
    $path = (Resolve-Path $Executable).Path
    New-NetFirewallRule -Name $name -DisplayName $name -Program $path -Direction Outbound -Action Block -Profile Any | Out-Null
    try {
        if ((Get-NetFirewallRule -Name $name -PolicyStore ActiveStore).Action -ne 'Block') { throw 'Outbound block inactive' }
        & $Check
    } finally {
        Remove-NetFirewallRule -Name $name
    }
}
