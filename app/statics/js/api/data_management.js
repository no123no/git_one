import {RequestMethod, RequestHeader} from "../utils/method_enum"
import {request} from "../utils/request"

upload = function (file, name) {
    const form_data = new FormData();
    form_data.append("file", file);
    form_data.append("name", name);

    request.post("/datasets", {}, form_data);
}

preview = function (datasetId, limit) {
    const params = new URLSearchParams();
    params.append("limit", limit);

    path = "datasets/${datasetId}/preview?${params.toString}"
    request.get(path);
}