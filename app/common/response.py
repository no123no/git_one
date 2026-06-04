SUCCESS = 0
ERROR   = 1

class Response:
    def __init__(self, code: int, message: str=None, data: object=None):
        self.code = code
        self.message = message
        self.data = data
    
def success(message: str, data: object = None):
    return Response(SUCCESS, message, data)

def error(message: str):
    return Response(ERROR, message)