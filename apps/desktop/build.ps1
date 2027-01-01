param([switch]$HostOnly)
$ErrorActionPreference='Stop'
Set-Location "$PSScriptRoot/../.."
New-Item -ItemType Directory -Force build/studio,build/audio |Out-Null
$hashes=@{
'naudio.core'='794645DBFD30E4880663D52D9D9224D55C301FA54228FF623C95D572C7887347'
'naudio.winmm'='48DA978D715F219489C050EE8C32C64F80FF73718EBA237EBCBC636BA5902BE3'
'naudio.wasapi'='C8396B8DBAB86A2619EDFD9158BEAF18C21CB86677099B5594950FD8651B9D1A'
}
foreach($name in $hashes.Keys){
 $zip="build/audio/$name.zip"
 if(!(Test-Path $zip)){Invoke-WebRequest "https://api.nuget.org/v3-flatcontainer/$name/2.2.1/$name.2.2.1.nupkg" -OutFile $zip}
 if((Get-FileHash $zip).Hash -ne $hashes[$name]){throw 'Audio package checksum mismatch'}
 Expand-Archive $zip "build/audio/$name" -Force
 Copy-Item "build/audio/$name/lib/netstandard2.0/*.dll" build/studio
}
$manifest=Get-Content corpus/manifest.json -Raw|ConvertFrom-Json
if((Get-FileHash corpus/cmudict.dict).Hash -ne $manifest.sha256.'cmudict.dict'){throw 'Dictionary checksum mismatch'}
if(!$HostOnly){
 if((blood --version) -notmatch '^blood 0\.0\.27 '){throw 'Use Blood 0.0.27'}
 Push-Location core
 try{
 blood test --offline
 if($LASTEXITCODE){throw 'Blood tests failed'}
 blood build --offline --release --emit cdylib -o ../build/studio/Phonetics.dll
 if($LASTEXITCODE){throw 'Blood build failed'}
 }finally{Pop-Location}
}
Copy-Item corpus/wordnet.tsv,corpus/manifest.json,corpus/cmudict.dict,apps/desktop/NAudio-license.txt,LICENSE build/studio
if((Get-FileHash corpus/wordnet.tsv).Hash -ne $manifest.sha256.'wordnet.tsv'){throw 'WordNet checksum mismatch'}
Copy-Item corpus/WORDNET-LICENSE build/studio/WordNet-license.txt
Copy-Item corpus/LICENSE build/studio/CMUdict-license.txt
$fx="$env:windir\Microsoft.NET\Framework64\v4.0.30319"
$refs=@('WindowsBase','PresentationCore','PresentationFramework')|ForEach-Object {"/r:$fx\WPF\$_.dll"}
$refs+=Get-ChildItem build/studio/NAudio*.dll|ForEach-Object {"/r:$($_.FullName)"}
& "$fx\csc.exe" /nologo /codepage:65001 /target:winexe /win32icon:assets/brand/favicon.ico /resource:assets/brand/favicon.ico,favicon.ico /resource:apps\desktop\Studio.xaml,Studio.xaml /platform:x64 /optimize+ /r:System.Xaml.dll /r:System.Web.Extensions.dll "/r:$fx\netstandard.dll" @refs /out:build\studio\BloodRhymes.exe apps\desktop\Studio.cs apps\desktop\Explore.cs apps\desktop\Transport.cs
if($LASTEXITCODE){throw 'Host build failed'}
$p=Start-Process build/studio/BloodRhymes.exe -WindowStyle Hidden -ArgumentList '--test' -PassThru -Wait
if($p.ExitCode){Get-Content "$env:TEMP/BloodRhymes-error.log" -Tail 14;throw "Test failed $($p.ExitCode)"}
Get-Content build/studio-test.txt
Copy-Item apps/desktop/README.md build/studio/README.md
$files=Get-ChildItem build/studio -File | Where-Object Extension -in '.md','.txt','.tsv','.dict','.exe','.dll','.json',''
Compress-Archive -LiteralPath $files.FullName -DestinationPath build/BloodRhymes-Studio-0.10.0-win-x64.zip -Force
