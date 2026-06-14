class RequestMethod {
    static GET = "GET";
    static POST = "POST";
}

class RequestHeader {
    static JSON = {
        "Content-Type": "application/json",
        "Accept": "application/json"
    };

    static URL_ENCODED =  {
        "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8"
  }
}

export { RequestMethod, RequestHeader };