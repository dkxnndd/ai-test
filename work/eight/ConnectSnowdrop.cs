using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.SceneManagement;
using System;
using System.IO;

namespace Yukina.EditorTools
{
    public static class ConnectSnowdrop
    {
        static string FindKey(GameObject avatar, params string[] suffixes)
        {
            foreach(string suffix in suffixes)
                foreach(var r in avatar.GetComponentsInChildren<SkinnedMeshRenderer>(true))
                {
                    Mesh m=r.sharedMesh;
                    if(!m) continue;
                    for(int i=0;i<m.blendShapeCount;i++)
                    {
                        string candidate=m.GetBlendShapeName(i);
                        if(candidate.EndsWith(suffix,StringComparison.OrdinalIgnoreCase)) return candidate;
                    }
                }
            return "__unassigned__";
        }

        [MenuItem("Yukina/Preview selected avatar")]
        static void Preview()
        {
            if(EditorApplication.isPlayingOrWillChangePlaymode) return;
            var model=Selection.activeObject as GameObject;
            var animator=model==null?null:model.GetComponentInChildren<Animator>(true);
            if(!model || !EditorUtility.IsPersistent(model) || !animator || !animator.avatar ||
               !animator.avatar.isValid || !animator.avatar.isHuman)
            {
                EditorUtility.DisplayDialog("Yukina", "请在 Project 面板选择已经导入、具有人形骨架的雪奈预制体。","确定");
                return;
            }
            if(!EditorSceneManager.SaveCurrentModifiedScenesIfUserWantsTo())return;
            var scene=EditorSceneManager.NewScene(NewSceneSetup.EmptyScene,NewSceneMode.Single);
            string folder=AssetDatabase.GUIDToAssetPath(AssetDatabase.CreateFolder("Assets","SnowdropStage"));
            if(string.IsNullOrEmpty(folder))throw new IOException("Failed to create stage folder");
            var stage=new GameObject("Yukina Studio").AddComponent<YukinaStage>();
            stage.portrait=new GameObject("Preview anchor").transform;
            stage.portrait.SetParent(stage.transform,false);
            stage.head=stage.leftEar=stage.rightEar=stage.portrait;
            stage.humanoidPrefab=model;
            stage.faceChannels=new[]{
                FindKey(model,"EYE_Close"),FindKey(model,"MTH_Joy","MTH_Fun"),FindKey(model,"MTH_U"),
                FindKey(model,"ALL_Angry"),FindKey(model,"EYE_Joy_L"),FindKey(model,"BRW_Sorrow"),
                FindKey(model,"MTH_Fun")
            };
            stage.gestures=GestureAssets.Create(folder);
            var cam=new GameObject("Main Camera").AddComponent<Camera>();
            cam.tag="MainCamera";
            cam.transform.position=new Vector3(0,.85f,-3);
            cam.orthographic=true;
            cam.orthographicSize=1.03f;
            cam.nearClipPlane=.01f;
            cam.farClipPlane=50;
            cam.clearFlags=CameraClearFlags.SolidColor;
            cam.backgroundColor=new Color(.835f,.85f,.939f);
            stage.lens=cam;
            var light=new GameObject("Key").AddComponent<Light>();
            light.type=LightType.Directional;
            light.transform.rotation=Quaternion.Euler(27,-33,0);
            light.intensity=1.04f;
            RenderSettings.ambientLight=new Color(.7f,.68f,.8f);
            AssetDatabase.SaveAssets();
            var path=folder+"/Yukina08.unity";
            if(!EditorSceneManager.SaveScene(scene,path))throw new IOException("Could not save "+path);
            Selection.activeGameObject=stage.gameObject;
            Debug.Log("Created "+path+". Press Play to instantiate the avatar.");
        }
    }
}