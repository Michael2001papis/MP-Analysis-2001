import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Shell } from './components/Shell'
import { AppProvider } from './store/AppProvider'
import { Dashboard } from './pages/Dashboard'
import { Markets } from './pages/Markets'
import { Fundamentals, Overview, Statements, Technical } from './pages/Research'
import { Alerts, Portfolio, Risk, Screener, Settings, Watch } from './pages/Manage'
import { Analysts, Calendar, Competitors, Investments, News, Ownership, Report, Sources } from './pages/Intel'

export function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <Routes>
          <Route element={<Shell />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/markets" element={<Markets />} />
            <Route path="/research" element={<Overview />} />
            <Route path="/fundamentals" element={<Fundamentals />} />
            <Route path="/technical" element={<Technical />} />
            <Route path="/statements" element={<Statements />} />
            <Route path="/analysts" element={<Analysts />} />
            <Route path="/ownership" element={<Ownership />} />
            <Route path="/investments" element={<Investments />} />
            <Route path="/competitors" element={<Competitors />} />
            <Route path="/screener" element={<Screener />} />
            <Route path="/portfolio" element={<Portfolio />} />
            <Route path="/watchlist" element={<Watch />} />
            <Route path="/news" element={<News />} />
            <Route path="/calendar" element={<Calendar />} />
            <Route path="/risk" element={<Risk />} />
            <Route path="/alerts" element={<Alerts />} />
            <Route path="/report" element={<Report />} />
            <Route path="/sources" element={<Sources />} />
            <Route path="/settings" element={<Settings />} />
          </Route>
        </Routes>
      </AppProvider>
    </BrowserRouter>
  )
}
