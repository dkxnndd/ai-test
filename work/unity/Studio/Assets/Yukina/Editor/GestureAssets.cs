using UnityEngine;
using UnityEditor;

namespace Yukina.EditorTools
{
    // All poses are keyed locally in seconds. No external animation files.
    public static class GestureAssets
    {
        static readonly string[] Names={"Idle","Hello","Blink","Smile","Turn","Pout","Angry","Wink","Blush","Love"};
        static readonly string[] Fields={"blink","smile","pout","angry","wink","blush","love","turn","nod","lean","twitch","raiseHand","wave"};
        static readonly float[] Times={4.7f,3.35f,.46f,2.8f,3.4f,2.65f,2.88f,1.75f,3.4f,3.25f};
        static void Keys(AnimationClip clip,string field,params float[] values)
        {
            var curve=new AnimationCurve();
            for(int i=0;i<values.Length;i+=2) curve.AddKey(new Keyframe(values[i],values[i+1],0,0));
            clip.SetCurve("",typeof(YukinaStage),field,curve);
        }
        public static AnimationClip[] Create(string folder)
        {
            var clips=new AnimationClip[Names.Length];
            for(int i=0;i<clips.Length;i++)
            {
                AnimationClip c=clips[i]=new AnimationClip{name=Names[i],frameRate=60};
                float t=Times[i];
                foreach(string field in Fields) Keys(c,field,0,0,t,0);
                switch(i)
                {
                    case 0:
                        Keys(c,"blink",0,0,1.89f,0,1.98f,1,2.1f,0,4.1f,0,4.18f,1,4.31f,0,t,0);
                        Keys(c,"lean",0,0,1.8f,1.6f,3.7f,-1,t,0);
                        Keys(c,"turn",0,0,1.5f,4,3.8f,-3,t,0);
                        Keys(c,"twitch",0,0,2.1f,0,2.26f,-6,2.45f,2,2.69f,0,t,0);
                        break;
                    case 1:
                        Keys(c,"raiseHand",0,0,.27f,.12f,.85f,1,2.31f,1,3.12f,0,t,0);
                        Keys(c,"wave",0,0,.55f,1,.88f,-.62f,1.2f,.84f,1.56f,-.65f,1.9f,.77f,2.26f,-.51f,2.66f,.44f,t,0);
                        Keys(c,"turn",0,0,.6f,-11,1.85f,-4,2.58f,6,t,0);
                        Keys(c,"nod",0,0,.52f,6,.96f,-2,1.6f,0,t,0);
                        Keys(c,"blink",0,0,.43f,0,.52f,1,.67f,0,t,0);
                        Keys(c,"smile",0,0,.38f,.13f,1.1f,1,2.4f,.86f,t,0);
                        Keys(c,"lean",0,0,1.5f,5,2.3f,3,t,0);
                        Keys(c,"twitch",0,0,.4f,-8,.76f,2,1.15f,0,t,0);
                        break;
                    case 2:
                        Keys(c,"blink",0,0,.1f,1,.15f,1,.31f,0,t,0);
                        break;
                    case 3:
                        Keys(c,"smile",0,0,.46f,1,1.85f,.9f,t,0);
                        Keys(c,"lean",0,0,.63f,4,1.9f,3,t,0);
                        break;
                    case 4:
                        Keys(c,"turn",0,0,.76f,-22,1.14f,-22,2.24f,21,2.6f,21,t,0);
                        Keys(c,"blink",0,0,1.4f,0,1.52f,1,1.65f,0,t,0);
                        Keys(c,"nod",0,0,.84f,3,1.8f,0,2.49f,2,t,0);
                        break;
                    case 5:
                        Keys(c,"pout",0,0,.4f,1,1.9f,1,t,0);
                        Keys(c,"turn",0,0,.78f,8,1.7f,9,t,0);
                        Keys(c,"lean",0,0,.43f,-6,1.6f,-4,t,0);
                        break;
                    case 6:
                        Keys(c,"angry",0,0,.33f,1,2,1,t,0);
                        Keys(c,"nod",0,0,.46f,6,1.93f,3,t,0);
                        Keys(c,"twitch",0,0,.42f,-13,1.8f,-9,t,0);
                        break;
                    case 7:
                        Keys(c,"wink",0,0,.21f,1,.93f,1,1.2f,0,t,0);
                        Keys(c,"lean",0,0,.42f,8,1.11f,6,t,0);
                        Keys(c,"twitch",0,0,.27f,8,.47f,1,.86f,4,t,0);
                        break;
                    case 8:
                        Keys(c,"blush",0,0,.86f,1,2.54f,1,t,0);
                        Keys(c,"turn",0,0,.66f,-10,1.81f,-8,2.58f,-3,t,0);
                        Keys(c,"nod",0,0,.95f,5,2.1f,4,t,0);
                        break;
                    case 9:
                        Keys(c,"love",0,0,.43f,1,2.51f,1,t,0);
                        Keys(c,"lean",0,0,.74f,-6,2.2f,-3,t,0);
                        Keys(c,"twitch",0,0,.36f,9,1.11f,1,1.84f,6,t,0);
                        break;
                }
                AssetDatabase.CreateAsset(c,folder+"/"+c.name+".anim");
            }
            return clips;
        }
    }
}
