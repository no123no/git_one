import {RequestMethod, RequestHeader} from "../utils/method_enum"
import {request} from "../utils/request"

kmeans = function (datasetId, features, k, maxIter) {
    requestData = {
        "datasetId": datasetId,
        "features": features,
        "k": k,
        "maxIter": maxIter
    }

    return request.post("/analysis/kmeans", RequestHeader.JSON, JSON.stringify(requestData));
}