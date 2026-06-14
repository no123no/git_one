# 统一返回状态码
SUCCESS_CODE = 0
ERROR_CODE = -1

class ApiResponse:
    def __init__(self, code, msg, data=None):
        self.code = code
        self.msg = msg
        self.data = data

    # 转为字典给Flask返回json
    def to_dict(self):
        return {
            "code": self.code,
            "msg": self.msg,
            "data": self.data
        }

# 成功响应封装
def success(msg: str, data=None):
    return ApiResponse(SUCCESS_CODE, msg, data).to_dict()

# 失败响应封装
def error(msg: str):
    return ApiResponse(ERROR_CODE, msg).to_dict()