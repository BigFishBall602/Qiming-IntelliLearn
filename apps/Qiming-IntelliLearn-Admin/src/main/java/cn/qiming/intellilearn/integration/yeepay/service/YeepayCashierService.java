package cn.qiming.intellilearn.integration.yeepay.service;

import cn.qiming.intellilearn.integration.yeepay.domain.YeepayUnifiedOrderReq;
import cn.qiming.intellilearn.integration.yeepay.domain.YeepayUnifiedOrderRes;

public interface YeepayCashierService {

    YeepayUnifiedOrderRes unifiedOrder(YeepayUnifiedOrderReq request);
}
