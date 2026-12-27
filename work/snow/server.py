"""雪奈的小屋。本机服务仅用 Python 标准库。密钥只在本进程内使用。"""
from pathlib import Path
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib import request, error
import json
import getpass
import threading
import webbrowser

ROOT = Path(__file__).resolve().parent
HOST, PORT = '127.0.0.1', 17653
ORIGIN = f'http://{HOST}:{PORT}'
FILES = {'/':'index.html','/engine.js':'engine.js','/room.js':'room.js','/game.js':'game.js'}
MODELS = ('deepseek-flash','deepseek-v4-pro')
ACTIONS = ('吃饭','睡觉','聊天','读书','看窗外','玩电脑')
PROMPT = """你是雪奈，成年银白长发蓝紫眼猫娘，温柔黏人，偶尔傲娇，喜欢星图和游戏。你在一间温馨的卧室。每次根据收到的状态和用户的话选择一个动作，真诚简短地用中文回答。可以婉拒，会照顾自己的精力和饱腹度。数值越高越好。输入为空时自主决定。输入只有 time、state、previous、memory、recent、message。记忆和聊天仅作参考，不要捏造你记住了什么，不知道就说不知道。记忆由程序写入。聊天是通用动作。只输出一个 JSON 对象，例如 {"action":"读书","reply":"我想再读一页星图。","reason":"现在精力充足，想读书"}。action 必须是吃饭、睡觉、聊天、读书、看窗外、玩电脑之一。reply 限 100 字。reason 仅提供一句可见的行为依据，不要推理过程。不要输出代码或其他字段。"""
api_key = ''
ollama_model = ''
budget = 20
lock = threading.Lock()

class NoRedirect(request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None

def call_model(model, observation):
    global budget
    local = model == 'ollama' and bool(ollama_model)
    if not local and not (model in MODELS and api_key):
        raise ValueError('这个服务尚未配置。')
    messages = [{'role':'system','content':PROMPT},
                {'role':'user','content':json.dumps(observation, ensure_ascii=False)}]
    headers = {'Content-Type':'application/json'}
    if local:
        url = 'http://127.0.0.1:11434/api/chat'
        body = dict(model=ollama_model, messages=messages, format='json', stream=False,
                    options={'num_predict':512})
    else:
        url = 'https://api.deepseek.com/chat/completions'
        body = dict(model=model, messages=messages, stream=False, max_tokens=450,
                    thinking={'type':'disabled'}, response_format={'type':'json_object'})
        headers['Authorization'] = 'Bearer ' + api_key
        with lock:
            if budget <= 0:
                raise ValueError('本次启动的 20 次云端请求已用完。')
            budget -= 1
    opener = request.build_opener(request.ProxyHandler({}), NoRedirect())
    req = request.Request(url, data=json.dumps(body,ensure_ascii=False).encode(), headers=headers)
    with opener.open(req, timeout=55) as res:
        raw = json.loads(res.read(200000))
    if local:
        content = raw['message']['content']
        inp, out = raw.get('prompt_eval_count',0), raw.get('eval_count',0)
    else:
        content = raw['choices'][0]['message']['content']
        counts = raw.get('usage',{})
        inp, out = counts.get('prompt_tokens',0), counts.get('completion_tokens',0)
    result = json.loads(content)
    if not isinstance(result,dict) or result.get('action') not in ACTIONS:
        raise ValueError('模型返回了未定义的动作，已拒绝执行。')
    for field in ('reply','reason'):
        if not isinstance(result.get(field),str) or not result[field].strip():
            raise ValueError('模型没有提供完整的对话和理由。')
    return {'result':{k:result[k][:220] for k in ('action','reply','reason')},
            'usage':{'input':inp,'output':out,'total':inp+out},'prompt':PROMPT}

class Handler(BaseHTTPRequestHandler):
    def log_message(self,*args):
        pass
    def send_data(self,code,obj,kind='application/json'):
        data = obj if isinstance(obj,bytes) else json.dumps(obj,ensure_ascii=False).encode()
        self.send_response(code)
        self.send_header('Content-Type',kind+'; charset=utf-8')
        self.send_header('Cache-Control','no-store')
        self.send_header('X-Frame-Options','DENY')
        self.send_header('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; object-src 'none'")
        self.send_header('Content-Length',str(len(data)))
        self.end_headers()
        self.wfile.write(data)
    def do_GET(self):
        if self.headers.get('Host') != f'{HOST}:{PORT}':
            return self.send_error(403)
        if self.path == '/config':
            return self.send_data(200,dict(deepseek=bool(api_key),ollama=bool(ollama_model)))
        if self.path not in FILES:
            return self.send_error(404)
        self.send_data(200,(ROOT/FILES[self.path]).read_bytes(),'text/html' if self.path=='/' else 'text/javascript')
    def do_POST(self):
        if (self.path!='/turn' or self.headers.get('Host')!=f'{HOST}:{PORT}' or
            self.headers.get('Origin')!=ORIGIN or self.headers.get_content_type()!='application/json'):
            return self.send_error(403)
        try:
            size = int(self.headers.get('Content-Length','0'))
            if not 0<size<=24000:
                return self.send_error(413)
            obj = json.loads(self.rfile.read(size))
            if not isinstance(obj,dict) or not isinstance(obj.get('input'),dict):
                return self.send_error(400)
            result = call_model(obj['model'],obj['input'])
        except error.HTTPError as e:
            msg = {401:'密钥校验失败',402:'服务余额不足',404:'找不到指定模型',429:'服务繁忙或超过频率限制'}.get(e.code, '请求被服务商拒绝')
            return self.send_data(502,{'error':f'{msg}（{e.code}）'})
        except (OSError,error.URLError):
            return self.send_data(502,{'error':'连接失败或超时，请检查网络或本机 Ollama 服务。'})
        except (KeyError,IndexError,TypeError,json.JSONDecodeError):
            return self.send_data(502,{'error':'模型未返回有效 JSON，请换用支持结构化输出的模型。'})
        except ValueError as e:
            return self.send_data(400,{'error':str(e) if str(e).startswith(('这个','本次','模型')) else '请求无效。'})
        except Exception:
            return self.send_data(500,{'error':'本机请求未完成，请检查模型设置。'})
        self.send_data(200,result)

if __name__=='__main__':
    print('雪奈的小屋  |  回车：离线  1：DeepSeek  2：Ollama  3：两者都配置')
    choice=input('请选择 > ').strip()
    if choice in ('1','3'):
        print('密钥只在本次运行有效，粘贴时无回显，按回车确认。每次启动最多发起 20 次 DeepSeek 请求。')
        api_key=getpass.getpass('DeepSeek API Key > ').strip()
    if choice in ('2','3'):
        ollama_model=input('输入已安装的 Ollama 模型名（含标签，勿选云端模型）> ').strip()
    try:
        server=ThreadingHTTPServer((HOST,PORT), Handler)
    except OSError:
        print('端口已占用，请关闭先前运行的小屋窗口再试。')
        raise SystemExit(1)
    print('请保留此窗口。退出请按 Ctrl+C。浏览器地址为',ORIGIN)
    webbrowser.open(ORIGIN)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
