$ErrorActionPreference='Stop'
$root=(Resolve-Path (Join-Path $PSScriptRoot '../..')).Path
$out=Join-Path $root 'outputs'
$zip=Join-Path $out 'Yukina-Unity-07.zip'
if (Test-Path -LiteralPath $zip) { throw 'Move the previous ZIP to a separate backup first' }
$files=[ordered]@{}
$files['README.txt']=Join-Path $PSScriptRoot 'README.md'
foreach($entry in @('Yukina-Atelier-07.html','Yukina-ModelRoom-07.html','Yukina-07.glb','Yukina-07-Lite.glb')){
    $files['Preview/'+$entry]=Join-Path $out $entry
}
foreach($entry in @('Assets/Yukina/Editor/PortraitData.cs','Assets/Yukina/Editor/GestureAssets.cs','Assets/Yukina/Editor/BuildStudio.cs','Assets/Yukina/YukinaStage.cs','Assets/Yukina/Portrait.shader','Assets/Yukina/Atlas.png','SourceData/Portrait.bin','Packages/manifest.json','ProjectSettings/ProjectVersion.txt')){
    $files['Studio/'+$entry]=Join-Path $PSScriptRoot ('Studio/'+$entry)
}
foreach($f in $files.Values){if (!(Test-Path -LiteralPath $f -PathType Leaf)) {throw "Missing $f"}}
$archive=[IO.Compression.ZipFile]::Open($zip,'Create')
try {
    foreach($n in $files.Keys){[void][IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive,$files[$n],$n,'Optimal')}
}finally{$archive.Dispose()}
$archive=[IO.Compression.ZipFile]::OpenRead($zip)
try{
    if ($archive.Entries.Count -ne $files.Count){throw 'Incorrect entry count'}
    foreach($n in $files.Keys){
        $stream=$archive.GetEntry($n).Open()
        try{
            if((Get-FileHash -InputStream $stream).Hash -ne (Get-FileHash -LiteralPath $files[$n]).Hash){throw "Mismatch in $n"}
        }finally{$stream.Dispose()}
    }
}finally{$archive.Dispose()}
Write-Output "Read back and verified all $($files.Count) entries"
Get-Item -LiteralPath $zip|Select-Object Name,Length