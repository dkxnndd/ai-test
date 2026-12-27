$ErrorActionPreference='Stop'
$root=(Resolve-Path (Join-Path $PSScriptRoot '../..')).Path
$previous=Join-Path $root 'work/unity/Studio'
$out=Join-Path $root 'outputs'
$name=Join-Path $out 'Yukina-Studio-08.zip'
if(Test-Path -LiteralPath $name){throw "An archive already exists"}
$files=[ordered]@{
 'README.txt'=Join-Path $PSScriptRoot 'README.md'
 'Yukina-08.vrm'=Join-Path $out 'Yukina-08.vrm'
 'Yukina-Hello-08.glb'=Join-Path $out 'Yukina-Hello-08.glb'
 'Studio/ProjectSettings/ProjectVersion.txt'=Join-Path $previous 'ProjectSettings/ProjectVersion.txt'
 'Studio/Packages/manifest.json'=Join-Path $previous 'Packages/manifest.json'
 'Studio/Assets/Yukina/YukinaStage.cs'=Join-Path $previous 'Assets/Yukina/YukinaStage.cs'
 'Studio/Assets/Yukina/Editor/GestureAssets.cs'=Join-Path $previous 'Assets/Yukina/Editor/GestureAssets.cs'
 'Studio/Assets/Yukina/Editor/ConnectSnowdrop.cs'=Join-Path $PSScriptRoot 'ConnectSnowdrop.cs'
}
foreach($f in $files.Values){
  if(!(Test-Path -LiteralPath $f -PathType Leaf)){throw "Missing $f"}
  if($f.EndsWith('.cs')){
   $syntax=[Microsoft.CodeAnalysis.CSharp.CSharpSyntaxTree]::ParseText([IO.File]::ReadAllText($f))
   $errors=@($syntax.GetDiagnostics()|Where-Object Severity -eq Error)
   if($errors.Count){throw ($errors -join [Environment]::NewLine)}
  }
}
$archive=[IO.Compression.ZipFile]::Open($name,'Create')
try{
 foreach($n in $files.Keys){[void][IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive,$files[$n],$n,'Optimal')}
}finally{$archive.Dispose()}
$archive=[IO.Compression.ZipFile]::OpenRead($name)
try{
 if($archive.Entries.Count -ne $files.Count){throw 'Incorrect entry count'}
 foreach($n in $files.Keys){
  $stream=$archive.GetEntry($n).Open()
  try{if((Get-FileHash -InputStream $stream).Hash -ne (Get-FileHash -LiteralPath $files[$n]).Hash){throw "Mismatch in $n"}}
  finally{$stream.Dispose()}
 }
}finally{$archive.Dispose()}
Write-Output "Verified all $($files.Count) entries and parsed the C# scripts."
Get-Item -LiteralPath $name|Select-Object Name,Length