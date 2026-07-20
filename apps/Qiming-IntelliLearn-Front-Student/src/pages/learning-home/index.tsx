import {
  BookOutlined,
  CalendarOutlined,
  CameraOutlined,
  ClockCircleOutlined,
  AudioOutlined,
  EyeOutlined,
  FileMarkdownOutlined,
  LogoutOutlined,
  MessageOutlined,
  NotificationOutlined,
  PlayCircleOutlined,
  PlusOutlined,
  ReadOutlined,
  ReloadOutlined,
  UploadOutlined,
  UserOutlined
} from '@ant-design/icons';
import { App, Avatar, Button, Empty, Image, Modal, Spin, Tag } from 'antd';
import dayjs from 'dayjs';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Dispatch, ReactNode, SetStateAction } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { getStudentProfile } from '../../api/auth';
import { getStudentDailyMoments } from '../../api/daily-moment';
import { getStudentHomeworkDetail, getStudentHomeworks } from '../../api/homeworks';
import StudentDailyMomentCreateModal from '../../components/student-daily-moment-create-modal';
import StudentHomeworkSubmitModal from '../../components/student-homework-submit-modal';
import { clearStudentLoginSession, getStudentLoginSession } from '../../utils/auth';
import type {
  StudentDailyMomentItem,
  StudentHomeworkDetail,
  StudentHomeworkItem,
  StudentLoginSession,
  StudentProfile
} from '../../types/student';

interface LearningHomeState {
  studentName?: string;
  studentCode?: string;
}

type HomeTabKey = 'profile' | 'courses' | 'schedule' | 'notice' | 'moments' | 'homework';

interface HomeTabItem {
  key: Exclude<HomeTabKey, 'moments' | 'homework'>;
  label: string;
  icon: ReactNode;
  permission: string;
}

interface MarkdownPreviewState {
  open: boolean;
  title: string;
  content: string;
  loading: boolean;
}

const tabs: HomeTabItem[] = [
  { key: 'profile', label: '学员信息', icon: <UserOutlined />, permission: 'menu:student:profile' },
  { key: 'courses', label: '课程信息', icon: <ReadOutlined />, permission: 'menu:student:course' },
  { key: 'schedule', label: '课表安排', icon: <CalendarOutlined />, permission: 'menu:student:schedule' },
  { key: 'notice', label: '通知消息', icon: <NotificationOutlined />, permission: 'menu:student:notice' }
];

