using System.Collections.Generic;
using System.IO;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;
using UnityEngine.SceneManagement;
using UnityEditor;
using UnityEditor.SceneManagement;

namespace Yukina.EditorTools
{
    public static class BuildStudio
    {
        const string Root = "Assets/Yukina/";
        const string DefaultFolder = "Assets/Yukina/Generated";
        const string Stage = "/YukinaStage.unity";
        static string Output;

        [InitializeOnLoadMethod]
        static void Schedule()
        {
            if(!Application.isBatchMode) EditorApplication.delayCall+=Initialize;
        }

        static void Initialize()
        {
            if(EditorApplication.isPlayingOrWillChangePlaymode || File.Exists(DefaultFolder+Stage)) return;
            if(!File.Exists("SourceData/Portrait.bin") || SessionState.GetBool("Yukina.FirstImport",false)) return;
            if(EditorApplication.isCompiling || EditorApplication.isUpdating)
            {
                EditorApplication.delayCall+=Initialize;
                return;
            }
            SessionState.SetBool("Yukina.FirstImport",true);
            Build();
        }

        static void Pipeline()
        {
            if(GraphicsSettings.defaultRenderPipeline is UniversalRenderPipelineAsset) return;
            var renderer=ScriptableObject.CreateInstance<UniversalRendererData>();
            AssetDatabase.CreateAsset(renderer,Output+"/Renderer.asset");
            ResourceReloader.ReloadAllNullIn(renderer,"Packages/com.unity.render-pipelines.universal");
            EditorUtility.SetDirty(renderer);
            var asset=UniversalRenderPipelineAsset.Create(renderer);
            AssetDatabase.CreateAsset(asset,Output+"/PortraitURP.asset");
            GraphicsSettings.defaultRenderPipeline=asset;
            QualitySettings.renderPipeline=asset;
        }

        static Transform Child(string name,Transform parent)
        {
            Transform t=new GameObject(name).transform;
            t.SetParent(parent,false);
            return t;
        }

        static Vector3[] Vectors(float[] a)
        {
            Vector3[] v=new Vector3[a.Length/3];
            for(int j=0;j<v.Length;j++) v[j]=new Vector3(a[3*j],a[3*j+1],a[3*j+2]);
            return v;
        }

        static void Part(PortraitData data, Transform parent, Material mat, int index)
        {
            Transform t=Child(data.name,parent);
            t.position=Vector3.zero;
            Mesh mesh=new Mesh {name=data.name};
            mesh.vertices=Vectors(data.positions);
            mesh.normals=Vectors(data.normals);
            Color[] tint=new Color[data.count];
            for(int i=0;i<data.count;i++)
                tint[i]=new Color(data.colors[3*i],data.colors[3*i+1],data.colors[3*i+2],1);
            mesh.colors=tint;
            if(data.uv!=null)
            {
                Vector2[] uv=new Vector2[data.count];
                for(int i=0;i<uv.Length;i++) uv[i]=new Vector2(data.uv[2*i],data.uv[2*i+1]);
                mesh.uv=uv;
            }
            mesh.triangles=data.triangles;
            foreach(var key in data.shapes) mesh.AddBlendShapeFrame(key.Key,100,Vectors(key.Value),null,null);
            mesh.RecalculateBounds();
            Renderer r;
            if(data.shapes.Count>0)
            {
                // A rigid parent joint carries the morphs. The head can turn without reskinning the face.
                var boneWeights=new BoneWeight[data.count];
                for(int i=0;i<data.count;i++) boneWeights[i]=new BoneWeight{boneIndex0=0,weight0=1};
                mesh.bindposes=new[]{parent.worldToLocalMatrix*t.localToWorldMatrix};
                mesh.boneWeights=boneWeights;
                var skin=t.gameObject.AddComponent<SkinnedMeshRenderer>();
                skin.bones=new[]{parent};
                skin.rootBone=parent;
                skin.sharedMesh=mesh;
                skin.updateWhenOffscreen=true;
                r=skin;
            }
            else
            {
                t.gameObject.AddComponent<MeshFilter>().sharedMesh=mesh;
                r=t.gameObject.AddComponent<MeshRenderer>();
            }
            r.sharedMaterial=mat;
            r.shadowCastingMode=ShadowCastingMode.Off;
            AssetDatabase.CreateAsset(mesh,Output+"/Part"+index.ToString("00")+".asset");
        }

