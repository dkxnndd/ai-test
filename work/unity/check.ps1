# Run under PowerShell 7. Tests payload and curves separately from the Unity Editor.
$ErrorActionPreference = 'Stop'
$src=Join-Path $PSScriptRoot 'Studio/Assets/Yukina'
$editor=Join-Path $src 'Editor'
foreach($file in (Get-ChildItem $src -Recurse -Filter *.cs)) {
    $syntax=[Microsoft.CodeAnalysis.CSharp.CSharpSyntaxTree]::ParseText([IO.File]::ReadAllText($file.FullName))
    $errors=@($syntax.GetDiagnostics() | Where-Object Severity -eq Error)
    if ($errors.Count) { throw ($errors -join [Environment]::NewLine) }
}
Add-Type -Path (Join-Path $editor 'PortraitData.cs')
$p=[Yukina.EditorTools.PortraitData]::Load((Join-Path $PSScriptRoot 'Studio/SourceData/Portrait.bin'))
if ($p.Length -ne 22 -or ($p|Measure-Object count -Sum).Sum -ne 84694) {throw 'Bad mesh count'}
if (($p|ForEach-Object {$_.triangles.Length/3}|Measure-Object -Sum).Sum -ne 139722) {throw 'Bad triangle count'}
if (($p|ForEach-Object {$_.shapes.Keys}|Sort-Object -Unique) -join ',' -ne 'Angry,Blink,Blush,Love,Pout,Smile,Wink') {throw 'Bad shape keys'}
if ((@($p|Where-Object layer -ne 0)).Count -ne 3) {throw 'Bad palette count'}
if (@($p|Where-Object group -NotIn @('Head','NeckBase','Outfit','Nekomimi.L','Nekomimi.R','Hairstyle')).Count) {throw 'Unexpected part group'}
$driver=Get-Content (Join-Path $src 'YukinaStage.cs') -Raw -Encoding utf8
# Test doubles for key value recording. These don't simulate Unity rendering or animation playback.
$recorder=@"
namespace UnityEngine {
    public class Keyframe {
        public float time, value;
        public Keyframe(float t,float v,float a,float b) {time=t;value=v;}
    }
    public class AnimationCurve : System.Collections.Generic.List<Keyframe>{
        public void AddKey(Keyframe k) {Add(k);}
    }
    public class AnimationClip {
        public string name;
        public int frameRate;
        public System.Collections.Generic.Dictionary<string,AnimationCurve> keys=new System.Collections.Generic.Dictionary<string,AnimationCurve>();
        public void SetCurve(string path,System.Type type,string key,AnimationCurve c) {keys[key]=c;}
    }
}
namespace UnityEditor {
    public static class AssetDatabase { public static void CreateAsset(object c,string path){} }
}
namespace Yukina {public class YukinaStage{}}
"@
$gestures=Get-Content (Join-Path $editor 'GestureAssets.cs') -Raw -Encoding utf8
Add-Type -TypeDefinition ($gestures + [Environment]::NewLine + $recorder)
$clips=[Yukina.EditorTools.GestureAssets]::Create('scratch')
if ($clips.Length -ne 10) {throw 'Missing gestures'}
foreach ($clip in $clips) {
    if ($clip.keys.Count -ne 13) {throw 'Unbound curve'}
    foreach ($key in $clip.keys.Keys) {
        if ($driver -notmatch ('\b'+$key+'\b')) {throw ('Missing field '+$key)}
        $c=$clip.keys[$key]
        if ($c[0].time -ne 0 -or $c[0].value -ne 0 -or $c[-1].value -ne 0) {throw ('Non-neutral endpoints '+$key)}
        for ($i=1;$i -lt $c.Count;$i++){
            if ($c[$i].time -le $c[$i-1].time) {throw 'Curve keys out of order'}
        }
    }
}
if (($clips[1].keys['raiseHand'] | Measure-Object value -Maximum).Maximum -ne 1) {throw 'Missing arm pose'}
Write-Output 'Validated syntax, 22 mesh parts, 84694 vertices, 139722 triangles, 7 face channels, 10 gestures and 130 curve bindings.'