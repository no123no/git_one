# 定义响应码
SUCCESS = 0
ERROR   = 1

# 定义响应类
class Response:
    def __init__(self, code: int, message: str=None, data: object=None):
        self.code = code
        self.message = message
        self.data = data

# 请求成功，调用success函数返回成功的响应，data可选
def success(message: str, data: object = None):
    return Response(SUCCESS, message, data)

# 请求失败，调用error函数返回错误信息
def error(message: str):
    return Response(ERROR, message)