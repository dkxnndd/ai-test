using UnityEngine;
using UnityEngine.Playables;
using UnityEngine.Animations;
using System.Collections.Generic;

namespace Yukina
{
    public class YukinaStage : MonoBehaviour
    {
        [Header("Optional full-body model and motion")]
        public GameObject humanoidPrefab;
        public AnimationClip bodyMotion;
        public bool poseArmsWhenNoClip=true;
        [Tooltip("Change the 7 names to match the new mesh, keeping this order.")]
        public string[] faceChannels={"Blink","Smile","Pout","Angry","Wink","Blush","Love"};
        [Header("Studio bindings")]
        public Transform portrait, head, leftEar, rightEar;
        public Camera lens;
        public AnimationClip[] gestures;
        [HideInInspector] public float blink, smile, pout, angry, wink, blush, love, turn, nod, lean, twitch;
        [HideInInspector] public float raiseHand, wave;
        struct Binding
        {
            public SkinnedMeshRenderer r;
            public int[] ids;
            public bool eye;
            public int palette;
        }

        readonly List<Binding> bindings=new List<Binding>();
        readonly float[] weights=new float[7];
        readonly string[] buttons={"Idle","Hello","Blink","Smile","Turn","Pout","Angry","Wink","Blush","Love"};
        MaterialPropertyBlock palette;
        GameObject actor;
        Transform neckBone;
        Quaternion rest;
        // Optional posing for a neutral Humanoid rig, in the character's own frame.
        sealed class Arm
        {
            readonly Transform chest, upper, elbow, hand;
            readonly Quaternion restUpper, restLower;
            readonly float sign;
            public Arm(Animator rig,bool right)
            {
                sign=right?1:-1;
                chest=rig.transform;
                upper=rig.GetBoneTransform(right?HumanBodyBones.RightUpperArm:HumanBodyBones.LeftUpperArm);
                elbow=rig.GetBoneTransform(right?HumanBodyBones.RightLowerArm:HumanBodyBones.LeftLowerArm);
                hand=rig.GetBoneTransform(right?HumanBodyBones.RightHand:HumanBodyBones.LeftHand);
                if(upper!=null && elbow!=null)
                {
                    restUpper=upper.localRotation;
                    restLower=elbow.localRotation;
                }
            }
            public void Pose(float up,float swing)
            {
                if(upper==null || elbow==null || hand==null) return;
                upper.localRotation=restUpper;
                elbow.localRotation=restLower;
                Vector3 side=chest.right*sign, front=chest.forward;
                Vector3 arm=Vector3.Lerp(.19f*side-chest.up,.77f*side-.52f*chest.up+.36f*front,up);
                Vector3 forearm=Vector3.Lerp(.07f*side-chest.up+.24f*front,
                    chest.up+(.07f+.42f*swing)*side+.18f*front,up);
                upper.rotation=Quaternion.FromToRotation(elbow.position-upper.position,arm)*upper.rotation;
                elbow.rotation=Quaternion.FromToRotation(hand.position-elbow.position,forearm)*elbow.rotation;
            }
        }
        Arm rightArm, leftArm;
        PlayableGraph graph;
        AnimationClipPlayable playing;
        Vector3 focus;
        float framing, elapsed, yaw, elevation, zoom=1;
        int selected=1;

        void Start()
        {
            palette=new MaterialPropertyBlock();
            focus=new Vector3(0,.005f,0);
            framing=.266f;
            if(humanoidPrefab!=null)
            {
                actor=Instantiate(humanoidPrefab,transform);
                actor.transform.localPosition=Vector3.zero;
                var animator=actor.GetComponentInChildren<Animator>();
                if(animator==null || !animator.isHuman || animator.avatar==null || !animator.avatar.isValid)
                {
                    Debug.LogWarning("A valid Humanoid Avatar is required. Showing the portrait.");
                    Destroy(actor);
                    actor=null;
                }
                else
                {
                    animator.applyRootMotion=false;
                    animator.cullingMode=AnimatorCullingMode.AlwaysAnimate;
                    neckBone=animator.GetBoneTransform(HumanBodyBones.Head);
                    if(neckBone!=null) rest=neckBone.localRotation;
                    // Unity Humanoid normally faces +Z. The portrait and camera face opposite ways.
                    if(Vector3.Dot(animator.transform.forward,Vector3.forward)>0)
                        actor.transform.Rotate(0,180,0,Space.World);
                    rightArm=new Arm(animator,true);
                    leftArm=new Arm(animator,false);
                    portrait.gameObject.SetActive(false);
                    var surfaces=actor.GetComponentsInChildren<Renderer>();
                    if(surfaces.Length>0)
                    {
                        Bounds box=surfaces[0].bounds;
                        foreach(var r in surfaces) box.Encapsulate(r.bounds);
                        focus=box.center;
                        framing=Mathf.Max(.12f,box.extents.y*1.12f);
                    }
                    if(bodyMotion!=null && bodyMotion.isHumanMotion && !bodyMotion.legacy)
                    {
                        graph=PlayableGraph.Create("Yukina Motion");
                        var output=AnimationPlayableOutput.Create(graph,"Body",animator);
                        playing=AnimationClipPlayable.Create(graph,bodyMotion);
                        output.SetSourcePlayable(playing);
                        graph.Play();
                    }
                    else if(bodyMotion!=null) Debug.LogWarning("Body Motion must be imported as Humanoid.");
                }
            }
            GameObject source=actor!=null?actor:portrait.gameObject;
            foreach(var r in source.GetComponentsInChildren<SkinnedMeshRenderer>())
            {
                Mesh mesh=r.sharedMesh;
                if(mesh==null || mesh.blendShapeCount==0) continue;
                int[] ids=new int[7];
                for(int i=0;i<7;i++)
                    ids[i]=i<faceChannels.Length?mesh.GetBlendShapeIndex(faceChannels[i]):-1;
                bool eye=r.name.StartsWith("Iris.")||r.name.StartsWith("Sclera.")||r.name.StartsWith("Lashes.");
                int layer=actor!=null?0:r.name.StartsWith("Face ")?1:r.name.StartsWith("Iris.")?2:0;
                bindings.Add(new Binding {r=r,ids=ids,eye=eye,palette=layer});
            }
        }

