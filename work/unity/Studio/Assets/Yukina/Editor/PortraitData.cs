using System;
using System.IO;
using System.Text;
using System.Collections.Generic;

namespace Yukina.EditorTools
{
    public sealed class PortraitData
    {
        public string group, name;
        public int layer, count;
        public float[] positions, normals, colors, uv;
        public int[] triangles;
        public Dictionary<string,float[]> shapes = new Dictionary<string,float[]>();

        static int ReadInt(BinaryReader r, int min, int max)
        {
            int n = r.ReadInt32();
            if(n < min || n > max) throw new InvalidDataException("Value outside portrait format");
            return n;
        }

        static string Text(BinaryReader r)
        {
            return Encoding.UTF8.GetString(r.ReadBytes(ReadInt(r, 1, 96)));
        }

        static float[] ReadFloats(BinaryReader r, int count)
        {
            float[] result = new float[count];
            var raw = r.ReadBytes(count*4);
            if(raw.Length != count*4) throw new EndOfStreamException();
            Buffer.BlockCopy(raw, 0, result, 0, raw.Length);
            foreach(float f in result)
                if(float.IsNaN(f) || float.IsInfinity(f)) throw new InvalidDataException("Nonfinite vertex");
            return result;
        }

        public static PortraitData[] Load(string path)
        {
            using(var r = new BinaryReader(File.OpenRead(path)))
            {
                if(Encoding.ASCII.GetString(r.ReadBytes(4)) != "YK07") throw new InvalidDataException("Expected YK07");
                var parts = new PortraitData[ReadInt(r, 1, 64)];
                for(int j=0; j<parts.Length; j++)
                {
                    var p = parts[j] = new PortraitData();
                    p.group = Text(r);
                    p.name = Text(r);
                    p.layer = ReadInt(r, 0, 2);
                    int n = p.count = ReadInt(r, 1, 65535);
                    int indices = ReadInt(r, 3, 1000000);
                    if(indices%3 != 0) throw new InvalidDataException("Bad triangle count");
                    int shapes = ReadInt(r, 0, 32);
                    p.positions = ReadFloats(r,n*3);
                    p.normals = ReadFloats(r,n*3);
                    p.colors = ReadFloats(r,n*3);
                    if(p.layer>0) p.uv = ReadFloats(r,n*2);
                    p.triangles = new int[indices];
                    for(int i=0; i<indices; i++)
                    {
                        p.triangles[i] = r.ReadUInt16();
                        if(p.triangles[i]>=n) throw new InvalidDataException("Bad triangle index");
                    }
                    for(int i=0; i<shapes; i++) p.shapes.Add(Text(r), ReadFloats(r,n*3));
                }
                if(r.BaseStream.Position != r.BaseStream.Length) throw new InvalidDataException("Trailing data");
                return parts;
            }
        }
    }
}
