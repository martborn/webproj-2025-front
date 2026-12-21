import { useEffect, useState } from 'react'

export type Route =
    | 'home'
    | 'login'
    | 'register'
    | 'profile'
    | 'invest'
    | 'my-investments'
    | 'startup'
    | 'add-startup'
    | 'tx-transfer'
    | 'tx-history'
    | 'tx-summary'
    | 'dashboard'
    | 'loan'
    | 'my-loans'
    | 'insurance'
    | 'insurance-buy'
    | 'support'
    | 'not-found';

const hashToRoute = (hash: string): Route => {
    const path = (hash || '#/home').replace(/^#/g, '');
    if (path.startsWith('/home')) return 'home';
    if (path.startsWith('/login')) return 'login';
    if (path.startsWith('/register')) return 'register';
    if (path.startsWith('/profile')) return 'profile';
    if (path.startsWith('/invest')) return 'invest';
    if (path.startsWith('/my-investments')) return 'my-investments';
    if (path.startsWith('/startup')) return 'startup';
    if (path.startsWith('/add-startup')) return 'add-startup';
    if (path.startsWith('/tx/transfer')) return 'tx-transfer';
    if (path.startsWith('/tx/history')) return 'tx-history';
    if (path.startsWith('/tx/summary')) return 'tx-summary';
    if (path.startsWith('/dashboard')) return 'dashboard';
    if (path.startsWith('/loan')) return 'loan';
    if (path.startsWith('/my-loans')) return 'my-loans';
    if (path.startsWith('/insurance/buy')) return 'insurance-buy';
    if (path.startsWith('/insurance')) return 'insurance';
    if (path.startsWith('/support')) return 'support';
    return 'not-found';
};


export function useHashRoute(): [Route, (r: Route) => void] {
    const [route, setRoute] = useState<Route>(() => hashToRoute(location.hash || '#/home'))
    useEffect(() => {
        const onHash = () => setRoute(hashToRoute(location.hash || '#/home'))
        window.addEventListener('hashchange', onHash)
        return () => window.removeEventListener('hashchange', onHash)
    }, [])
    const navigate = (r: Route) => {
        const next =
            r === 'home' ? '#/home'
                : r === 'login' ? '#/login'
                    : r === 'register' ? '#/register'
                        : r === 'profile' ? '#/profile'
                            : r === 'invest' ? '#/invest'
                                : r === 'my-investments' ? '#/my-investments'
                                    : r === 'startup' ? '#/startup'
                                        : r === 'add-startup' ? '#/add-startup'
                                            : r === 'tx-transfer' ? '#/tx/transfer'
                                                : r === 'tx-history' ? '#/tx/history'
                                                    : r === 'tx-summary' ? '#/tx/summary'
                                                        : r === 'dashboard' ? '#/dashboard'
                                                            : r === 'loan' ? '#/loan'
                                                                : r === 'my-loans' ? '#/my-loans'
                                                                    : r === 'insurance' ? '#/insurance'
                                                                        : r === 'insurance-buy' ? '#/insurance/buy'
                                                                            : r === 'support' ? '#/support'
                                                                            : '#/home'
        if (location.hash !== next) location.hash = next
    }
    return [route, navigate]
}