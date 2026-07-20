package cn.qiming.intellilearn.modules.auth.service;

import cn.qiming.intellilearn.modules.auth.domain.vo.res.FeishuUserInfo;

public interface FeishuAuthService {

    FeishuUserInfo getUserInfoByCode(String code);
}
