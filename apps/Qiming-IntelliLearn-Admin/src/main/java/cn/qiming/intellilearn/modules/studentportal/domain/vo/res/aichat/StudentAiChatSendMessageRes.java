package cn.qiming.intellilearn.modules.studentportal.domain.vo.res.aichat;

import lombok.Data;

@Data
public class StudentAiChatSendMessageRes {

    private StudentAiChatMessageRes userMessage;

    private StudentAiChatMessageRes assistantMessage;
}
