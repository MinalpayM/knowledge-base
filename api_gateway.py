from tencentcloud.common import credential
from tencentcloud.apigateway.v20180808 import apigateway_client, models

# 创建API网关
def create_wechat_api():
    cred = credential.Credential("your_secret_id", "your_secret_key")
    client = apigateway_client.ApigatewayClient(cred, "ap-guangzhou")
    
    req = models.CreateApiRequest()
    req.ServiceId = "service-xxx"
    req.ApiName = "wechat_webhook"
    req.ApiType = "NORMAL"
    req.Path = "/webhook/article"
    req.Method = "POST"
    
    return client.CreateApi(req)

if __name__ == '__main__':
    create_wechat_api()
