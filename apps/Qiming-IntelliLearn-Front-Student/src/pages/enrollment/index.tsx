import { useEffect, useMemo, useState } from 'react';
import dayjs from 'dayjs';
import { App, Button, Card, Col, DatePicker, Form, Input, InputNumber, Row, Select, Skeleton, Typography } from 'antd';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { getEnrollmentDraft, submitEnrollment } from '../../api/auth';
import { clearStudentLoginSession, getStudentDefaultRoute, setStudentLoginSession } from '../../utils/auth';
import type { StudentEnrollmentDraft, StudentLoginRes } from '../../types/student';

interface EnrollmentLocationState {
  draft?: StudentEnrollmentDraft;
}

interface EnrollmentFormValues {
  phone: string;
  password?: string;
  graduationSession: number;
  school: string;
  education: string;
  classId?: number;
  joinTime: dayjs.Dayjs;
}

const educationOptions = [
  { label: '大专', value: '大专' },
  { label: '本科', value: '本科' },
  { label: '硕士', value: '硕士' },
  { label: '博士', value: '博士' },
  { label: '其他', value: '其他' }
];

export default function EnrollmentPage() {
  const { message } = App.useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [form] = Form.useForm<EnrollmentFormValues>();
  const [draft, setDraft] = useState<StudentEnrollmentDraft | null>(
    (location.state as EnrollmentLocationState | null)?.draft ?? null
  );
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const orderId = useMemo(() => Number(searchParams.get('orderId')), [searchParams]);
  const studyMode = draft?.studyMode ?? 'ONLINE';

  const handleBackToLogin = () => {
    clearStudentLoginSession();
    navigate('/login');
  };

  useEffect(() => {
    if (!orderId) {
      setLoading(false);
      return;
    }
    if (draft) {
      form.setFieldsValue({
        phone: draft.phone ?? '',
        classId: draft.classId,
        joinTime: dayjs(draft.joinTime),
        graduationSession: dayjs().year()
      });
      setLoading(false);
      return;
    }
    setLoading(true);
    getEnrollmentDraft(orderId)
      .then((res) => {
        setDraft(res);
        form.setFieldsValue({
          phone: res.phone ?? '',
          classId: res.classId,
          joinTime: dayjs(res.joinTime),
          graduationSession: dayjs().year()
        });
      })
      .catch(() => {
        if (!draft) {
          navigate('/login');
        }
      })
      .finally(() => setLoading(false));
  }, [draft, form, navigate, orderId]);

  const handleSubmit = async (values: EnrollmentFormValues) => {
    if (!draft) {
      return;
    }
    setSubmitting(true);
    try {
      const result: StudentLoginRes = await submitEnrollment(draft.orderId, {
        phone: values.phone.trim(),
        password: values.password?.trim(),
        graduationSession: values.graduationSession,
        school: values.school.trim(),
        education: values.education.trim(),
        classId: studyMode === 'OFFLINE' ? values.classId : undefined,
        joinTime: values.joinTime.toDate().toISOString()
      });
      setStudentLoginSession(result);
      message.success('入学资料已提交，欢迎进入学习平台');
      navigate(getStudentDefaultRoute(), {
        state: {
          studentId: result.studentId,
          studentCode: result.studentCode,
          studentName: result.studentName
        }
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="student-payment-shell">
      <Card className="student-payment-card" bordered={false}>
        <Typography.Text className="student-login-eyebrow">完善入学资料</Typography.Text>
        <Typography.Title level={2} className="student-payment-title">
          先补全学员信息
        </Typography.Title>
        <Typography.Paragraph className="student-payment-desc">
          系统检测到你已完成订单支付，但学员档案还未建立。补全资料后即可正式进入学习平台。
        </Typography.Paragraph>

        {loading ? (
          <Skeleton active paragraph={{ rows: 8 }} />
        ) : draft ? (
          <Form<EnrollmentFormValues>
            form={form}
            layout="vertical"
            onFinish={handleSubmit}
            size="large"
          >
            <Row gutter={20}>
              <Col xs={24} md={12}>
                <Form.Item label="学号">
                  <Input value={draft.studentCode} readOnly />
                </Form.Item>
              </Col>
              <Col xs={24} md={12}>
                <Form.Item label="姓名">
                  <Input value={draft.studentName} readOnly />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={20}>
              <Col xs={24} md={12}>
                <Form.Item label="产品">
                  <Input value={draft.productName} readOnly />
                </Form.Item>
              </Col>
              <Col xs={24} md={12}>
                <Form.Item label="学习方式">
                  <Input value={draft.studyMode === 'OFFLINE' ? '线下' : '线上'} readOnly />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={20}>
              <Col xs={24} md={12}>
                <Form.Item
                  label="手机号"
                  name="phone"
                  rules={[
                    { required: true, message: '请输入手机号' },
                    { pattern: /^1\d{10}$/, message: '请输入正确的11位手机号' }
                  ]}
                >
                  <Input placeholder="请输入手机号" maxLength={11} />
                </Form.Item>
              </Col>
              <Col xs={24} md={12}>
                <Form.Item
                  label="毕业届数"
                  name="graduationSession"
                  rules={[{ required: true, message: '请输入毕业届数' }]}
                >
                  <InputNumber style={{ width: '100%' }} placeholder="例如 2026" min={2000} max={2100} />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={20}>
              <Col xs={24} md={12}>
                <Form.Item label="学校" name="school" rules={[{ required: true, message: '请输入学校' }]}>
                  <Input placeholder="请输入学校名称" />
                </Form.Item>
              </Col>
              <Col xs={24} md={12}>
                <Form.Item label="初始密码" name="password" extra="不填写则默认使用 123456">
                  <Input.Password placeholder="可自定义初始密码" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={20}>
              <Col xs={24} md={12}>
                <Form.Item label="学历" name="education" rules={[{ required: true, message: '请选择学历' }]}>
                  <Select placeholder="请选择学历" options={educationOptions} />
                </Form.Item>
              </Col>
              <Col xs={24} md={12}>
                <Form.Item label="加入时间" name="joinTime" rules={[{ required: true, message: '请选择加入时间' }]}>
                  <DatePicker style={{ width: '100%' }} showTime />
                </Form.Item>
              </Col>
            </Row>

            {studyMode === 'OFFLINE' ? (
              <>
                <Form.Item name="classId" hidden>
                  <Input />
                </Form.Item>
                <Form.Item label="班级期数" required>
                  <Input value={draft.classTerm ? `第 ${draft.classTerm} 期` : '-'} readOnly />
                </Form.Item>
              </>
            ) : null}

            <div className="student-payment-actions">
              <Button onClick={handleBackToLogin}>返回登录</Button>
              <Button type="primary" className="student-login-button" htmlType="submit" loading={submitting}>
                提交入学资料
              </Button>
            </div>
          </Form>
        ) : (
          <Typography.Paragraph>未找到可填写的入学资料，请返回登录页重新尝试。</Typography.Paragraph>
        )}
      </Card>
    </div>
  );
}
