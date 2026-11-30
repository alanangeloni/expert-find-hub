
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";
import Header from "./components/layout/Header";
import Footer from "./components/layout/Footer";
import Index from "./pages/Index";
import Advisors from "./pages/Advisors";
import AdvisorDetail from "./pages/AdvisorDetail";
import StatesIndex from "./pages/StatesIndex";
import StateAdvisors from "./pages/StateAdvisors";
import ServicesIndex from "./pages/ServicesIndex";
import ServiceAdvisors from "./pages/ServiceAdvisors";
import Accountants from "./pages/Accountants";
import AccountantDetail from "./pages/AccountantDetail";
import AccountantSpecialty from "./pages/AccountantSpecialty";
import AdvisorRegistration from "./pages/AdvisorRegistration";
import AccountantRegistration from "./pages/AccountantRegistration";
import ForAdvisors from "./pages/ForAdvisors";
import ForAccountants from "./pages/ForAccountants";
import AdvisorProfile from "./pages/AdvisorProfile";
import InvestmentFirms from "./pages/InvestmentFirms";
import InvestmentFirmDetail from "./pages/InvestmentFirmDetail";
import AccountingFirms from "./pages/AccountingFirms";
import AccountingFirmDetail from "./pages/AccountingFirmDetail";
import Blog from "./pages/Blog";
import BlogArticle from "./pages/BlogArticle";
import Calculators from "./pages/Calculators";
import CalculatorPage from "./pages/CalculatorPage";
import SignIn from "./pages/auth/SignIn";
import SignUp from "./pages/auth/SignUp";
import ForgotPassword from "./pages/auth/ForgotPassword";
import ResetPassword from "./pages/auth/ResetPassword";
import Terms from "./pages/Terms";
import Privacy from "./pages/Privacy";
import BlogEditor from "./pages/admin/BlogEditor";
import AdminDashboard from "./components/admin/AdminDashboard";
import AdminEntityDashboard from "./pages/admin/AdminEntityDashboard";
import NotFound from "./pages/NotFound";
import ScrollToTop from "./components/common/ScrollToTop";
import AppPage from "./pages/App";
import { CompareProvider } from "./contexts/CompareContext";
import CompareTray from "./components/compare/CompareTray";
import CompareModal from "./components/compare/CompareModal";
import { AiReferralTracker } from "./components/analytics/AiReferralTracker";
import { MatchingQuizPage } from "./features/matching-quiz";

const App = ({ queryClient }: { queryClient: QueryClient }) => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
        <AuthProvider>
          <CompareProvider>
          <ScrollToTop />
          <AiReferralTracker />
          <div className="min-h-screen bg-background font-sans antialiased">
            <Header />
            <div className="flex flex-col min-h-screen">
              <div className="flex-grow">
                <Routes>
                  <Route path="/" element={<Index />} />
                  <Route path="/find-a-financial-professional" element={<MatchingQuizPage />} />
                  <Route path="/advisors" element={<Advisors />} />
                  <Route path="/advisors/:slug" element={<AdvisorDetail />} />
                  <Route path="/financial-professionals" element={<StatesIndex />} />
                  <Route path="/financial-professionals/:state" element={<StateAdvisors />} />
                  <Route path="/services" element={<ServicesIndex />} />
                  <Route path="/services/:slug" element={<ServiceAdvisors />} />
                  <Route path="/accountants" element={<Accountants />} />
                  <Route path="/accountants/specialty/:slug" element={<AccountantSpecialty />} />
                  <Route path="/accountants/:slug" element={<AccountantDetail />} />
                  <Route path="/advisor-registration" element={<AdvisorRegistration />} />
                  <Route path="/accountant-registration" element={<AccountantRegistration />} />
                  <Route path="/for-advisors" element={<ForAdvisors />} />
                  <Route path="/for-accountants" element={<ForAccountants />} />
                  <Route
                    path="/advisor-profile"
                    element={
                      <ProtectedRoute>
                        <AdvisorProfile />
                      </ProtectedRoute>
                    }
                  />
                  <Route path="/firms" element={<InvestmentFirms />} />
                  <Route path="/firms/:slug" element={<InvestmentFirmDetail />} />
                  <Route path="/accounting-firms" element={<AccountingFirms />} />
                  <Route path="/accounting-firms/:slug" element={<AccountingFirmDetail />} />
                  <Route path="/calculators" element={<Calculators />} />
                  <Route path="/calculators/:slug" element={<CalculatorPage />} />
                  <Route path="/blog" element={<Blog />} />
                  <Route path="/blog/:slug" element={<BlogArticle />} />
                  <Route path="/auth/signin" element={<SignIn />} />
                  <Route path="/auth/signup" element={<SignUp />} />
                  <Route path="/auth/forgot-password" element={<ForgotPassword />} />
                  <Route path="/auth/reset-password" element={<ResetPassword />} />
                  <Route path="/terms" element={<Terms />} />
                  <Route path="/privacy" element={<Privacy />} />
                  <Route
                    path="/admin/blog"
                    element={
                      <AdminRoute>
                        <AdminDashboard />
                      </AdminRoute>
                    }
                  />
                  <Route
                    path="/admin/blog/new"
                    element={
                      <AdminRoute>
                        <BlogEditor />
                      </AdminRoute>
                    }
                  />
                  <Route
                    path="/admin/blog/edit/:slug"
                    element={
                      <AdminRoute>
                        <BlogEditor />
                      </AdminRoute>
                    }
                  />
                  <Route
                    path="/admin/entities"
                    element={
                      <AdminRoute>
                        <AdminEntityDashboard />
                      </AdminRoute>
                    }
                  />
                  <Route path="/app" element={<AppPage />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </div>
              <Footer />
            </div>
            <CompareTray />
            <CompareModal />
          </div>
          </CompareProvider>
        </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
