import { FileMarkdownOutlined, UploadOutlined } from '@ant-design/icons';
import { App, Button, Form, Input, Modal, Upload } from 'antd';
import type { UploadFile, UploadProps } from 'antd';
import { useEffect, useMemo, useState } from 'react';
import {
  createStudentHomeworkUploadPresign,
  submitStudentHomework,
  uploadStudentHomeworkFile
} from '../api/homeworks';
import type { StudentHomeworkDetail } from '../types/student';

const MAX_FILE_SIZE = 5 * 1024 * 1024;

interface StudentHomeworkSubmitModalProps {
  open: boolean;
  assignment: StudentHomeworkDetail | null;
  canUploadAttachment: boolean;
  onClose: () => void;
  onSubmitted: () => void | Promise<void>;
}

interface FormValues {
  submitContent?: string;
}

interface UploadResponseMeta {
  fileUrl?: string;
  contentType?: string;
}

export default function StudentHomeworkSubmitModal({
  open,
  assignment,
  canUploadAttachment,
  onClose,
  onSubmitted
}: StudentHomeworkSubmitModalProps) {
  const { message } = App.useApp();
  const [form] = Form.useForm<FormValues>();
  const [fileList, setFileList] = useState<UploadFile<UploadResponseMeta>[]>([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open || !assignment) {
      return;
    }
    form.setFieldsValue({
      submitContent: assignment.submitContent || ''
    });
    if (assignment.submissionAttachmentName) {
      setFileList([
        {
          uid: `existing-${assignment.id}`,
          name: assignment.submissionAttachmentName,
          status: 'done',
          url: assignment.submissionAttachmentDownloadUrl,
          response: {
            fileUrl: assignment.submissionAttachmentUrl,
            contentType: assignment.submissionAttachmentType
          }
        }
      ]);
    } else {
      setFileList([]);
    }
  }, [assignment, form, open]);

  const currentFile = fileList[0];
  const currentFileMeta = currentFile?.response;

  const uploadProps: UploadProps = {
    accept: '.md,text/markdown',
    fileList,
    maxCount: 1,
    showUploadList: false,
    beforeUpload(file) {
      const isMd = file.name.toLowerCase().endsWith('.md');
      if (!isMd) {
        message.error('当前仅支持上传 .md 文档');
        return Upload.LIST_IGNORE;
      }
      if (file.size > MAX_FILE_SIZE) {
        message.error('附件大小不能超过 5MB');
        return Upload.LIST_IGNORE;
      }
      return true;
    },
    async customRequest(options) {
      const currentUploadFile = options.file as File;
      try {
        const presign = await createStudentHomeworkUploadPresign({
          fileName: currentUploadFile.name,
          contentType: currentUploadFile.type || 'text/markdown'
        });
        await uploadStudentHomeworkFile(
          presign.uploadUrl,
          currentUploadFile,
          presign.headers,
          (percent) => options.onProgress?.({ percent })
        );
        options.onSuccess?.(
          {
            fileUrl: presign.fileUrl,
            contentType: currentUploadFile.type || 'text/markdown'
          },
          currentUploadFile
        );
      } catch (error) {
        options.onError?.(error as Error);
      }
    },
    onChange(info) {
      setFileList(info.fileList.slice(-1) as UploadFile<UploadResponseMeta>[]);
    }
  };

  const canSubmit = useMemo(() => {
    if (!assignment) {
      return false;
    }
    if (assignment.status !== 'PUBLISHED') {
      return false;
    }
    if (assignment.deadline && new Date(assignment.deadline).getTime() < Date.now()) {
      return false;
    }
    return true;
  }, [assignment]);

  const resetState = () => {
    form.resetFields();
    setFileList([]);
  };

  const handleClose = () => {
    if (submitting) {
      return;
    }
    resetState();
    onClose();
  };

  const handleSubmit = async () => {
    if (!assignment) {
      return;
    }
    const values = await form.validateFields();
    if (fileList.some((item) => item.status === 'uploading')) {
      message.warning('附件还在上传中，请稍候');
      return;
    }
    if (fileList.some((item) => item.status === 'error')) {
      message.error('请先处理上传失败的附件');
      return;
    }
    setSubmitting(true);
    try {
      await submitStudentHomework(assignment.id, {
        submitContent: values.submitContent?.trim() || undefined,
        attachmentName: currentFile?.name,
        attachmentUrl: currentFileMeta?.fileUrl,
        attachmentType: currentFileMeta?.contentType
      });
      await onSubmitted();
      message.success('作业提交成功');
      handleClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onCancel={handleClose}
      destroyOnClose
      footer={null}
      centered
      width={760}
      className="student-homework-submit-modal"
      title="提交作业"
    >
      {assignment ? (
        <div className="student-homework-submit-layout">
          <div className="student-homework-submit-summary">
            <h3>{assignment.title}</h3>
            <div className="student-homework-submit-meta">
              <span>截止时间：{assignment.deadline || '未设置'}</span>
              <span>课程内容：{assignment.courseContentSnapshot || assignment.courseName || '未配置'}</span>
            </div>
          </div>

          <Form form={form} layout="vertical" className="student-homework-submit-form">
            <Form.Item
              label="提交说明"
              name="submitContent"
              rules={[{ max: 4000, message: '提交说明不能超过4000个字符' }]}
            >
              <Input.TextArea
                rows={8}
                maxLength={4000}
                showCount
                placeholder="可以补充本次作业的完成情况、实现思路或需要老师关注的问题"
              />
            </Form.Item>

            <Form.Item label="提交附件">
              {canUploadAttachment ? (
                <Upload {...uploadProps}>
                  <Button icon={<UploadOutlined />}>上传附件</Button>
                </Upload>
              ) : null}
              <div className="student-homework-submit-tip">
                当前仅支持单个 `.md` 文档。重新上传会覆盖上一次附件，不上传则沿用当前附件。
              </div>
              {currentFile ? (
                <div className="student-homework-submit-file">
                  <span>
                    <FileMarkdownOutlined />
                    {currentFile.name}
                  </span>
                  <Button
                    type="link"
                    danger
                    onClick={() => setFileList([])}
                  >
                    清除
                  </Button>
                </div>
              ) : null}
            </Form.Item>

            <div className="student-homework-submit-actions">
              <Button onClick={handleClose}>取消</Button>
              <Button
                type="primary"
                loading={submitting}
                disabled={!canSubmit}
                onClick={handleSubmit}
              >
                提交作业
              </Button>
            </div>
          </Form>
        </div>
      ) : null}
    </Modal>
  );
}
