package cn.qiming.intellilearn.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Data
@Component
@ConfigurationProperties(prefix = "qiming-intellilearn.yeepay")
public class YeepayProperties {

    /**
     * 业务接入商编。
     */
    private String parentMerchantNo;

    /**
     * 收款商编。
     */
    private String merchantNo;

    /**
     * 资金处理方式。
     */
    private String fundProcessType = "REAL_TIME";

    /**
     * 订单备注前缀。
     */
    private String memoPrefix = "student-order";
}
