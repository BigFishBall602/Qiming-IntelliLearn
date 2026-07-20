package cn.qiming.intellilearn.integration.yeepay.service;

import cn.qiming.intellilearn.integration.yeepay.domain.YeepayApiRequest;
import cn.qiming.intellilearn.integration.yeepay.domain.YeepayApiResponse;

public interface YeepayGatewayService {

    YeepayApiResponse execute(YeepayApiRequest request);
}