        [MenuItem("Yukina/Create fresh stage")]
        public static void Build()
        {
            if(EditorApplication.isPlayingOrWillChangePlaymode) return;
            var input=PortraitData.Load("SourceData/Portrait.bin");
            Shader shader=AssetDatabase.LoadAssetAtPath<Shader>(Root+"Portrait.shader");
            var importer=AssetImporter.GetAtPath(Root+"Atlas.png") as TextureImporter;
            if(importer==null || shader==null) throw new InvalidDataException("Missing Atlas.png or Portrait.shader");
            importer.sRGBTexture=true;
            importer.textureCompression=TextureImporterCompression.Uncompressed;
            importer.wrapMode=TextureWrapMode.Clamp;
            importer.mipmapEnabled=true;
            importer.maxTextureSize=2048;
            importer.SaveAndReimport();
            var atlas=AssetDatabase.LoadAssetAtPath<Texture2D>(Root+"Atlas.png");
            Output=AssetDatabase.GenerateUniqueAssetPath(DefaultFolder);
            string guid=AssetDatabase.CreateFolder("Assets/Yukina",Path.GetFileName(Output));
            Output=AssetDatabase.GUIDToAssetPath(guid);
            if(string.IsNullOrEmpty(Output)) throw new IOException("Failed to create stage directory");
            Pipeline();
            Material[] materials=new Material[3];
            for(int i=0;i<3;i++)
            {
                var m=materials[i]=new Material(shader);
                m.SetFloat("_Layer",i);
                if(i>0) m.SetTexture("_MainTex",atlas);
                AssetDatabase.CreateAsset(m,Output+"/Palette"+i+".mat");
            }

            // Create additively to preserve an unsaved open scene.
            var previous=SceneManager.GetActiveScene();
            var scene=EditorSceneManager.NewScene(NewSceneSetup.EmptyScene,NewSceneMode.Additive);
            SceneManager.SetActiveScene(scene);
            var studio=new GameObject("Yukina Studio").AddComponent<YukinaStage>();
            var body=studio.portrait=Child("Portrait",studio.transform);
            var head=studio.head=Child("Head",body);
            var groups=new Dictionary<string,Transform>{
                {"Head",head}, {"Hairstyle",Child("Hairstyle",head)},
                {"NeckBase",Child("NeckBase",body)}, {"Outfit",Child("Outfit",body)},
                {"Nekomimi.L",studio.leftEar=Child("Nekomimi.L",head)},
                {"Nekomimi.R",studio.rightEar=Child("Nekomimi.R",head)}
            };
            studio.leftEar.localPosition=new Vector3(.074f,.162f,0);
            studio.rightEar.localPosition=new Vector3(-.074f,.162f,0);
            for(int i=0;i<input.Length;i++)
                Part(input[i],groups[input[i].group],materials[input[i].layer],i);
            studio.gestures=GestureAssets.Create(Output);
            var cam=new GameObject("Camera").AddComponent<Camera>();
            cam.tag="MainCamera";
            cam.transform.position=new Vector3(0,.005f,-1);
            cam.nearClipPlane=.01f;
            cam.farClipPlane=40;
            cam.orthographic=true;
            cam.orthographicSize=.266f;
            cam.clearFlags=CameraClearFlags.SolidColor;
            cam.backgroundColor=new Color(.84f,.856f,.94f);
            studio.lens=cam;
            var key=new GameObject("Key Light").AddComponent<Light>();
            key.type=LightType.Directional;
            key.transform.rotation=Quaternion.Euler(32,-32,0);
            key.intensity=1.25f;
            AssetDatabase.SaveAssets();
            if(!EditorSceneManager.SaveScene(scene,Output+Stage)) throw new IOException("Cannot save stage");
            if(EditorBuildSettings.scenes.Length==0)
                EditorBuildSettings.scenes=new[]{new EditorBuildSettingsScene(Output+Stage,true)};
            if(previous.IsValid() && previous.isLoaded && !previous.isDirty && string.IsNullOrEmpty(previous.path))
                EditorSceneManager.CloseScene(previous,true);
            Selection.activeGameObject=studio.gameObject;
            Debug.Log("Yukina studio saved to "+Output+Stage+". Open this scene by itself before Play.");
        }
    }
}