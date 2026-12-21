import './App.css';

import Header from './components/Header';
import HomePage from './routes/Home';
import LoginPage from './routes/Login';
import RegisterPage from './routes/Register';
import ProfilePage from './routes/Profile';
import InvestPage from './routes/Invest';
import MyInvestmentsPage from './features/investments/MyInvestmentsPage';
import StartupDetailsPage from './features/startups/StartupDetailsPage';
import StartupCreatePage from './features/startups/StartupCreatePage';
import TxTransferPage from "./routes/TxTransfer";
import TxHistoryPage from "./routes/TxHistory";
import TxSummaryPage from "./routes/TxSummary";
import Dashboard from "./features/dashboard/Dashboard.tsx";
import LoanPage from './features/loans/LoanPage';
import MyLoansPage from './features/loans/MyLoansPage';
import InsuranceListPage from './routes/InsuranceList';
import InsuranceBuyPage from './routes/InsuranceBuy';
import SupportPage from './routes/Support';

import { useHashRoute } from './lib/router';
import { AuthProvider } from './features/auth/AuthContext';

export default function App() {
    const [route] = useHashRoute()

    return (
        <AuthProvider>
            <Header />
            <main className="container page">
                {route === 'home' && <HomePage />}
                {route === 'login' && <LoginPage />}
                {route === 'register' && <RegisterPage />}
                {route === 'profile' && <ProfilePage />}
                {route === 'invest' && <InvestPage />}
                {route === 'my-investments' && <MyInvestmentsPage />}
                {route === 'startup' && <StartupDetailsPage />}
                {route === 'add-startup' && <StartupCreatePage />}
                {route === 'tx-transfer' && <TxTransferPage />}
                {route === 'tx-history' && <TxHistoryPage />}
                {route === 'tx-summary' && <TxSummaryPage />}
                {route === 'dashboard' && <Dashboard />}
                {route === 'loan' && <LoanPage />}
                {route === 'my-loans' && <MyLoansPage />}
                {route === 'insurance' && <InsuranceListPage />}
                {route === 'insurance-buy' && <InsuranceBuyPage />}
                {route === 'support' && <SupportPage />}
                {route === 'not-found' && <div>Not found</div>}
            </main>
        </AuthProvider>
    )
}
