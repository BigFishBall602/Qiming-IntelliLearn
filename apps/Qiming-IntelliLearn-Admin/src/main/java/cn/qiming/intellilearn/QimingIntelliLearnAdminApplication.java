package cn.qiming.intellilearn;

import org.mybatis.spring.annotation.MapperScans;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.mybatis.spring.annotation.MapperScan;

@SpringBootApplication
@MapperScans(value = {
        @MapperScan("cn.qiming.intellilearn.modules.system.mapper"),
        @MapperScan("cn.qiming.intellilearn.modules.teaching.mapper"),
        @MapperScan("cn.qiming.intellilearn.modules.sales.mapper"),
        @MapperScan("cn.qiming.intellilearn.modules.payment.mapper"),
        @MapperScan("cn.qiming.intellilearn.modules.student.mapper"),
        @MapperScan("cn.qiming.intellilearn.modules.studentportal.mapper"),
        @MapperScan("cn.qiming.intellilearn.modules.knowledge.mapper"),
        @MapperScan("cn.qiming.intellilearn.modules.mediaagent.mapper"),
        @MapperScan("cn.qiming.intellilearn.modules.interviewreview.mapper"),
        @MapperScan("cn.qiming.intellilearn.common.dataConfig.mapper")})
public class QimingIntelliLearnAdminApplication {

    public static void main(String[] args) {
        SpringApplication.run(QimingIntelliLearnAdminApplication.class, args);
    }
}