        void LateUpdate()
        {
            if(gestures==null || gestures.Length!=buttons.Length || lens==null) return;
            elapsed+=Time.deltaTime;
            AnimationClip clip=gestures[selected];
            if(elapsed>=clip.length)
            {
                elapsed=0;
                selected=0;
                clip=gestures[0];
            }
            clip.SampleAnimation(gameObject,elapsed);
            if(graph.IsValid() && playing.GetTime()>=bodyMotion.length) playing.SetTime(0);
            Quaternion look=Quaternion.Euler(-nod,turn,lean);
            if(actor==null)
            {
                head.localRotation=look;
                leftEar.localRotation=Quaternion.Euler(0,0,twitch);
                rightEar.localRotation=Quaternion.Euler(0,0,-.75f*twitch);
            }
            else if(!graph.IsValid())
            {
                if(neckBone!=null) neckBone.localRotation=rest*look;
                if(poseArmsWhenNoClip)
                {
                    rightArm.Pose(raiseHand,wave);
                    leftArm.Pose(0,0);
                }
            }

            weights[0]=blink; weights[1]=smile; weights[2]=pout; weights[3]=angry;
            weights[4]=wink; weights[5]=blush; weights[6]=love;
            foreach(Binding b in bindings)
            {
                for(int i=0;i<7;i++) if(b.ids[i]>=0)
                    b.r.SetBlendShapeWeight(b.ids[i],100f*Mathf.Clamp01(weights[i])*(b.eye && i>0?1f-blink:1f));
                if(b.palette!=0)
                {
                    float value=b.palette==1?blush+love*.48f+angry*.12f+pout*.1f:love;
                    palette.SetFloat("_Variant",Mathf.Clamp01(value));
                    b.r.SetPropertyBlock(palette);
                }
            }
            var orbit=Quaternion.Euler(elevation,yaw,0);
            lens.orthographicSize=framing/zoom*Mathf.Max(1,0.87f/lens.aspect);
            var target=focus;
            if(zoom>1 && actor==null) target.y+=Mathf.Min(1,zoom-1)*.061f;
            if(zoom>1 && actor!=null && neckBone!=null) target=Vector3.Lerp(focus,neckBone.position,Mathf.Clamp01((zoom-1)*.55f));
            lens.transform.SetPositionAndRotation(target+orbit*Vector3.back*Mathf.Max(1,framing*3),orbit);
        }

        void OnGUI()
        {
            Event e=Event.current;
            float width=Mathf.Min(710,Screen.width-12);
            int columns=width<565?5:10;
            float y=Screen.height-(buttons.Length/columns)*36-10;
            if(e.mousePosition.y<y)
            {
                if(e.type==EventType.MouseDrag && e.button==0)
                {
                    yaw-=e.delta.x*.45f;
                    elevation=Mathf.Clamp(elevation+e.delta.y*.26f,-28,28);
                    e.Use();
                }
                else if(e.type==EventType.ScrollWheel){zoom=Mathf.Clamp(zoom-e.delta.y*.055f,.64f,3.8f);e.Use();}
                else if(e.type==EventType.MouseDown && e.clickCount==2){yaw=elevation=0;zoom=1;e.Use();}
            }
            Color saved=GUI.backgroundColor;
            for(int i=0;i<buttons.Length;i++)
            {
                GUI.backgroundColor=selected==i?new Color(.57f,.72f,1):saved;
                Rect box=new Rect((Screen.width-width)*.5f+(i%columns)*width/columns,y+(i/columns)*36,width/columns-2,34);
                if(GUI.Button(box,buttons[i])){elapsed=0;selected=i;}
            }
            GUI.backgroundColor=saved;
        }

        void OnDestroy(){if(graph.IsValid()) graph.Destroy();}
    }
}