export default function LearningHomePage() {
  const { message } = App.useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const state = (location.state as LearningHomeState | null) ?? {};
  const [loginSession] = useState<StudentLoginSession | null>(() => getStudentLoginSession());
  const [activeTab, setActiveTab] = useState<HomeTabKey>('profile');
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [dailyMomentLoading, setDailyMomentLoading] = useState(false);
  const [dailyMomentModalOpen, setDailyMomentModalOpen] = useState(false);
  const [dailyMoments, setDailyMoments] = useState<StudentDailyMomentItem[]>([]);
  const [currentMoment, setCurrentMoment] = useState<StudentDailyMomentItem | null>(null);
  const [homeworkLoading, setHomeworkLoading] = useState(false);
  const [homeworks, setHomeworks] = useState<StudentHomeworkItem[]>([]);
  const [currentHomework, setCurrentHomework] = useState<StudentHomeworkDetail | null>(null);
  const [homeworkDetailLoading, setHomeworkDetailLoading] = useState(false);
  const [homeworkSubmitOpen, setHomeworkSubmitOpen] = useState(false);
  const [markdownPreview, setMarkdownPreview] = useState<MarkdownPreviewState>({
    open: false,
    title: '',
    content: '',
    loading: false
  });
  const profileRequestedRef = useRef(false);
  const dailyMomentsRequestedRef = useRef(false);
  const homeworkRequestedRef = useRef(false);

  const studentName = state.studentName || loginSession?.studentName || '学员同学';
  const studentCode = state.studentCode || loginSession?.studentCode || '未分配学号';
  const availableTabs = useMemo(
    () => tabs.filter((item) => loginSession?.permissions.includes(item.permission)),
    [loginSession]
  );
  const canViewDailyMoment = Boolean(
    loginSession?.permissions.includes('menu:student:daily-moment')
      && loginSession?.permissions.includes('api:student:daily-moment:list')
  );
  const showDailyMomentEntry = loginSession?.scope === 'FULL' && canViewDailyMoment;
  const canCreateDailyMoment = Boolean(
    loginSession?.permissions.includes('api:student:daily-moment:create')
      && loginSession?.permissions.includes('api:student:daily-moment:upload')
  );
  const canViewHomework = Boolean(
    loginSession?.permissions.includes('menu:student:homework')
      && loginSession?.permissions.includes('api:student:homework:list')
  );
  const showHomeworkEntry = loginSession?.scope === 'FULL' && canViewHomework;
  const canViewHomeworkDetail = Boolean(loginSession?.permissions.includes('api:student:homework:detail'));
  const canSubmitHomework = Boolean(loginSession?.permissions.includes('api:student:homework:submit'));
  const canUploadHomeworkAttachment = Boolean(loginSession?.permissions.includes('api:student:homework:upload'));

  const homeworkSummary = useMemo(() => ({
    total: homeworks.length,
    pendingReview: homeworks.filter((item) => item.submissionStatus === 'SUBMITTED').length,
    reviewed: homeworks.filter((item) => item.submissionStatus === 'REVIEWED').length,
    resubmitRequired: homeworks.filter((item) => item.submissionStatus === 'RESUBMIT_REQUIRED').length
  }), [homeworks]);

  const loadDailyMoments = async () => {
    setDailyMomentLoading(true);
    try {
      const res = await getStudentDailyMoments();
      setDailyMoments(res);
    } catch {
      message.error('获取剪影列表失败');
    } finally {
      setDailyMomentLoading(false);
    }
  };

  const loadHomeworks = async () => {
    setHomeworkLoading(true);
    try {
      const res = await getStudentHomeworks();
      setHomeworks(res);
    } catch {
      message.error('获取作业列表失败');
    } finally {
      setHomeworkLoading(false);
    }
  };

  const loadHomeworkDetail = async (id: number, nextAction?: 'detail' | 'submit') => {
    if (!canViewHomeworkDetail) {
      message.warning('当前没有查看作业详情权限');
      return;
    }
    setHomeworkDetailLoading(true);
    try {
      const detail = await getStudentHomeworkDetail(id);
      setCurrentHomework(detail);
      if (nextAction === 'submit') {
        setHomeworkSubmitOpen(true);
      }
    } catch {
      message.error('获取作业详情失败');
    } finally {
      setHomeworkDetailLoading(false);
    }
  };

  useEffect(() => {
    const requestedTab = searchParams.get('tab') as HomeTabKey | null;
    const fallbackTab: HomeTabKey = availableTabs[0]?.key
      ?? (showHomeworkEntry ? 'homework' : showDailyMomentEntry ? 'moments' : 'profile');
    let nextTab: HomeTabKey = fallbackTab;
    if (requestedTab === 'homework' && showHomeworkEntry) {
      nextTab = 'homework';
    } else if (requestedTab === 'moments' && showDailyMomentEntry) {
      nextTab = 'moments';
    } else if (availableTabs.some((item) => item.key === requestedTab)) {
      nextTab = requestedTab as Exclude<HomeTabKey, 'moments' | 'homework'>;
    }
    setActiveTab(nextTab);
    if (requestedTab !== nextTab) {
      setSearchParams({ tab: nextTab }, { replace: true });
    }
  }, [availableTabs, searchParams, setSearchParams, showDailyMomentEntry, showHomeworkEntry]);

  useEffect(() => {
    if (activeTab !== 'profile' || profileRequestedRef.current || !loginSession?.permissions.includes('api:student:profile:view')) {
      return;
    }
    profileRequestedRef.current = true;
    setProfileLoading(true);
    getStudentProfile()
      .then((res) => setProfile(res))
      .catch(() => {
        message.error('获取学员信息失败');
      })
      .finally(() => setProfileLoading(false));
  }, [activeTab, loginSession, message]);

  useEffect(() => {
    if (activeTab !== 'moments' || dailyMomentsRequestedRef.current || !canViewDailyMoment) {
      return;
    }
    dailyMomentsRequestedRef.current = true;
    loadDailyMoments();
  }, [activeTab, canViewDailyMoment]);

  useEffect(() => {
    if (activeTab !== 'homework' || homeworkRequestedRef.current || !canViewHomework) {
      return;
    }
    homeworkRequestedRef.current = true;
    loadHomeworks();
  }, [activeTab, canViewHomework]);

  const handleLogout = () => {
    clearStudentLoginSession();
    navigate('/login');
  };

  const openMoments = () => {
    setActiveTab('moments');
    setSearchParams({ tab: 'moments' });
  };

  const openHomeworks = () => {
    setActiveTab('homework');
    setSearchParams({ tab: 'homework' });
  };

  const openMomentDetail = (moment: StudentDailyMomentItem) => {
    setCurrentMoment(moment);
  };

  const closeMomentDetail = () => {
    setCurrentMoment(null);
  };

  const closeHomeworkDetail = () => {
    setCurrentHomework(null);
  };

  const renderProfile = () => {
    if (profileLoading) {
      return (
        <div className="student-home-panel-loading">
          <Spin />
        </div>
      );
    }

    if (!loginSession?.permissions.includes('api:student:profile:view')) {
      return <section className="student-home-panel student-home-panel-empty">暂无查看学员资料权限</section>;
    }

    if (!profile) {
      return <section className="student-home-panel student-home-panel-empty" />;
    }

    const infoRows = [
      { label: '姓名', value: profile.studentName || '-' },
      { label: '学号', value: profile.studentCode || '-' },
      { label: '手机号', value: profile.phone || '-' },
      { label: '毕业届数', value: profile.graduationSession || '-' },
      { label: '学校', value: profile.school || '-' },
      { label: '学历', value: profile.education || '-' },
      { label: '学习方式', value: profile.studyMode === 'OFFLINE' ? '线下' : profile.studyMode === 'ONLINE' ? '线上' : '-' },
      { label: '产品', value: profile.productName || '-' },
      { label: '班级', value: profile.className || profile.classId || '-' },
      { label: '加入时间', value: profile.joinTime ? dayjs(profile.joinTime).format('YYYY-MM-DD HH:mm:ss') : '-' }
    ];

    return (
      <section className="student-home-panel">
        <div className="student-home-profile-card">
          <div className="student-home-profile-head">
            <div className="student-home-profile-badge">学员信息</div>
          </div>

          <div className="student-home-info-list-compact">
            {infoRows.map((item) => (
              <div className="student-home-info-line" key={item.label}>
                <span>{item.label}</span>
                <strong>{item.value}</strong>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  };

  const renderMoments = () => {
    if (!canViewDailyMoment) {
      return (
        <section className="student-home-panel student-home-panel-empty">
          当前登录态还没有拿到“我的剪影”权限，请重新登录后再试。
        </section>
      );
    }

    if (dailyMomentLoading) {
      return (
        <div className="student-home-panel-loading">
          <Spin />
        </div>
      );
    }

    return (
      <section className="student-home-panel student-home-moment-page">
        <div className="student-home-moment-page-head">
          <div>
            <div className="student-home-profile-badge">我的剪影</div>
            <h3>留住学习日常里的每一个精彩片段</h3>
            <p>在这里沉淀图片、视频和随想，形成自己的成长记录。</p>
          </div>
          {canCreateDailyMoment ? (
            <Button
              type="primary"
              icon={<PlusOutlined />}
              className="student-home-moment-button"
              onClick={() => setDailyMomentModalOpen(true)}
            >
              新增剪影
            </Button>
          ) : null}
        </div>

        {dailyMoments.length === 0 ? (
          <div className="student-home-moment-empty is-center">
            <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="还没有任何剪影记录" />
          </div>
        ) : (
          <div className="student-home-moment-grid">
            {dailyMoments.map((item) => {
              const previewImages = item.fileUrls.filter((url) => matchesFileExt(url, ['png', 'jpg', 'jpeg', 'gif', 'webp']));
              const hasVideo = item.fileUrls.some((url) => matchesFileExt(url, ['mp4', 'mov', 'm4v', 'webm']));
              return (
                <article
                  className="student-home-moment-item is-clickable"
                  key={item.id}
                  onClick={() => openMomentDetail(item)}
                >
                  <div className="student-home-moment-item-head">
                    <div>
                      <h4>{item.title}</h4>
                      <span>{dayjs(item.recordTime).format('YYYY-MM-DD')}</span>
                    </div>
                    <Tag bordered={false} color="orange">
                      {item.fileUrls.length > 0 ? `${item.fileUrls.length} 个素材` : '纯文字'}
                    </Tag>
                  </div>
                  {item.contentText ? (
                    <p>{item.contentText}</p>
                  ) : (
                    <p className="is-muted">这条剪影没有填写随想。</p>
                  )}
                  {previewImages.length > 0 ? (
                    <Image.PreviewGroup>
                      <div className="student-home-moment-media">
                        {previewImages.slice(0, 3).map((url) => (
                          <Image
                            key={url}
                            src={url}
                            alt={item.title}
                            preview={{ mask: '预览图片' }}
                            onClick={(event) => event.stopPropagation()}
                          />
                        ))}
                      </div>
                    </Image.PreviewGroup>
                  ) : null}
                  {hasVideo ? (
                    <div className="student-home-moment-video-tip">
                      <PlayCircleOutlined />
                      <span>包含视频素材，点击卡片查看详情并播放</span>
                    </div>
                  ) : null}
                </article>
              );
            })}
          </div>
        )}
      </section>
    );
  };

  const renderHomeworks = () => {
    if (!canViewHomework) {
      return (
        <section className="student-home-panel student-home-panel-empty">
          当前登录态还没有拿到“我的作业”权限，请重新登录后再试。
        </section>
      );
    }

    if (homeworkLoading) {
      return (
        <div className="student-home-panel-loading">
          <Spin />
        </div>
      );
    }

    return (
      <section className="student-home-panel student-homework-page">
        <div className="student-homework-head">
          <div>
            <div className="student-home-profile-badge">我的作业</div>
            <h3>查看老师发布的练习任务，按节奏完成提交与回顾</h3>
            <p>这里会持续记录你的每次作业状态、老师批改反馈和答案发布情况。</p>
          </div>
          <Button
            icon={<ReloadOutlined />}
            className="student-homework-refresh-button"
            onClick={() => {
              homeworkRequestedRef.current = true;
              loadHomeworks();
            }}
          >
            刷新列表
          </Button>
        </div>

        <div className="student-homework-summary-grid">
          <SummaryCard title="总作业数" value={homeworkSummary.total} tone="default" />
          <SummaryCard title="待批改" value={homeworkSummary.pendingReview} tone="amber" />
          <SummaryCard title="已批改" value={homeworkSummary.reviewed} tone="green" />
          <SummaryCard title="待重交" value={homeworkSummary.resubmitRequired} tone="red" />
        </div>

        {homeworks.length === 0 ? (
          <div className="student-home-moment-empty is-center">
            <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="老师暂时还没有给你发布作业" />
          </div>
        ) : (
          <div className="student-homework-list">
            {homeworks.map((item) => {
              const expired = isHomeworkExpired(item);
              const submitButtonVisible = canSubmitHomework && canHomeworkSubmit(item);
              return (
                <article className="student-homework-card" key={item.id}>
                  <div className="student-homework-card-main">
                    <div className="student-homework-card-title-row">
                      <h4>{item.title}</h4>
                      <div className="student-homework-card-tags">
                        <Tag color={expired ? 'red' : 'blue'} bordered={false}>
                          {expired ? '已截止' : '进行中'}
                        </Tag>
                        <Tag color={getSubmissionTagColor(item.submissionStatus)} bordered={false}>
                          {getSubmissionLabel(item.submissionStatus)}
                        </Tag>
                      </div>
                    </div>
                    <p className="student-homework-card-course">{item.courseContentSnapshot || item.courseName || '未配置课程内容'}</p>
                    <div className="student-homework-card-meta">
                      <span><ClockCircleOutlined /> 截止时间：{formatDateTime(item.deadline)}</span>
                      <span>提交时间：{formatDateTime(item.submitTime, '未提交')}</span>
                      <span>得分：{item.score ?? '--'}</span>
                    </div>
                    {item.teacherComment ? (
                      <div className="student-homework-card-comment">老师评语：{item.teacherComment}</div>
                    ) : null}
                  </div>
                  <div className="student-homework-card-actions">
                    <Button
                      icon={<EyeOutlined />}
                      onClick={() => loadHomeworkDetail(item.id, 'detail')}
                    >
                      查看详情
                    </Button>
                    {submitButtonVisible ? (
                      <Button
                        type="primary"
                        icon={<UploadOutlined />}
                        onClick={() => loadHomeworkDetail(item.id, 'submit')}
                      >
                        提交作业
                      </Button>
                    ) : null}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    );
  };

  return (
    <div className="student-home-shell">
      <header className="student-home-navbar">
        <div className="student-home-navbar-brand">
          <div className="student-home-brand-mark">Qiming-IntelliLearn</div>
          <div>
            <div className="student-home-brand-title">启明智学学员平台</div>
            <div className="student-home-brand-subtitle">课程安排与学习进度</div>
          </div>
        </div>

        <nav className="student-home-navtabs">
          {availableTabs.map((item) => (
            <button
              key={item.key}
              type="button"
              className={`student-home-navtab${activeTab === item.key ? ' is-active' : ''}`}
              onClick={() => {
                setActiveTab(item.key);
                setSearchParams({ tab: item.key });
              }}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="student-home-navbar-actions">
          <button
            type="button"
            className="student-home-navtab student-home-navtab-action"
            onClick={() => navigate('/ai-chat')}
          >
            <MessageOutlined />
            <span>AI 问答</span>
          </button>
          <button
            type="button"
            className="student-home-navtab student-home-navtab-action"
            onClick={() => navigate('/mock-interview')}
          >
            <AudioOutlined />
            <span>模拟面试</span>
          </button>
          {showHomeworkEntry ? (
            <button
              type="button"
              className={`student-home-navtab student-home-navtab-action${activeTab === 'homework' ? ' is-active' : ''}`}
              onClick={openHomeworks}
            >
              <BookOutlined />
              <span>我的作业</span>
            </button>
          ) : null}
          {showDailyMomentEntry ? (
            <button
              type="button"
              className={`student-home-navtab student-home-navtab-action${activeTab === 'moments' ? ' is-active' : ''}`}
              onClick={openMoments}
            >
              <CameraOutlined />
              <span>我的剪影</span>
            </button>
          ) : null}
        </div>

        <div className="student-home-navbar-user">
          <Button className="student-home-logout-button" icon={<LogoutOutlined />} onClick={handleLogout}>
            退出登录
          </Button>
          <div className="student-home-user-text">
            <strong>{studentName}</strong>
            <span>{studentCode}</span>
          </div>
          <Avatar size={46} className="student-home-avatar" icon={<UserOutlined />} />
        </div>
      </header>

      <main className="student-home-main">
        {activeTab === 'profile'
          ? renderProfile()
          : activeTab === 'moments'
            ? renderMoments()
            : activeTab === 'homework'
              ? renderHomeworks()
              : <section className="student-home-panel student-home-panel-empty">该模块正在建设中</section>}
      </main>

      <StudentDailyMomentCreateModal
        open={dailyMomentModalOpen}
        onClose={() => setDailyMomentModalOpen(false)}
        onCreated={async () => {
          await loadDailyMoments();
          openMoments();
        }}
      />

      <StudentDailyMomentDetailModal moment={currentMoment} onClose={closeMomentDetail} />

      <StudentHomeworkDetailModal
        open={!homeworkSubmitOpen}
        homework={currentHomework}
        loading={homeworkDetailLoading}
        canSubmit={canSubmitHomework && canHomeworkSubmit(currentHomework)}
        onClose={closeHomeworkDetail}
        onOpenPreview={async (title, url) => {
          await openMarkdownPreview(title, url, setMarkdownPreview, message);
        }}
        onSubmit={() => setHomeworkSubmitOpen(true)}
      />

      <StudentHomeworkSubmitModal
        open={homeworkSubmitOpen}
        assignment={currentHomework}
        canUploadAttachment={canUploadHomeworkAttachment}
        onClose={() => setHomeworkSubmitOpen(false)}
        onSubmitted={async () => {
          if (currentHomework) {
            await loadHomeworkDetail(currentHomework.id, 'detail');
          }
          await loadHomeworks();
          openHomeworks();
        }}
      />

      <MarkdownPreviewModal
        state={markdownPreview}
        onClose={() => setMarkdownPreview((prev) => ({ ...prev, open: false, loading: false }))}
      />
    </div>
  );
}

interface SummaryCardProps {
  title: string;
  value: number;
  tone: 'default' | 'amber' | 'green' | 'red';
}

function SummaryCard({ title, value, tone }: SummaryCardProps) {
  return (
    <div className={`student-homework-summary-card is-${tone}`}>
      <span>{title}</span>
      <strong>{value}</strong>
    </div>
  );
}

interface StudentDailyMomentDetailModalProps {
  moment: StudentDailyMomentItem | null;
  onClose: () => void;
}

function StudentDailyMomentDetailModal({ moment, onClose }: StudentDailyMomentDetailModalProps) {
  const imageUrls = useMemo(
    () => (moment?.fileUrls ?? []).filter((url) => matchesFileExt(url, ['png', 'jpg', 'jpeg', 'gif', 'webp'])),
    [moment]
  );
  const videoUrls = useMemo(
    () => (moment?.fileUrls ?? []).filter((url) => matchesFileExt(url, ['mp4', 'mov', 'm4v', 'webm'])),
    [moment]
  );
  const otherUrls = useMemo(
    () => (moment?.fileUrls ?? []).filter((url) => !matchesFileExt(url, ['png', 'jpg', 'jpeg', 'gif', 'webp', 'mp4', 'mov', 'm4v', 'webm'])),
    [moment]
  );

  return (
    <Modal
      open={Boolean(moment)}
      onCancel={onClose}
      footer={null}
      destroyOnClose
      width={880}
      className="student-moment-detail-modal"
      title={moment?.title ?? '剪影详情'}
    >
      {moment ? (
        <div className="student-moment-detail">
          <div className="student-moment-detail-meta">
            <Tag color="orange" bordered={false}>
              {moment.fileUrls.length > 0 ? `${moment.fileUrls.length} 个素材` : '纯文字'}
            </Tag>
            <span>{dayjs(moment.recordTime).format('YYYY-MM-DD')}</span>
            <span>创建于 {dayjs(moment.createTime).format('YYYY-MM-DD HH:mm:ss')}</span>
          </div>

          <div className="student-moment-detail-text">
            {moment.contentText || '这条剪影没有填写随想。'}
          </div>

          {imageUrls.length > 0 ? (
            <div className="student-moment-detail-section">
              <h4>图片素材</h4>
              <Image.PreviewGroup>
                <div className="student-moment-detail-images">
                  {imageUrls.map((url) => (
                    <Image key={url} src={url} alt={moment.title} />
                  ))}
                </div>
              </Image.PreviewGroup>
            </div>
          ) : null}

          {videoUrls.length > 0 ? (
            <div className="student-moment-detail-section">
              <h4>视频素材</h4>
              <div className="student-moment-detail-videos">
                {videoUrls.map((url) => (
                  <video key={url} src={url} controls preload="metadata" className="student-moment-detail-video" />
                ))}
              </div>
            </div>
          ) : null}

          {otherUrls.length > 0 ? (
            <div className="student-moment-detail-section">
              <h4>其他文件</h4>
              <div className="student-moment-detail-files">
                {otherUrls.map((url) => (
                  <a key={url} href={url} target="_blank" rel="noreferrer">
                    {url}
                  </a>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
    </Modal>
  );
}

interface StudentHomeworkDetailModalProps {
  open: boolean;
  homework: StudentHomeworkDetail | null;
  loading: boolean;
  canSubmit: boolean;
  onClose: () => void;
  onOpenPreview: (title: string, url?: string) => Promise<void>;
  onSubmit: () => void;
}

function StudentHomeworkDetailModal({
  open,
  homework,
  loading,
  canSubmit,
  onClose,
  onOpenPreview,
  onSubmit
}: StudentHomeworkDetailModalProps) {
  return (
    <Modal
      open={open && (Boolean(homework) || loading)}
      onCancel={onClose}
      footer={null}
      destroyOnClose
      width={920}
      className="student-homework-detail-modal"
      title={homework?.title || '作业详情'}
    >
      {loading ? (
        <div className="student-home-panel-loading">
          <Spin />
        </div>
      ) : homework ? (
        <div className="student-homework-detail">
          <div className="student-homework-detail-meta">
            <Tag color={isHomeworkExpired(homework) ? 'red' : 'blue'} bordered={false}>
              {isHomeworkExpired(homework) ? '已截止' : '进行中'}
            </Tag>
            <Tag color={getSubmissionTagColor(homework.submissionStatus)} bordered={false}>
              {getSubmissionLabel(homework.submissionStatus)}
            </Tag>
            <span>作业日期：{formatDate(homework.homeworkDate)}</span>
            <span>截止时间：{formatDateTime(homework.deadline)}</span>
          </div>

          <div className="student-homework-detail-block">
            <h4>课程内容</h4>
            <p>{homework.courseContentSnapshot || homework.courseName || '未配置课程内容'}</p>
          </div>

          <div className="student-homework-detail-block">
            <h4>作业说明</h4>
            <p>{homework.description || '老师没有补充额外说明。'}</p>
          </div>

          <div className="student-homework-detail-file-grid">
            <FilePreviewCard
              title="作业附件"
              fileName={homework.attachmentName}
              downloadUrl={homework.attachmentDownloadUrl}
              onPreview={() => onOpenPreview(homework.attachmentName || '作业附件', homework.attachmentDownloadUrl)}
            />
            <FilePreviewCard
              title="参考答案"
              fileName={homework.answerPublishStatus === 'PUBLISHED' ? homework.answerAttachmentName : undefined}
              downloadUrl={homework.answerAttachmentDownloadUrl}
              emptyText={homework.answerPublishStatus === 'PUBLISHED' ? '答案附件暂不可用' : '老师暂未发布答案'}
              onPreview={() => onOpenPreview(homework.answerAttachmentName || '参考答案', homework.answerAttachmentDownloadUrl)}
            />
            <FilePreviewCard
              title="我的附件"
              fileName={homework.submissionAttachmentName}
              downloadUrl={homework.submissionAttachmentDownloadUrl}
              emptyText="还没有上传作业附件"
              onPreview={() => onOpenPreview(homework.submissionAttachmentName || '我的作业附件', homework.submissionAttachmentDownloadUrl)}
            />
          </div>

          <div className="student-homework-detail-block">
            <h4>我的提交说明</h4>
            <p>{homework.submitContent || '你还没有填写提交说明。'}</p>
          </div>

          <div className="student-homework-detail-feedback">
            <div>
              <span>提交时间</span>
              <strong>{formatDateTime(homework.submitTime, '未提交')}</strong>
            </div>
            <div>
              <span>得分</span>
              <strong>{homework.score ?? '--'}</strong>
            </div>
            <div>
              <span>版本</span>
              <strong>{homework.version ?? '--'}</strong>
            </div>
          </div>

          {homework.teacherComment ? (
            <div className="student-homework-detail-comment">
              <h4>老师评语</h4>
              <p>{homework.teacherComment}</p>
            </div>
          ) : null}

          <div className="student-homework-detail-actions">
            {canSubmit ? (
              <Button type="primary" icon={<UploadOutlined />} onClick={onSubmit}>
                提交作业
              </Button>
            ) : null}
          </div>
        </div>
      ) : null}
    </Modal>
  );
}

interface FilePreviewCardProps {
  title: string;
  fileName?: string;
  downloadUrl?: string;
  emptyText?: string;
  onPreview: () => void;
}

function FilePreviewCard({ title, fileName, downloadUrl, emptyText, onPreview }: FilePreviewCardProps) {
  return (
    <div className="student-homework-file-card">
      <span>{title}</span>
      {fileName && downloadUrl ? (
        <>
          <strong>{fileName}</strong>
          <Button type="link" icon={<FileMarkdownOutlined />} onClick={onPreview}>
            在线预览
          </Button>
        </>
      ) : (
        <em>{emptyText || '暂无文件'}</em>
      )}
    </div>
  );
}

interface MarkdownPreviewModalProps {
  state: MarkdownPreviewState;
  onClose: () => void;
}

function MarkdownPreviewModal({ state, onClose }: MarkdownPreviewModalProps) {
  return (
    <Modal
      open={state.open}
      onCancel={onClose}
      footer={null}
      width={920}
      destroyOnClose
      className="student-homework-markdown-modal"
      title={state.title || '文档预览'}
    >
      {state.loading ? (
        <div className="student-home-panel-loading">
          <Spin />
        </div>
      ) : (
        <div className="student-homework-markdown-shell">
          {state.content ? (
            <div
              className="student-homework-markdown-preview"
              dangerouslySetInnerHTML={{ __html: renderMarkdownToHtml(state.content) }}
            />
          ) : (
            '暂无可预览内容'
          )}
        </div>
      )}
    </Modal>
  );
}

function getSubmissionLabel(status?: string) {
  switch (status) {
    case 'SUBMITTED':
      return '待批改';
    case 'REVIEWED':
      return '已批改';
    case 'RESUBMIT_REQUIRED':
      return '待重交';
    default:
      return '未提交';
  }
}

function getSubmissionTagColor(status?: string) {
  switch (status) {
    case 'SUBMITTED':
      return 'gold';
    case 'REVIEWED':
      return 'green';
    case 'RESUBMIT_REQUIRED':
      return 'red';
    default:
      return 'default';
  }
}

function canHomeworkSubmit(item: Pick<StudentHomeworkItem | StudentHomeworkDetail, 'status' | 'deadline' | 'allowResubmit' | 'submissionStatus'> | null) {
  if (!item || item.status !== 'PUBLISHED' || isHomeworkExpired(item)) {
    return false;
  }
  if (!item.submissionStatus) {
    return true;
  }
  return item.submissionStatus === 'RESUBMIT_REQUIRED' || Boolean(item.allowResubmit);
}

function isHomeworkExpired(item: Pick<StudentHomeworkItem | StudentHomeworkDetail, 'status' | 'deadline'>) {
  if (item.status !== 'PUBLISHED') {
    return true;
  }
  if (!item.deadline) {
    return false;
  }
  return new Date(item.deadline).getTime() < Date.now();
}

function formatDate(value?: string) {
  return value ? dayjs(value).format('YYYY-MM-DD') : '--';
}

function formatDateTime(value?: string, fallback = '未设置') {
  return value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : fallback;
}

async function openMarkdownPreview(
  title: string,
  url: string | undefined,
  setState: Dispatch<SetStateAction<MarkdownPreviewState>>,
  message: ReturnType<typeof App.useApp>['message']
) {
  if (!url) {
    message.warning('当前没有可预览的文档');
    return;
  }
  setState({
    open: true,
    title,
    content: '',
    loading: true
  });
  try {
    const response = await fetch(url);
    const text = await response.text();
    setState({
      open: true,
      title,
      content: text,
      loading: false
    });
  } catch {
    setState({
      open: true,
      title,
      content: '文档读取失败，请稍后重试。',
      loading: false
    });
  }
}

function matchesFileExt(url: string, exts: string[]) {
  const pathname = getUrlPathname(url).toLowerCase();
  return exts.some((ext) => pathname.endsWith(`.${ext}`));
}

function getUrlPathname(url: string) {
  try {
    return new URL(url).pathname;
  } catch {
    return url;
  }
}

function renderMarkdownToHtml(markdown?: string) {
  const normalized = (markdown || '').replace(/\r\n/g, '\n').trim();
  if (!normalized) {
    return '';
  }

  const lines = normalized.split('\n');
  const html: string[] = [];
  let paragraphBuffer: string[] = [];
  let listItems: string[] = [];
  let orderedListItems: string[] = [];
  let codeBuffer: string[] = [];
  let inCodeBlock = false;

  const flushParagraph = () => {
    if (!paragraphBuffer.length) {
      return;
    }
    html.push(`<p>${renderInline(paragraphBuffer.join('<br />'))}</p>`);
    paragraphBuffer = [];
  };

  const flushList = () => {
    if (listItems.length) {
      html.push(`<ul>${listItems.map((item) => `<li>${renderInline(item)}</li>`).join('')}</ul>`);
      listItems = [];
    }
    if (orderedListItems.length) {
      html.push(`<ol>${orderedListItems.map((item) => `<li>${renderInline(item)}</li>`).join('')}</ol>`);
      orderedListItems = [];
    }
  };

  const flushCodeBlock = () => {
    if (!codeBuffer.length) {
      return;
    }
    html.push(`<pre><code>${escapeHtml(codeBuffer.join('\n'))}</code></pre>`);
    codeBuffer = [];
  };

  for (const line of lines) {
    const trimmed = line.trim();

    if (trimmed.startsWith('```')) {
      flushParagraph();
      flushList();
      if (inCodeBlock) {
        flushCodeBlock();
      }
      inCodeBlock = !inCodeBlock;
      continue;
    }

    if (inCodeBlock) {
      codeBuffer.push(line);
      continue;
    }

    if (!trimmed) {
      flushParagraph();
      flushList();
      continue;
    }

    if (trimmed.startsWith('# ')) {
      flushParagraph();
      flushList();
      html.push(`<h1>${renderInline(trimmed.slice(2))}</h1>`);
      continue;
    }

    if (trimmed.startsWith('## ')) {
      flushParagraph();
      flushList();
      html.push(`<h2>${renderInline(trimmed.slice(3))}</h2>`);
      continue;
    }

    if (trimmed.startsWith('### ')) {
      flushParagraph();
      flushList();
      html.push(`<h3>${renderInline(trimmed.slice(4))}</h3>`);
      continue;
    }

    if (/^[-*]\s+/.test(trimmed)) {
      flushParagraph();
      orderedListItems = [];
      listItems.push(trimmed.replace(/^[-*]\s+/, ''));
      continue;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      flushParagraph();
      listItems = [];
      orderedListItems.push(trimmed.replace(/^\d+\.\s+/, ''));
      continue;
    }

    flushList();
    paragraphBuffer.push(trimmed);
  }

  flushParagraph();
  flushList();
  flushCodeBlock();
  return html.join('');
}

function renderInline(text: string) {
  const escaped = escapeHtml(text);
  return escaped
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noreferrer">$1</a>');
}

function escapeHtml(text: string) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
