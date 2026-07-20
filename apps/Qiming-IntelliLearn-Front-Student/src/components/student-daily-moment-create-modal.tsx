import { CameraOutlined, PlusOutlined } from '@ant-design/icons';
import { App, Button, DatePicker, Form, Input, Modal, Upload } from 'antd';
import type { UploadFile, UploadProps } from 'antd';
import dayjs from 'dayjs';
import { useMemo, useState } from 'react';
import {
  createStudentDailyMoment,
  createStudentDailyMomentUploadPresign,
  uploadStudentDailyMomentFile
} from '../api/daily-moment';

const MAX_FILE_SIZE = 300 * 1024 * 1024;
const MAX_FILE_COUNT = 3;

interface StudentDailyMomentCreateModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: () => void | Promise<void>;
}

interface FormValues {
  title: string;
  recordTime: dayjs.Dayjs;
  contentText?: string;
}

export default function StudentDailyMomentCreateModal({
  open,
  onClose,
  onCreated
}: StudentDailyMomentCreateModalProps) {
  const { message } = App.useApp();
  const [form] = Form.useForm<FormValues>();
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const uploadedUrls = useMemo(
    () =>
      fileList
        .map((item) => {
          const response = item.response as { fileUrl?: string } | undefined;
          return response?.fileUrl || item.url;
        })
        .filter((item): item is string => Boolean(item)),
    [fileList]
  );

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

  const uploadProps: UploadProps = {
    accept: 'image/*,video/*',
    listType: 'picture-card',
    multiple: true,
    maxCount: MAX_FILE_COUNT,
    fileList,
    beforeUpload(file) {
      const isSupported = file.type.startsWith('image/') || file.type.startsWith('video/');
      if (!isSupported) {
        message.error('当前仅支持上传图片或视频素材');
        return Upload.LIST_IGNORE;
      }
      if (file.size > MAX_FILE_SIZE) {
        message.error('单个素材文件不能超过300MB');
        return Upload.LIST_IGNORE;
      }
      return true;
    },
    async customRequest(options) {
      const currentFile = options.file as File;
      try {
        const presign = await createStudentDailyMomentUploadPresign({
          fileName: currentFile.name,
          contentType: currentFile.type || 'application/octet-stream'
        });
        await uploadStudentDailyMomentFile(
          presign.uploadUrl,
          currentFile,
          presign.headers,
          (percent) => options.onProgress?.({ percent })
        );
        options.onSuccess?.({ fileUrl: presign.fileUrl }, currentFile);
      } catch (error) {
        options.onError?.(error as Error);
      }
    },
    onChange(info) {
      const nextList = info.fileList.map((item) => {
        const response = item.response as { fileUrl?: string } | undefined;
        if (response?.fileUrl) {
          return { ...item, url: response.fileUrl };
        }
        return item;
      });
      setFileList(nextList);
    },
    onRemove(file) {
      setFileList((prev) => prev.filter((item) => item.uid !== file.uid));
      return true;
    },
    itemRender(originNode, file) {
      return (
        <div className="student-daily-upload-item">
          {originNode}
          {file.status === 'uploading' ? <div className="student-daily-upload-mask">上传中</div> : null}
        </div>
      );
    }
  };

  const handleSubmit = async () => {
    const values = await form.validateFields();
    if (fileList.some((item) => item.status === 'uploading')) {
      message.warning('还有素材正在上传，请稍候');
      return;
    }
    if (fileList.some((item) => item.status === 'error')) {
      message.error('请先处理上传失败的素材');
      return;
    }

    setSubmitting(true);
    try {
      const id = await createStudentDailyMoment({
        title: values.title.trim(),
        contentText: values.contentText?.trim() || undefined,
        fileUrls: uploadedUrls,
        recordTime: values.recordTime.format('YYYY-MM-DD')
      });
      await onCreated();
      message.success('剪影创建成功');
      handleClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onCancel={handleClose}
      footer={null}
      destroyOnClose
      centered
      width={760}
      className="student-daily-modal"
      title={(
        <div className="student-daily-modal-title">
          <CameraOutlined />
          <span>新增剪影</span>
        </div>
      )}
    >
      <Form
        form={form}
        layout="vertical"
        initialValues={{ recordTime: dayjs() }}
        className="student-daily-form"
      >
        <Form.Item
          label="标题"
          name="title"
          rules={[
            { required: true, message: '请输入素材标题' },
            { max: 255, message: '标题长度不能超过255个字符' }
          ]}
        >
          <Input maxLength={255} placeholder="请输入素材标题" showCount />
        </Form.Item>

        <Form.Item
          label="素材时间"
          name="recordTime"
          rules={[{ required: true, message: '请选择素材时间' }]}
        >
          <DatePicker style={{ width: '100%' }} />
        </Form.Item>

        <Form.Item label="图片/视频">
          <Upload {...uploadProps}>
            {fileList.length >= MAX_FILE_COUNT ? null : (
              <div className="student-daily-upload-trigger">
                <PlusOutlined />
                <span>上传</span>
                <small>单文件不超过300MB，最多上传3个文件</small>
              </div>
            )}
          </Upload>
        </Form.Item>

        <Form.Item
          label="随想"
          name="contentText"
          rules={[{ max: 2000, message: '随想长度不能超过2000个字符' }]}
        >
          <Input.TextArea
            rows={6}
            maxLength={2000}
            showCount
            placeholder="记录此刻的心情和故事..."
          />
        </Form.Item>

        <Button
          type="primary"
          block
          size="large"
          className="student-daily-submit-button"
          loading={submitting}
          onClick={handleSubmit}
        >
          创建剪影
        </Button>
      </Form>
    </Modal>
  );
}
