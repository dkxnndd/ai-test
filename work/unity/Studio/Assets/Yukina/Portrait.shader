Shader "Yukina/Portrait"
{
    Properties
    {
        _MainTex ("Face palette", 2D) = "white" {}
        _Layer ("Palette index", Float) = 0
        _Variant ("Alternate palette", Range(0,1)) = 0
    }
    SubShader
    {
        Tags { "RenderType"="Opaque" "RenderPipeline"="UniversalPipeline" "Queue"="Geometry" }
        Cull Off
        ZWrite On
        Pass
        {
            Tags { "LightMode"="SRPDefaultUnlit" }
            HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            TEXTURE2D(_MainTex);
            SAMPLER(sampler_MainTex);
            CBUFFER_START(UnityPerMaterial)
                float _Variant, _Layer;
            CBUFFER_END
            struct Input { float4 vertex:POSITION; float3 normal:NORMAL; float4 color:COLOR; float2 uv:TEXCOORD0; };
            struct Output { float4 clip:SV_POSITION; half3 tint:COLOR0; float2 uv:TEXCOORD0; half3 normal:TEXCOORD1; };
            Output Vert(Input v)
            {
                Output o;
                o.clip = TransformObjectToHClip(v.vertex.xyz);
                o.tint = v.color.rgb;
                #if defined(UNITY_COLORSPACE_GAMMA)
                    o.tint = LinearToSRGB(o.tint);
                #endif
                o.uv=v.uv;
                o.normal=TransformObjectToWorldNormal(v.normal);
                return o;
            }
            half4 Frag(Output i):SV_Target
            {
                half3 c=i.tint;
                if (_Layer>0.5)
                {
                    half3 baseColor=SAMPLE_TEXTURE2D(_MainTex,sampler_MainTex,i.uv).rgb;
                    half3 altColor=SAMPLE_TEXTURE2D(_MainTex,sampler_MainTex,i.uv-float2(0,0.5)).rgb;
                    c*=lerp(baseColor,altColor,saturate(_Variant));
                }
                else
                {
                    float light=abs(dot(normalize(i.normal+float3(0,0,0.00001)),float3(-0.33,0.52,-0.79)));
                    c*=lerp(half3(0.89,0.90,0.975),half3(1,1,1),smoothstep(0.19,0.28,light));
                }
                return half4(c,1);
            }
            ENDHLSL
        }
    }
}