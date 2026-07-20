import { createBrowserRouter, Navigate } from 'react-router-dom';
import LoginPage from '../pages/login';
import PaymentPage from '../pages/payment';
import PaymentReturnPage from '../pages/payment-return';
import LearningHomePage from '../pages/learning-home';
import EnrollmentPage from '../pages/enrollment';
import AiChatPage from '../pages/ai-chat';
import MockInterviewPage from '../pages/mock-interview';
import { GuestRoute, StudentRouteGuard } from './guards';

export const router = createBrowserRouter([
  { path: '/', element: <Navigate to="/login" replace /> },
  { path: '/login', element: <GuestRoute><LoginPage /></GuestRoute> },
  { path: '/payment', element: <StudentRouteGuard allowedScopes={['PAY_ONLY']}><PaymentPage /></StudentRouteGuard> },
  { path: '/payment-return', element: <PaymentReturnPage /> },
  { path: '/enrollment', element: <StudentRouteGuard allowedScopes={['PROFILE_ONLY']}><EnrollmentPage /></StudentRouteGuard> },
  { path: '/learning-home', element: <StudentRouteGuard allowedScopes={['FULL']}><LearningHomePage /></StudentRouteGuard> },
  { path: '/ai-chat', element: <StudentRouteGuard allowedScopes={['FULL']}><AiChatPage /></StudentRouteGuard> },
  { path: '/mock-interview', element: <StudentRouteGuard allowedScopes={['FULL']}><MockInterviewPage /></StudentRouteGuard> }
]);
