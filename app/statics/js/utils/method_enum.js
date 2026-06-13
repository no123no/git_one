class RequestMethod {
    static GET = "GET";
    static POST = "POST";
}

class RequestHeader {
    static JSON = {
        "Content-Type": "application/json",
        "Accept": "application/json"
    };

    static FORM_DATA = {
        "Accept": "application/json"
    };
}

export { RequestMethod, RequestHeader };