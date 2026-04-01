import { useState, useEffect } from 'react'
import Sidebar, { type TabId, PAGE_TITLES } from './Sidebar'
import ExecutiveSummary from '../pages/ExecutiveSummary'
import PeopleSkills from '../pages/PeopleSkills'
import Programs from '../pages/Programs'
import Events from '../pages/Events'
import DiscoveryCatalog   from '../pages/DiscoveryCatalog'
import DivisionAnalytics  from '../pages/DivisionAnalytics'
import TechnologyStack    from '../pages/TechnologyStack'
import AIIncident        from '../pages/AIIncident'
import Finance           from '../pages/Finance'
import StrategicRoadmap  from '../pages/StrategicRoadmap'
import Icon              from './Icon'
import '../layout.css'

export default function Layout() {
  const [activeTab, setActiveTab] = useState<TabId>('executive-summary')
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768)

  useEffect(() => {
    function handleResize() {
      const mobile = window.innerWidth <= 768
      setIsMobile(mobile)
      if (!mobile) setMobileOpen(false)
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  function handleTabChange(tab: TabId) {
    setActiveTab(tab)
    if (isMobile) setMobileOpen(false)
  }

  function toggleSidebar() {
    if (isMobile) {
      setMobileOpen((prev) => !prev)
    } else {
      setCollapsed((prev) => !prev)
    }
  }

  function renderPage() {
    switch (activeTab) {
      case 'executive-summary':
        return <ExecutiveSummary />
      case 'people-skills':
        return <PeopleSkills />
      case 'programs':
        return <Programs onNavigateToEvents={() => setActiveTab('events')} />
      case 'events':
        return <Events />
      case 'division-analytics':
        return <DivisionAnalytics />
      case 'technology-stack':
        return <TechnologyStack />
      case 'discovery-catalog':
        return <DiscoveryCatalog />
      case 'ai-incident':
        return <AIIncident />
      case 'finance':
        return <Finance />
      case 'strategic-roadmap':
        return <StrategicRoadmap />
    }
  }

  // ✅ FIX 1: Removed unused `sidebarClass` variable.
  // The <Sidebar> component receives `collapsed` as a boolean prop directly.

  const mainClass = [
    'main-wrapper',
    !isMobile && collapsed ? 'collapsed' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className="dewa-app">
      {/* Mobile overlay */}
      {isMobile && (
        <div
          className={`sidebar-overlay${mobileOpen ? ' active' : ''}`}
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <Sidebar
        activeTab={activeTab}
        onTabChange={handleTabChange}
        collapsed={!isMobile && collapsed}
        mobileOpen={isMobile && mobileOpen}
      />

      {/* Main */}
      <div className={mainClass}>
        {/* Topbar */}
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="topbar-toggle"
              onClick={toggleSidebar}
              aria-label="Toggle sidebar"
            >
              <Icon name={mobileOpen ? 'bi-x-lg' : 'bi-list'} aria-hidden="true" />
            </button>
            <span className="topbar-page-title">{PAGE_TITLES[activeTab]}</span>
          </div>
          <div className="topbar-right">
            <span className="topbar-badge">AI COE</span>
          </div>
        </header>

        {/* Page content */}
        <main className="page-content">{renderPage()}</main>
      </div>
    </div>
  )
}