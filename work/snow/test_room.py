"""执行 python test_room.py，无网络模型、无密钥、无费用。"""
import io
import http.client
import json
import threading
import unittest
from unittest.mock import patch
import server as app

class TestRoom(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.srv=app.ThreadingHTTPServer((app.HOST,0),app.Handler)
        app.PORT=cls.srv.server_port
        app.ORIGIN=f'http://{app.HOST}:{app.PORT}'
        app.api_key='test-key'
        app.ollama_model='test-model'
        threading.Thread(target=cls.srv.serve_forever,daemon=True).start()

    @classmethod
    def tearDownClass(cls):
        cls.srv.shutdown()
        cls.srv.server_close()

    def send(self,path='/turn',model='deepseek-flash',origin=None):
        conn=http.client.HTTPConnection(app.HOST,app.PORT,timeout=3)
        if path=='/turn':
            conn.request('POST',path,json.dumps(dict(model=model,input={'message':'hello'})),
                         {'Origin':origin or app.ORIGIN,'Content-Type':'application/json'})
        else:
            conn.request('GET',path)
        r=conn.getresponse()
        data=r.read()
        conn.close()
        self.assertNotIn(b'test-key',data)
        return r.status,data

    def test_static(self):
        for path in [*app.FILES,'/config']:
            self.assertEqual(self.send(path)[0],200)
        self.assertEqual(self.send('/server.py')[0],404)

    def test_restrictions(self):
        self.assertEqual(self.send(origin='https://example.org')[0],403)
        self.assertEqual(self.send(model='other')[0],400)
        with patch.object(app,'budget',0):
            self.assertEqual(self.send()[0],400)

    @patch.object(app.request,'build_opener')
    def test_models(self,build):
        for name in [*app.MODELS,'ollama']:
            answer=json.dumps({'action':'读书','reason':'精力充足','reply':'好呀'})
            raw=({'message':{'content':answer},'eval_count':3,'prompt_eval_count':4} if name=='ollama'
                 else {'choices':[{'message':{'content':answer}}],'usage':{'prompt_tokens':4,'completion_tokens':3}})
            build.return_value.open.return_value=io.BytesIO(json.dumps(raw).encode())
            status,body=self.send(model=name)
            self.assertEqual(status,200)
            self.assertEqual(json.loads(body)['usage']['total'],7)
            self.assertEqual(json.loads(body)['result']['action'],'读书')

    @patch.object(app.request,'build_opener')
    def test_unrecognised_action(self,build):
        for answer in ['bad reply',json.dumps({'action':'未定义动作'})]:
            raw={'choices':[{'message':{'content':answer}}]}
            build.return_value.open.return_value=io.BytesIO(json.dumps(raw).encode())
            self.assertGreaterEqual(self.send()[0],400)

if __name__=='__main__':
    unittest.main(verbosity=2)
